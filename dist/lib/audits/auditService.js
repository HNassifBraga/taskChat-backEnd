import { prisma } from '../../src/database.js';
export const auditService = {
    async createLog(input) {
        await prisma.logs.create({
            data: {
                userId: input.userId,
                action: input.action,
                metaData: input.metadata ?? {},
            },
        });
    },
};
//# sourceMappingURL=auditService.js.map