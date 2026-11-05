import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Company } from './company.entity';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company, 'central')
    private readonly companyRepository: Repository<Company>,
  ) {}

  // Récupère les informations de l'entreprise de l'utilisateur connecté.
  async findMyCompany(entrepriseId: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id: entrepriseId },
    });

    if (!company) {
      throw new NotFoundException('Entreprise introuvable.');
    }

    return company;
  }

  // Modifie uniquement les informations autorisées de l'entreprise.
  async updateMyCompany(
    entrepriseId: string,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<Company> {
    const company = await this.findMyCompany(entrepriseId);

    Object.assign(company, updateCompanyDto);

    return this.companyRepository.save(company);
  }
}