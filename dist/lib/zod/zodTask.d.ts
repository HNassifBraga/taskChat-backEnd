import { z } from 'zod';
export declare const createTaskSchema: z.ZodObject<{
    assignedUserId: z.ZodNumber;
    task: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    dueDate: z.ZodCoercedDate<unknown>;
}, z.core.$strip>;
export declare const getTasksSchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<{
        A_FAZER: "A_FAZER";
        EM_REVISAO: "EM_REVISAO";
        CONCLUIDO: "CONCLUIDO";
        ATRASADO: "ATRASADO";
        CANCELADO: "CANCELADO";
    }>>;
    assignedUserId: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const updateTaskStatusSchema: z.ZodObject<{
    taskId: z.ZodNumber;
    status: z.ZodEnum<{
        A_FAZER: "A_FAZER";
        EM_REVISAO: "EM_REVISAO";
        CONCLUIDO: "CONCLUIDO";
        ATRASADO: "ATRASADO";
        CANCELADO: "CANCELADO";
    }>;
}, z.core.$strip>;
//# sourceMappingURL=zodTask.d.ts.map