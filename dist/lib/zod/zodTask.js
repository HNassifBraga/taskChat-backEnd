import { z } from 'zod';
z.config(z.locales.pt());
export const createTaskSchema = z.object({
    assignedUserId: z
        .number({ message: 'O funcionário responsável é obrigatório' })
        .int()
        .positive({ message: 'O ID do funcionário deve ser um número positivo' }),
    task: z
        .string({ message: 'O texto da tarefa é obrigatório' })
        .min(1, { message: 'O texto da tarefa não pode estar vazio' })
        .max(500, { message: 'O texto da tarefa deve ter no máximo 500 caracteres' }),
    description: z
        .string()
        .max(1000, { message: 'A descrição deve ter no máximo 1000 caracteres' })
        .optional(),
    dueDate: z.coerce.date({ message: 'A data limite é obrigatória e deve ser válida' }),
});
export const getTasksSchema = z.object({
    status: z
        .enum(['A_FAZER', 'EM_REVISAO', 'CONCLUIDO', 'ATRASADO', 'CANCELADO'])
        .optional(),
    assignedUserId: z
        .number({ message: 'O funcionário responsável deve ser um número' })
        .int()
        .positive({ message: 'O ID do funcionário deve ser um número positivo' })
        .optional(),
});
export const updateTaskStatusSchema = z.object({
    taskId: z
        .number({ message: 'A tarefa é obrigatória' })
        .int()
        .positive({ message: 'O ID da tarefa deve ser um número positivo' }),
    status: z.enum(['A_FAZER', 'EM_REVISAO', 'CONCLUIDO', 'ATRASADO', 'CANCELADO'], {
        message: 'Status da tarefa inválido',
    }),
});
//# sourceMappingURL=zodTask.js.map