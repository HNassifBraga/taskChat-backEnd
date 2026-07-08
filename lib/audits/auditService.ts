import { prisma } from '../../src/database';

interface CreateAuditLogInput {
  userId: number;
  action: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export const auditService = {
  async createLog(input: CreateAuditLogInput): Promise<void> {
    await prisma.logs.create({
      data: {
        userId: input.userId,
        action: input.action,
        metaData: input.metadata ?? {},
      },
    });
  },
};
