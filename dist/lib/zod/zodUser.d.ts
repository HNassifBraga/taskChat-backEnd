import { z } from 'zod';
export declare const createUserScheme: z.ZodObject<{
    nome: z.ZodString;
    cpf: z.ZodString;
    email: z.ZodEmail;
    idade: z.ZodNumber;
    pass: z.ZodString;
    cnpj: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const loginScheme: z.ZodObject<{
    email: z.ZodEmail;
    pass: z.ZodString;
}, z.core.$strip>;
export declare const verifyLoginCodeScheme: z.ZodObject<{
    email: z.ZodEmail;
    code: z.ZodString;
}, z.core.$strip>;
export declare const requestPasswordResetScheme: z.ZodObject<{
    email: z.ZodEmail;
}, z.core.$strip>;
export declare const resetPasswordScheme: z.ZodObject<{
    email: z.ZodEmail;
    code: z.ZodString;
    newPassword: z.ZodString;
}, z.core.$strip>;
//# sourceMappingURL=zodUser.d.ts.map