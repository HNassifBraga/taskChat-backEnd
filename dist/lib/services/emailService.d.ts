interface SendLoginCodeInput {
    to: string;
    code: string;
}
export declare class EmailService {
    private createTransporter;
    sendLoginUnlockCode(input: SendLoginCodeInput): Promise<void>;
    sendPasswordResetCode(input: SendLoginCodeInput): Promise<void>;
}
export {};
//# sourceMappingURL=emailService.d.ts.map