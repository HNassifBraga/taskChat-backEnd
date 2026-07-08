interface CreateAuditLogInput {
    userId: number;
    action: string;
    metadata?: Record<string, string | number | boolean | null>;
}
export declare const auditService: {
    createLog(input: CreateAuditLogInput): Promise<void>;
};
export {};
//# sourceMappingURL=auditService.d.ts.map