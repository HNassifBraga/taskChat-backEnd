import { z } from 'zod';
export declare const createCompanyScheme: z.ZodObject<{
    cnpj: z.ZodString;
    nome: z.ZodString;
    email: z.ZodEmail;
    endereco: z.ZodString;
    telefone: z.ZodString;
    ownerId: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const updateCompanyScheme: z.ZodObject<{
    nome: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodEmail>;
    cnpj: z.ZodOptional<z.ZodString>;
    telefone: z.ZodOptional<z.ZodString>;
    endereco: z.ZodOptional<z.ZodString>;
    id: z.ZodNumber;
}, z.core.$strip>;
export declare const vincularCompany: z.ZodObject<{
    cnpj: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
//# sourceMappingURL=zodCompany.d.ts.map