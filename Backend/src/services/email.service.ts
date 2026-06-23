export type EmailMessage = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
};

export interface EmailService {
  send(message: EmailMessage): Promise<void>;
}

export class MockEmailService implements EmailService {
  async send(_message: EmailMessage): Promise<void> {
    return Promise.resolve();
  }
}

export const emailService: EmailService = new MockEmailService();
