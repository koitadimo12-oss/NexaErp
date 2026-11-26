import 'multer';

import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ParseEnumPipe,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { CompaniesService } from './companies.service';
import { KycService } from './kyc/kyc.service';
import { KycDocumentType } from './kyc-document.entity';
import { UpdateCompanyDto } from './dto/update-company.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { RequireActiveSubscription } from '../subscriptions/decorators/require-active-subscription.decorator';
import { SubscriptionGuard } from '../subscriptions/guards/subscription.guard';

@Controller('companies')
@UseGuards(JwtAuthGuard)
export class CompaniesController {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly kycService: KycService,
  ) {}

  // Consulte les informations de l'entreprise connectée.
  @Get('me')
  findMyCompany(@CurrentUser() user: { entrepriseId: string }) {
    return this.companiesService.findMyCompany(user.entrepriseId);
  }

  // Modifie les informations autorisées de l'entreprise connectée.
  @Patch('me')
  @UseGuards(SubscriptionGuard)
  @RequireActiveSubscription()
  updateMyCompany(
    @CurrentUser() user: { entrepriseId: string },
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    return this.companiesService.updateMyCompany(
      user.entrepriseId,
      updateCompanyDto,
    );
  }

  // Reçoit un document KYC de l'entreprise connectée.
  @Post('me/kyc-documents')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('companies.kyc.manage')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  uploadKycDocument(
    @CurrentUser() user: { entrepriseId: string },
    @UploadedFile() file: Express.Multer.File,
    @Body('documentType', new ParseEnumPipe(KycDocumentType))
    documentType: KycDocumentType,
  ) {
    return this.kycService.uploadDocument(
      user.entrepriseId,
      documentType,
      file,
    );
  }
}