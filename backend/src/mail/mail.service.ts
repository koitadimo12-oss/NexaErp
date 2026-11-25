import {
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  constructor(private readonly configService: ConfigService) {}

  // Initialise le transporteur SMTP au démarrage.
  onModuleInit(): void {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT', '587'));
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    const secure =
      this.configService.get<string>('SMTP_SECURE', 'false') === 'true';

    if (!host || !user || !pass || !Number.isInteger(port) || port <= 0) {
      this.logger.warn(
        'Configuration SMTP absente ou invalide. Le service mail ne pourra pas envoyer de messages.',
      );
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
  }

  // Échappe les caractères HTML pour éviter l'injection.
  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      const replacements: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return replacements[character];
    });
  }

  // Envoie un code OTP par email.
  async sendOtp(email: string, code: string): Promise<void> {
    if (!this.transporter) {
      throw new InternalServerErrorException(
        "Le service d'envoi d'e-mails n'est pas configuré.",
      );
    }

    const sender =
      this.configService.get<string>('SMTP_FROM') ||
      this.configService.get<string>('SMTP_USER');

    const codeHtml = this.escapeHtml(code);
    const codeText = code;

    try {
      await this.transporter.sendMail({
        from: sender,
        to: email,
        subject: 'Votre code de vérification NexaERP',
        text: `Votre code de vérification NexaERP est : ${codeText}. Il expire dans 5 minutes.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
            <h2>Vérification de votre compte NexaERP</h2>
            <p>Voici votre code de vérification :</p>
            <h1 style="letter-spacing: 8px;">${codeHtml}</h1>
            <p>Ce code expire dans <strong>5 minutes</strong>.</p>
            <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>
          </div>
        `,
      });
    } catch (error) {
      this.logger.error("Échec de l'envoi de l'e-mail OTP.");

      throw new InternalServerErrorException(
        "Impossible d'envoyer l'e-mail de vérification.",
      );
    }
  }
}