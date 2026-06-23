export type EmailMessage = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
};

export interface EmailService {
  send(message: EmailMessage): Promise<void>;
}

const mockEmailOutbox: EmailMessage[] = [];

export class MockEmailService implements EmailService {
  async send(message: EmailMessage): Promise<void> {
    mockEmailOutbox.push(message);
    return Promise.resolve();
  }
}

export function getMockEmailOutbox(): EmailMessage[] {
  return [...mockEmailOutbox];
}

export function resetMockEmailOutbox(): void {
  mockEmailOutbox.splice(0, mockEmailOutbox.length);
}

export const emailService: EmailService = new MockEmailService();
