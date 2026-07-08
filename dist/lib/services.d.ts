import { UserRepository, TaskRepository, ChatRepositorie } from './repositories.js';
import type { CreateCompanyDTO, UpdateCompanyDTO } from './interfaces/interfacesCompany.js';
import type { Cookies, CreateUserDTO, cleanUser } from './interfaces/interfacesUser.js';
export declare const AUTH_COOKIE_NAME = "auth_token";
type AuthenticatedUserContext = {
    id: number;
    role: string;
    companyId: number | null;
};
export declare class UserService {
    private userRepository;
    private companyRepository;
    private emailService;
    logAction(userId: number, action: string, metadata?: Record<string, string | number | boolean | null>): Promise<void>;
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
    login(email: string, pass: string): Promise<{
        requiresCode: boolean;
        email: string;
        test?: undefined;
        obj?: undefined;
    } | {
        test: boolean;
        obj: {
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
        };
        requiresCode?: undefined;
        email?: undefined;
    } | {
        test: boolean;
        requiresCode?: undefined;
        email?: undefined;
        obj?: undefined;
    }>;
    verifyLoginCode(email: string, code: string): Promise<{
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
    private sendLoginUnlockCode;
    requestPasswordReset(email: string): Promise<void>;
    resetPassword(email: string, code: string, newPassword: string): Promise<void>;
    getAll(): Promise<{
        id: number;
        nome: string;
        email: string;
        companyId: number | null;
        cpf: string | null;
        createdAt: Date;
        idade: number | null;
        role: string;
        status: string;
    }[]>;
    vincularCompany(id: number, cnpj: string): Promise<{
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
    desvincularCompany(id: number, actorId?: number): Promise<{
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
    createCookies(id: number): Promise<{
        name: string;
        value: string;
        options: {
            httpOnly: boolean;
            secure: boolean;
            sameSite: "none" | "lax";
            maxAge: number;
        };
    }>;
    resetCookies(): {
        name: string;
        options: {
            httpOnly: boolean;
            secure: boolean;
            sameSite: "none" | "lax";
        };
    };
    decodeToken(token: unknown): Cookies;
    getUserToLocalStorage(id: number): Promise<{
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
    activeUsersInCompany(companyId: number): Promise<cleanUser[]>;
    offUsersInCompany(companyId: number): Promise<cleanUser[]>;
    changeStatus(status: 'APROVADO' | 'NEGADO', id: number, actor: AuthenticatedUserContext): Promise<{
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
    updateRole(role: 'ADMIN' | 'USER', id: number, actor: AuthenticatedUserContext): Promise<{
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
    getCompanyUsers(companyId: number): Promise<{
        nome: string;
        email: string;
        idade: number | null;
        cpf: string | null;
        role: import("../generated/prisma/index.js").$Enums.Role;
        id: number;
    }[]>;
}
export declare class CompanyService {
    private companyRepository;
    private userRep;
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
    getCompany(id: number): Promise<{
        nome: string;
        email: string;
        createdAt: Date;
        id: number;
        cnpj: string;
        telefone: string;
        endereco: string;
        ownerId: number;
    } | null>;
    updateCompany(data: Partial<Omit<UpdateCompanyDTO, 'ownerId'>>, requester: AuthenticatedUserContext): Promise<{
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
export declare class chatService {
    private readonly chatRep;
    constructor(chatRep?: ChatRepositorie);
    createChat(nome: string, companyId: number, tipo: 'DIRECT' | 'GROUP'): Promise<{
        userId: number;
        content: string;
    }[] | undefined>;
    createMessage(userId: number, content: string, chatName: string, companyId?: number): Promise<{
        createdAt: Date;
        id: number;
        content: string;
        userId: number;
        chatId: number;
    }>;
}
interface CreateTaskInput {
    companyId: number;
    requesterId: number;
    requesterRole: string;
    assignedUserId: number;
    task: string;
    description?: string;
    dueDate: Date;
}
type TaskStatusFilter = 'A_FAZER' | 'EM_REVISAO' | 'CONCLUIDO' | 'ATRASADO' | 'CANCELADO';
interface UpdateTaskStatusInput {
    companyId: number;
    requesterId: number;
    requesterRole: string;
    taskId: number;
    status: TaskStatusFilter;
}
export declare class TaskService {
    private readonly taskrepo;
    private readonly chatrepo;
    private readonly userRepository;
    constructor(taskrepo?: TaskRepository, chatrepo?: ChatRepositorie, userRepository?: UserRepository);
    createTask(input: CreateTaskInput): Promise<{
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
    getTasks(companyId: number, requesterId: number, requesterRole: string, status?: TaskStatusFilter, assignedUserId?: number): Promise<{
        id: number;
        task: string;
        status: TaskStatusFilter;
        dateLimit: Date | null;
        createdAt: Date;
        autor: string;
        atarefado: string | null;
        atarefadoId: number | null;
    }[]>;
    updateTaskStatus(input: UpdateTaskStatusInput): Promise<{
        id: number;
        task: string;
        status: import("../generated/prisma/index.js").$Enums.TaskStatus;
        dateLimit: Date | null;
        createdAt: Date;
        autor: string;
        atarefado: string | null;
        atarefadoId: number | null;
    }>;
}
export {};
//# sourceMappingURL=services.d.ts.map