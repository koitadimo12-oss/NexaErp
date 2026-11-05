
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
import { mkdir, writeFile, unlink } from 'fs/promises';
import { join, resolve } from 'path';

import { Company } from '../company.entity';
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

    // Signature PDF.
    if (buffer.subarray(0, 5).toString() === '%PDF-') {
      return 'application/pdf';
    }

    // Signature JPEG.
    if (
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      return 'image/jpeg';
    }

    // Signature PNG.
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

  // Enregistre un document KYC pour l'entreprise connectée.
  async uploadDocument(
    companyId: string,
    documentType: KycDocumentType,
    file: Express.Multer.File,
  ): Promise<KycDocument> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Aucun fichier reçu.');
    }

    if (!Object.values(KycDocumentType).includes(documentType)) {
      throw new BadRequestException('Type de document invalide.');
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        'Le fichier ne doit pas dépasser 10 Mo.',
      );
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Format accepté : PDF, JPEG ou PNG.',
      );
    }

    // Vérifie le format réel du fichier.
    const detectedMimeType = this.detectMimeType(file.buffer);

    if (!detectedMimeType || detectedMimeType !== file.mimetype) {
      throw new BadRequestException(
        'Le contenu du fichier ne correspond pas à son format déclaré.',
      );
    }

    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Entreprise introuvable.');
    }

    const storageName = randomUUID();
    const storageKey = join(companyId, storageName);
    const companyDirectory = join(this.storagePath, companyId);
    const filePath = resolve(companyDirectory, storageName);

    // Calcule l'empreinte SHA-256 du document.
    const sha256 = createHash('sha256')
      .update(file.buffer)
      .digest('hex');

    const document = this.documentRepository.create({
      companyId,
      documentType,
      originalName: file.originalname.slice(0, 255),
      storageKey: storageKey.replace(/\\/g, '/'),
      mimeType: detectedMimeType,
      fileSize: file.size,
      sha256,
    });

    try {
      await mkdir(companyDirectory, { recursive: true });

      await writeFile(filePath, file.buffer, { flag: 'wx' });

      return await this.documentRepository.save(document);
    } catch {
      await unlink(filePath).catch(() => undefined);

      throw new InternalServerErrorException(
        "Impossible d'enregistrer le document KYC.",
      );
    }
  }
}
