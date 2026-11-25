import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Company } from '../companies/company.entity';
import { Client } from './client.entity';
import { TenantConnectionService } from '../database/tenant-connection.service';

import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(
    // Accès aux entreprises dans la base centrale.
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,

    // Gestion des connexions multi-tenant.
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  // Récupère la connexion à la base de l'entreprise.
  private async getTenantConnection(
    entrepriseId: string,
  ): Promise<DataSource> {
    const entreprise = await this.companyRepository.findOneBy({
      id: entrepriseId,
      isActive: true,
    });

    if (!entreprise) {
      throw new UnauthorizedException(
        'Entreprise introuvable ou inactive.',
      );
    }

    return this.tenantConnectionService.getConnection(
      entreprise.databaseName,
    );
  }

  // Récupère le repository Client de l'entreprise.
  private async getClientRepository(
    entrepriseId: string,
  ): Promise<Repository<Client>> {
    const connection = await this.getTenantConnection(entrepriseId);
    return connection.getRepository(Client);
  }

  // Liste les clients de l'entreprise.
  async findAll(entrepriseId: string) {
    const repository = await this.getClientRepository(entrepriseId);

    return repository.find({
      where: { entrepriseId },
      order: { dateCreation: 'DESC' },
    });
  }

  // Recherche un client par son identifiant.
  async findById(clientId: string, entrepriseId: string) {
    const repository = await this.getClientRepository(entrepriseId);

    const client = await repository.findOne({
      where: {
        id: clientId,
        entrepriseId,
      },
    });

    if (!client) {
      throw new NotFoundException('Client introuvable.');
    }

    return client;
  }

  // Crée un client dans l'entreprise.
  async create(entrepriseId: string, dto: CreateClientDto) {
    const repository = await this.getClientRepository(entrepriseId);

    if (dto.email) {
      const clientExistant = await repository.findOne({
        where: {
          email: dto.email,
          entrepriseId,
        },
      });

      if (clientExistant) {
        throw new ConflictException(
          'Un client avec cette adresse e-mail existe déjà.',
        );
      }
    }

    const nouveauClient = repository.create({
      ...dto,
      entrepriseId,
    });

    const clientEnregistre = await repository.save(nouveauClient);

    return {
      message: 'Client créé avec succès.',
      client: clientEnregistre,
    };
  }

  // Modifie un client de l'entreprise.
  async update(
    clientId: string,
    entrepriseId: string,
    dto: UpdateClientDto,
  ) {
    const repository = await this.getClientRepository(entrepriseId);

    const client = await repository.findOne({
      where: {
        id: clientId,
        entrepriseId,
      },
    });

    if (!client) {
      throw new NotFoundException('Client introuvable.');
    }

    if (dto.email && dto.email !== client.email) {
      const emailExistant = await repository.findOne({
        where: {
          email: dto.email,
          entrepriseId,
        },
      });

      if (emailExistant) {
        throw new ConflictException(
          'Un client avec cette adresse e-mail existe déjà.',
        );
      }
    }

    Object.assign(client, dto);

    const clientModifie = await repository.save(client);

    return {
      message: 'Client modifié avec succès.',
      client: clientModifie,
    };
  }

  // Supprime un client de l'entreprise.
  async remove(clientId: string, entrepriseId: string) {
    const repository = await this.getClientRepository(entrepriseId);

    const client = await repository.findOne({
      where: {
        id: clientId,
        entrepriseId,
      },
    });

    if (!client) {
      throw new NotFoundException('Client introuvable.');
    }

    await repository.remove(client);

    return {
      message: 'Client supprimé avec succès.',
    };
  }
}