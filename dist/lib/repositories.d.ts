import type { CreateUserDTO } from './interfaces/interfacesUser.js';
import type { CreateCompanyDTO, UpdateCompanyDTO } from './interfaces/interfacesCompany.js';
interface LoginSecurityData {
    failedLoginAttempts: number;
    loginUnlockCode: string | null;
    loginUnlockExpiresAt: Date | null;
    loginLockedAt: Date | null;
}
export declare class UserRepository {
    create(data: CreateUserDTO): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        id: number;
        companyId: number | null;
    }>;
    isUnique(fields: 'cpf' | 'email', value: string): Promise<{
        id: number;
    } | null>;
    login(email: string): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        id: number;
        companyId: number | null;
    } | null>;
    getLoginSecurity(id: number): Promise<LoginSecurityData>;
    updateLoginSecurity(id: number, data: {
        failedLoginAttempts?: number;
        loginUnlockCode?: string | null;
        loginUnlockExpiresAt?: Date | null;
        loginLockedAt?: Date | null;
    }): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        id: number;
        companyId: number | null;
    } | null>;
    resetLoginSecurity(id: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        id: number;
        companyId: number | null;
    } | null>;
    updatePassword(id: number, hashedPassword: string): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }>;
    getAll(): Promise<{
        nome: string;
        email: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        id: number;
        companyId: number | null;
    }[]>;
    vincularCompany(companyId: number, id: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }>;
    desvincularCompany(id: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }>;
    updateCompIdRole(userId: number, companyId: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }>;
    updateRole(id: number, role: 'ADMIN' | 'USER'): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }>;
    updateRoleInCompany(id: number, role: 'ADMIN' | 'USER', companyId: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    } | null>;
    getUser(id: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        id: number;
        companyId: number | null;
    } | null>;
    changeStatus(status: 'PENDENTE' | 'APROVADO' | 'NEGADO', id: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }>;
    changeStatusInCompany(status: 'PENDENTE' | 'APROVADO' | 'NEGADO', id: number, companyId: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    } | null>;
    activeUsersInCompany(companyId: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }[]>;
    offUsersInCompany(companyId: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    }[]>;
    getCompanyUsers(companyId: number): Promise<{
        nome: string;
        email: string;
        idade: number | null;
        cpf: string | null;
        role: import("../generated/prisma/index.js").$Enums.Role;
        id: number;
    }[]>;
    getUserByIdAndCompany(id: number, companyId: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    } | null>;
    getAnyUserByIdAndCompany(id: number, companyId: number): Promise<{
        nome: string;
        email: string;
        Pass: string;
        idade: number | null;
        cpf: string | null;
        createdAt: Date;
        role: import("../generated/prisma/index.js").$Enums.Role;
        status: import("../generated/prisma/index.js").$Enums.UserStatus;
        failedLoginAttempts: number;
        loginUnlockCode: string | null;
        loginUnlockExpiresAt: Date | null;
        loginLockedAt: Date | null;
        id: number;
        companyId: number | null;
    } | null>;
}
export declare class CompanyRepository {
    existsCompany(cnpj: string): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    } | null>;
    getCompany(cnpj: string): Promise<number>;
    isUnique(fields: 'cnpj' | 'email' | 'telefone', value: string): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    } | null>;
    isUniqueNot(fields: 'cnpj' | 'email' | 'telefone', value: string, id: number): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    } | null>;
    create(data: CreateCompanyDTO): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    }>;
    deleteComp(id: number): Promise<void>;
    getAll(): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    }[]>;
    getCompanyById(id: number): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    } | null>;
    updateCompany(data: Partial<Omit<UpdateCompanyDTO, 'ownerId'>>): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    }>;
}
export declare class ChatRepositorie {
    createChat(Nome: string, CompanyId: number, Tipo: 'DIRECT' | 'GROUP'): Promise<{
        message: {
            createdAt: Date;
            id: number;
            content: string;
            userId: number;
            chatId: number;
        }[];
    } & {
        nome: string;
        createdAt: Date;
        id: number;
        companyId: number;
        tipo: import("../generated/prisma/index.js").$Enums.Tipo;
    }>;
    addMessage(userId: number, chatId: number, content: string): Promise<{
        createdAt: Date;
        id: number;
        content: string;
        userId: number;
        chatId: number;
    }>;
    getChat(nome: string): Promise<{
        nome: string;
        createdAt: Date;
        id: number;
        companyId: number;
        tipo: import("../generated/prisma/index.js").$Enums.Tipo;
    } | null>;
}
type TaskStatusFilter = 'A_FAZER' | 'EM_REVISAO' | 'CONCLUIDO' | 'ATRASADO' | 'CANCELADO';
export declare class TaskRepository {
    createTask(companyId: number, autorId: number, atarefadoId: number, chatId: number, status: TaskStatusFilter, dateLimit: Date, tarefa: string): Promise<{
        autor: {
            nome: string;
        };
        atarefado: {
            nome: string;
        } | null;
    } & {
        createdAt: Date;
        status: import("../generated/prisma/index.js").$Enums.TaskStatus;
        id: number;
        companyId: number;
        chatId: number;
        task: string;
        dateLimit: Date | null;
        autorId: number;
        atarefadoId: number | null;
    }>;
    getTaskByIdAndCompany(taskId: number, companyId: number): Promise<({
        autor: {
            nome: string;
            role: import("../generated/prisma/index.js").$Enums.Role;
            id: number;
        };
        atarefado: {
            nome: string;
            role: import("../generated/prisma/index.js").$Enums.Role;
            id: number;
        } | null;
    } & {
        createdAt: Date;
        status: import("../generated/prisma/index.js").$Enums.TaskStatus;
        id: number;
        companyId: number;
        chatId: number;
        task: string;
        dateLimit: Date | null;
        autorId: number;
        atarefadoId: number | null;
    }) | null>;
    updateTaskStatus(taskId: number, status: TaskStatusFilter): Promise<{
        autor: {
            nome: string;
        };
        atarefado: {
            nome: string;
        } | null;
    } & {
        createdAt: Date;
        status: import("../generated/prisma/index.js").$Enums.TaskStatus;
        id: number;
        companyId: number;
        chatId: number;
        task: string;
        dateLimit: Date | null;
        autorId: number;
        atarefadoId: number | null;
    }>;
    getTasks(companyId: number, assignedUserId: number, status?: TaskStatusFilter): Promise<({
        autor: {
            nome: string;
        };
        atarefado: {
            nome: string;
        } | null;
    } & {
        createdAt: Date;
        status: import("../generated/prisma/index.js").$Enums.TaskStatus;
        id: number;
        companyId: number;
        chatId: number;
        task: string;
        dateLimit: Date | null;
        autorId: number;
        atarefadoId: number | null;
    })[]>;
}
export {};
//# sourceMappingURL=repositories.d.ts.map