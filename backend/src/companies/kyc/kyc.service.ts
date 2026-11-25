import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import 'multer';

import { randomUUID, createHash } from 'crypto';

import {
  mkdir,
  writeFile,
  unlink,
  readFile,
} from 'fs/promises';

import {
  join,
  resolve,
  relative,
  sep,
  isAbsolute,
} from 'path';

import { Company, KycStatus } from '../company.entity';

import {
  KycDocument,
  KycDocumentType,
} from '../kyc-document.entity';

@Injectable()
export class KycService {
  private readonly storagePath = resolve(
    process.cwd(),
    'storage',
    'kyc',
  );

  private readonly maxFileSize = 10 * 1024 * 1024;

  private readonly allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
  ];

  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(KycDocument, 'central')
    private readonly documentRepository: Repository<KycDocument>,
  ) {}

  // Identifie le véritable format du fichier grâce à sa signature.
  private detectMimeType(buffer: Buffer): string | null {
    if (buffer.length < 8) {
      return null;
    }

    if (buffer.subarray(0, 5).toString() === '%PDF-') {
      return 'application/pdf';
    }

    if (
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      return 'image/jpeg';
    }

    if (
      buffer.subarray(0, 8).equals(
        Buffer.from([
          0x89, 0x50, 0x4e, 0x47,
          0x0d, 0x0a, 0x1a, 0x0a,
        ]),
      )
    ) {
      return 'image/png';
    }

    return null;
  }

  // Enregistre ou remplace un document KYC.
  async uploadDocument(
    companyId: string,
    documentType: KycDocumentType,
    file: Express.Multer.File,
  ): Promise<{
    id: string;
    companyId: string;
    documentType: KycDocumentType;
    originalName: string;
    mimeType: string;
    fileSize: number;
    isCurrent: boolean;
    createdAt: Date;
  }> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Aucun fichier reçu.');
    }

    if (!Object.values(KycDocumentType).includes(documentType)) {
      throw new BadRequestException('Type de document invalide.');
    }

    // Vérifie la taille déclarée et la taille réelle.
    if (
      file.size > this.maxFileSize ||
      file.buffer.length > this.maxFileSize
    ) {
      throw new BadRequestException(
        'Le fichier ne doit pas dépasser 10 Mo.',
      );
    }

    if (file.size !== file.buffer.length) {
      throw new BadRequestException(
        'La taille du fichier est invalide.',
      );
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Format accepté : PDF, JPEG ou PNG.',
      );
    }

    // Vérifie le véritable format du fichier.
    const detectedMimeType = this.detectMimeType(file.buffer);

    if (!detectedMimeType || detectedMimeType !== file.mimetype) {
      throw new BadRequestException(
        'Le contenu du fichier ne correspond pas à son format déclaré.',
      );
    }

    const storageName = randomUUID();

    const storageKey = join(companyId, storageName)
      .replace(/\\/g, '/');

    const companyDirectory = join(
      this.storagePath,
      companyId,
    );

    const filePath = resolve(
      companyDirectory,
      storageName,
    );

    const sha256 = createHash('sha256')
      .update(file.buffer)
      .digest('hex');

    let fichierEnregistre = false;

    try {
      const documentEnregistre =
        await this.companyRepository.manager.transaction(
          async (manager) => {
            const companyRepository =
              manager.getRepository(Company);

            const documentRepository =
              manager.getRepository(KycDocument);

            // Verrouille l'entreprise pendant le traitement.
            const company = await companyRepository.findOne({
              where: { id: companyId },
              lock: { mode: 'pessimistic_write' },
            });

            if (!company) {
              throw new NotFoundException(
                'Entreprise introuvable.',
              );
            }

            if (
              company.kycStatus === KycStatus.PENDING ||
              company.kycStatus === KycStatus.APPROVED
            ) {
              throw new BadRequestException(
                'Le dossier KYC ne peut pas être modifié dans son état actuel.',
              );
            }

            // Enregistre le fichier dans le stockage privé.
            await mkdir(companyDirectory, {
              recursive: true,
            });

            await writeFile(filePath, file.buffer, {
              flag: 'wx',
            });

            fichierEnregistre = true;

            // Désactive l'ancienne version du même type.
            await documentRepository.update(
              {
                companyId,
                documentType,
                isCurrent: true,
              },
              {
                isCurrent: false,
              },
            );

            // Enregistre la nouvelle version comme document courant.
            const document = documentRepository.create({
              companyId,
              documentType,
              originalName: file.originalname.slice(0, 255),
              storageKey,
              mimeType: detectedMimeType,
              fileSize: file.buffer.length,
              sha256,
              isCurrent: true,
            });

            const savedDocument =
              await documentRepository.save(document);

            // Récupère uniquement les documents courants.
            const documents = await documentRepository.find({
              where: {
                companyId,
                isCurrent: true,
              },
              select: {
                documentType: true,
              },
            });

            const typesPresents = new Set(
              documents.map((doc) => doc.documentType),
            );

            const dossierComplet = Object.values(
              KycDocumentType,
            ).every((type) => typesPresents.has(type));

            // Soumet le dossier lorsque tous les documents sont présents.
            if (dossierComplet) {
              company.kycStatus = KycStatus.PENDING;
              company.kycSubmittedAt = new Date();
              company.kycValidatedAt = null;
              company.kycRejectionReason = null;

              await companyRepository.save(company);
            }

            return savedDocument;
          },
        );

      // Retourne uniquement les informations utiles du document.
      return {
        id: documentEnregistre.id,
        companyId: documentEnregistre.companyId,
        documentType: documentEnregistre.documentType,
        originalName: documentEnregistre.originalName,
        mimeType: documentEnregistre.mimeType,
        fileSize: Number(documentEnregistre.fileSize),
        isCurrent: documentEnregistre.isCurrent,
        createdAt: documentEnregistre.createdAt,
      };
    } catch (error) {
      // Supprime le fichier si l'enregistrement échoue.
      if (fichierEnregistre) {
        await unlink(filePath).catch(() => undefined);
      }

      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        "Impossible d'enregistrer le document KYC.",
      );
    }
  }

  // Télécharge un document KYC de manière sécurisée.
  async downloadDocument(
    companyId: string,
    documentId: string,
  ) {
    const document = await this.documentRepository.findOne({
      where: {
        id: documentId,
        companyId,
      },
    });

    if (!document) {
      throw new NotFoundException(
        'Document KYC introuvable.',
      );
    }

    const filePath = resolve(
      this.storagePath,
      document.storageKey,
    );

    // Empêche l'accès à un fichier hors du stockage KYC.
    const cheminRelatif = relative(
      this.storagePath,
      filePath,
    );

    if (
      isAbsolute(document.storageKey) ||
      cheminRelatif === '..' ||
      cheminRelatif.startsWith(`..${sep}`) ||
      isAbsolute(cheminRelatif)
    ) {
      throw new BadRequestException(
        'Chemin du document invalide.',
      );
    }

    try {
      const buffer = await readFile(filePath);

      // Vérifie l'intégrité du fichier téléchargé.
      const sha256 = createHash('sha256')
        .update(buffer)
        .digest('hex');

      if (sha256 !== document.sha256) {
        throw new InternalServerErrorException(
          'Le document est endommagé ou a été modifié.',
        );
      }

      return {
        buffer,
        mimeType: document.mimeType,
        originalName: document.originalName,
      };
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }

      throw new NotFoundException(
        'Fichier KYC introuvable sur le serveur.',
      );
    }
  }
}