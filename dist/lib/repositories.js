// repositories -> camada que acessa os dados
import { prisma } from '../src/database.js';
const loginSecurityFallback = new Map();
const isLoginSecuritySchemaError = (error) => {
    const message = error instanceof Error ? error.message : '';
    return message.includes('failedLoginAttempts') || message.includes('loginUnlockCode');
};
export class UserRepository {
    //sign up page
    async create(data) {
        const user = await prisma.user.create({
            data: {
                nome: data.nome,
                cpf: data.cpf,
                email: data.email,
                idade: data.idade,
                Pass: data.pass,
            },
            select: {
                id: true,
                nome: true,
                email: true,
                Pass: true,
                idade: true,
                cpf: true,
                createdAt: true,
                companyId: true,
                role: true,
                status: true
            }
        });
        return user;
    }
    async isUnique(fields, value) {
        return await prisma.user.findFirst({
            where: {
                [fields]: value
            },
            select: {
                id: true
            }
        });
    }
    // ________________________________________________________________________________________
    // login
    async login(email) {
        return await prisma.user.findUnique({
            where: {
                email: email
            },
            select: {
                id: true,
                nome: true,
                email: true,
                Pass: true,
                idade: true,
                cpf: true,
                createdAt: true,
                companyId: true,
                role: true,
                status: true
            }
        });
    }
    async getLoginSecurity(id) {
        const defaultSecurity = {
            failedLoginAttempts: 0,
            loginUnlockCode: null,
            loginUnlockExpiresAt: null,
            loginLockedAt: null
        };
        try {
            const user = await prisma.user.findUnique({
                where: {
                    id: id
                },
                select: {
                    failedLoginAttempts: true,
                    loginUnlockCode: true,
                    loginUnlockExpiresAt: true,
                    loginLockedAt: true
                }
            });
            return user ?? defaultSecurity;
        }
        catch (error) {
            if (isLoginSecuritySchemaError(error)) {
                return loginSecurityFallback.get(id) ?? defaultSecurity;
            }
            throw error;
        }
    }
    async updateLoginSecurity(id, data) {
        try {
            return await prisma.user.update({
                where: {
                    id: id
                },
                data: data
            });
        }
        catch (error) {
            if (isLoginSecuritySchemaError(error)) {
                const current = loginSecurityFallback.get(id) ?? {
                    failedLoginAttempts: 0,
                    loginUnlockCode: null,
                    loginUnlockExpiresAt: null,
                    loginLockedAt: null
                };
                loginSecurityFallback.set(id, {
                    ...current,
                    ...data,
                });
                return await this.getUser(id);
            }
            throw error;
        }
    }
    async resetLoginSecurity(id) {
        try {
            return await prisma.user.update({
                where: {
                    id: id
                },
                data: {
                    failedLoginAttempts: 0,
                    loginUnlockCode: null,
                    loginUnlockExpiresAt: null,
                    loginLockedAt: null
                }
            });
        }
        catch (error) {
            if (isLoginSecuritySchemaError(error)) {
                loginSecurityFallback.delete(id);
                return await this.getUser(id);
            }
            throw error;
        }
    }
    async updatePassword(id, hashedPassword) {
        return await prisma.user.update({
            where: {
                id: id
            },
            data: {
                Pass: hashedPassword
            }
        });
    }
    // ___________________________________________________________________________________________
    // get all users for superuser
    async getAll() {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                nome: true,
                email: true,
                companyId: true,
                cpf: true,
                createdAt: true,
                idade: true,
                role: true,
                status: true
            }
        });
        return users;
    }
    // ___________________________________________________________________________________________
    // acho que vou alterar isso
    async vincularCompany(companyId, id) {
        const user = await prisma.user.update({
            data: {
                companyId: companyId,
                status: 'PENDENTE'
            }, where: {
                id: id
            }
        });
        return user;
    }
    // ___________________________________________________________________________________________
    // caso o usuário seja negado remove o id da empresa
    async desvincularCompany(id) {
        const user = await prisma.user.update({
            data: {
                companyId: null
            }, where: {
                id: id
            }
        });
        return user;
    }
    // ___________________________________________________________________________________________
    // atualizar o role para quando o usuário registrar a empresa
    async updateCompIdRole(userId, companyId) {
        const updated = await prisma.user.update({
            where: {
                id: userId
            }, data: {
                role: 'CEO',
                companyId: companyId
            }
        });
        return updated;
    }
    // ___________________________________________________________________________________________
    // transformar o usuário em admin ou user usando uma conta ceo
    async updateRole(id, role) {
        const updated = await prisma.user.update({
            where: {
                id: id
            }, data: {
                role: role
            }
        });
        return updated;
    }
    async updateRoleInCompany(id, role, companyId) {
        const target = await this.getAnyUserByIdAndCompany(id, companyId);
        if (!target)
            return null;
        const updated = await prisma.user.update({
            where: {
                id: target.id
            },
            data: {
                role: role
            }
        });
        return updated;
    }
    // ___________________________________________________________________________________________
    // nao sei para o que é isso
    async getUser(id) {
        const user = await prisma.user.findUnique({
            where: {
                id: id
            },
            select: {
                id: true,
                nome: true,
                email: true,
                Pass: true,
                idade: true,
                cpf: true,
                createdAt: true,
                companyId: true,
                role: true,
                status: true
            }
        });
        return user;
    }
    // ___________________________________________________________________________________________
    // aceitar ou negar um usuário que quer ser colaborador
    async changeStatus(status, id) {
        const updated = await prisma.user.update({
            where: {
                id: id
            }, data: {
                status: status
            }
        });
        return updated;
    }
    async changeStatusInCompany(status, id, companyId) {
        const target = await this.getAnyUserByIdAndCompany(id, companyId);
        if (!target)
            return null;
        const updated = await prisma.user.update({
            where: {
                id: target.id
            }, data: {
                status: status,
                companyId: status === 'NEGADO' ? null : companyId
            }
        });
        return updated;
    }
    // ___________________________________________________________________________________________
    // pegar usuários que são aprovados na empresa 
    async activeUsersInCompany(companyId) {
        const users = await prisma.user.findMany({
            where: {
                status: 'APROVADO',
                companyId: companyId,
            }
        });
        return users;
    }
    // ___________________________________________________________________________________________
    // usuários que estão para serem aprovados ou negados na empresa
    async offUsersInCompany(companyId) {
        const users = await prisma.user.findMany({
            where: {
                companyId: companyId,
                status: 'PENDENTE'
            }
        });
        return users;
    }
    // ___________________________________________________________________________________________
    async getCompanyUsers(companyId) {
        const users = await prisma.user.findMany({
            where: {
                companyId: companyId,
                status: 'APROVADO'
            },
            select: {
                id: true,
                nome: true,
                email: true,
                role: true,
                cpf: true,
                idade: true
            }
        });
        return users;
    }
    async getUserByIdAndCompany(id, companyId) {
        return await prisma.user.findFirst({
            where: {
                id,
                companyId,
                status: 'APROVADO'
            }
        });
    }
    async getAnyUserByIdAndCompany(id, companyId) {
        return await prisma.user.findFirst({
            where: {
                id,
                companyId,
            }
        });
    }
}
export class CompanyRepository {
    // usado para ver se a empresa existe na hora de um usuário se registrar a uma empresa ou na hora de um ceo registrar a empresa
    async existsCompany(cnpj) {
        return await prisma.company.findFirst({
            where: {
                cnpj: cnpj
            }
        });
    }
    // ___________________________________________________________________________________________
    // pegar o id da empresa
    async getCompany(cnpj) {
        const company = await prisma.company.findUniqueOrThrow({
            where: {
                cnpj: cnpj
            },
        });
        return company.id;
    }
    // ___________________________________________________________________________________________
    // acho que essa funçao ja existe. provavelmente mudaaaaaa!!!!!!!!!!! 
    async isUnique(fields, value) {
        return await prisma.company.findFirst({
            where: {
                [fields]: value
            }
        });
    }
    // ___________________________________________________________________________________________
    async isUniqueNot(fields, value, id) {
        return await prisma.company.findFirst({
            where: {
                [fields]: value,
                NOT: {
                    id: id
                }
            }
        });
    }
    //cria company
    async create(data) {
        const company = await prisma.company.create({
            data: {
                cnpj: data.cnpj,
                nome: data.nome,
                email: data.email,
                endereco: data.endereco,
                telefone: data.telefone,
                ownerId: data.ownerId
            }
        });
        return company;
    }
    // ___________________________________________________________________________________________
    // deletar empresa
    async deleteComp(id) {
        const company = await prisma.company.delete({
            where: {
                id: id
            }
        });
    }
    // ___________________________________________________________________________________________
    // pegar todas as empresas para o superUser
    async getAll() {
        const companys = await prisma.company.findMany();
        return companys;
    }
    // ___________________________________________________________________________________________
    async getCompanyById(id) {
        const company = await prisma.company.findUnique({
            where: {
                id: id
            }
        });
        return company;
    }
    async updateCompany(data) {
        const company = await prisma.company.update({
            where: {
                id: data.id
            }, data: {
                cnpj: data.cnpj,
                nome: data.nome,
                email: data.email,
                endereco: data.endereco,
                telefone: data.telefone
            }
        });
        return company;
    }
}
export class ChatRepositorie {
    async createChat(Nome, CompanyId, Tipo) {
        const chat = await prisma.chat.upsert({
            where: { nome: Nome },
            update: {},
            create: {
                nome: Nome,
                companyId: CompanyId,
                tipo: Tipo
            },
            include: {
                message: {
                    orderBy: { createdAt: 'asc' },
                    take: 50
                }
            }
        });
        return chat;
    }
    async addMessage(userId, chatId, content) {
        const message = await prisma.message.create({
            data: {
                userId: userId,
                chatId: chatId,
                content: content
            }
        });
        return message;
    }
    async getChat(nome) {
        const chat = await prisma.chat.findUnique({
            where: {
                nome: nome
            }
        });
        return chat;
    }
}
export class TaskRepository {
    async createTask(companyId, autorId, atarefadoId, chatId, status, dateLimit, tarefa) {
        const task = await prisma.tasks.create({
            data: {
                companyId: companyId,
                autorId: autorId,
                atarefadoId: atarefadoId,
                chatId: chatId,
                status: status,
                dateLimit: dateLimit,
                task: tarefa
            },
            include: {
                autor: { select: { nome: true } },
                atarefado: { select: { nome: true } }
            }
        });
        return task;
    }
    async getTaskByIdAndCompany(taskId, companyId) {
        return await prisma.tasks.findFirst({
            where: {
                id: taskId,
                companyId: companyId
            },
            include: {
                autor: { select: { id: true, nome: true, role: true } },
                atarefado: { select: { id: true, nome: true, role: true } }
            }
        });
    }
    async updateTaskStatus(taskId, status) {
        return await prisma.tasks.update({
            where: {
                id: taskId
            },
            data: {
                status: status
            },
            include: {
                autor: { select: { nome: true } },
                atarefado: { select: { nome: true } }
            }
        });
    }
    async getTasks(companyId, assignedUserId, status) {
        const where = { companyId, atarefadoId: assignedUserId };
        if (status) {
            where.status = status;
        }
        const tasks = await prisma.tasks.findMany({
            where,
            include: {
                autor: { select: { nome: true } },
                atarefado: { select: { nome: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        return tasks;
    }
}
// model Tasks{
//   id Int @id @default(autoincrement())
//   company Company @relation(fields: [companyId],references: [id])
//   companyId Int
//   autor User @relation("tarefaPassada",fields: [autorId],references: [id])
//   autorId Int
//   atarefado User? @relation("tarefaRecebida", fields: [atarefadoId],references: [id])
//   atarefadoId Int?
//   chat Chat @relation(fields: [chatId],references: [id])
//   chatId Int
//   task String
//   status String
//   createdAt DateTime @default(now())
//   dateLimit DateTime?
// }
//# sourceMappingURL=repositories.js.map