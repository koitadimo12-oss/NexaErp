import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
  StreamableFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { PlatformJwtAuthGuard } from '../../platform-auth/platform-jwt-auth.guard';

import { CompaniesAdminService } from './companies-admin.service';
import { KycService } from '../kyc/kyc.service';

import { RejectKycDto } from './dto/reject-kyc.dto';
import { SuspendCompanyDto } from './dto/suspend-company.dto';
import { ConfirmPaymentDto } from '../dto/confirm-payment.dto';

@Controller('platform/companies')
@UseGuards(PlatformJwtAuthGuard)
export class CompaniesAdminController {
  constructor(
    private readonly companiesAdminService: CompaniesAdminService,
    private readonly kycService: KycService,
  ) {}

  // Liste paginée des entreprises.
  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.companiesAdminService.findAll(
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }

  // Consulte les documents KYC d'une entreprise.
  @Get(':id/kyc/documents')
  findKycDocuments(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.companiesAdminService.findKycDocuments(id);
  }

  // Télécharge un document KYC.
  @Get(':id/kyc/documents/:documentId/download')
  async downloadKycDocument(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('documentId', ParseUUIDPipe) documentId: string,
  ) {
    const document = await this.kycService.downloadDocument(
      id,
      documentId,
    );

    const safeFilename = document.originalName.replace(
      /[^\w.\- ]/g,
      '_',
    );

    return new StreamableFile(document.buffer, {
      type: document.mimeType,
      disposition: `attachment; filename="${safeFilename}"`,
    });
  }

  // Consulte les détails d'une entreprise.
  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.companiesAdminService.findOne(id);
  }

  // Approuve le dossier KYC.
  @Post(':id/kyc/approve')
  @HttpCode(HttpStatus.OK)
  approveKyc(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.companiesAdminService.approveKyc(id);
  }

  // Confirme le paiement et active l'abonnement pour 30 jours.
  @Post(':id/confirm-payment')
  @HttpCode(HttpStatus.OK)
  confirmPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ConfirmPaymentDto,
  ) {
    return this.companiesAdminService.confirmPayment(id, dto);
  }

  // Rejette le dossier KYC.
  @Post(':id/kyc/reject')
  @HttpCode(HttpStatus.OK)
  rejectKyc(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectKycDto,
  ) {
    return this.companiesAdminService.rejectKyc(id, dto);
  }

  // Suspend une entreprise.
  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  suspendCompany(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SuspendCompanyDto,
  ) {
    return this.companiesAdminService.suspendCompany(id, dto);
  }

  // Réactive une entreprise si son abonnement est toujours valide.
  @Post(':id/reactivate')
  @HttpCode(HttpStatus.OK)
  reactivateCompany(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.companiesAdminService.reactivateCompany(id);
  }
}