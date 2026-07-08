// Services -> Contém as regras de negócios. 


import jwt from 'jsonwebtoken';
import { randomInt } from 'crypto';
import {UserRepository, CompanyRepository, TaskRepository, ChatRepositorie} from './repositories.js'
import type {CreateCompanyDTO, UpdateCompanyDTO} from './interfaces/interfacesCompany.js'
import { hash, compareSync } from 'bcrypt';
import type { Cookies, CreateUserDTO, cleanUser } from './interfaces/interfacesUser.js';
import { AppError } from './errors/AppError.js';
import { auditService } from './audits/auditService.js';
import { taskEvents } from './server/taskEvents.js';
import { EmailService } from './services/emailService.js';

 // Nível de segurança/complexidade

export const AUTH_COOKIE_NAME = 'auth_token';

type AuthenticatedUserContext = {
    id: number;
    role: string;
    companyId: number | null;
}

export class UserService{
    
    private userRepository = new UserRepository();
    private companyRepository = new CompanyRepository();
    private emailService = new EmailService();

    async logAction(
        userId:number,
        action:string,
        metadata:Record<string, string | number | boolean | null> = {}
    ): Promise<void> {
        await auditService.createLog({
            userId,
            action,
            metadata,
        });
    }
    

    //cadastra o usuário
    async create(data:CreateUserDTO)
    {
        const emailExists = await this.userRepository.isUnique('email', data.email);
        if(emailExists)throw new Error('email já cadastrado, digite um novo ou faça login.');
        const cpfExists = await this.userRepository.isUnique('cpf', data.cpf);
        if(cpfExists)throw new Error('cpf já cadastrado, digite um novo ou faça login.')

            
        const name = data.nome.toUpperCase();

        const hashedPassword = await hash(data.pass, Number(process.env.saltRounds));

        if(data.company && typeof(data.company) == 'string')
        {
            const companyId:number = (await this.companyRepository.getCompany(data.company))!;
            const obj = {nome:name,cpf:data.cpf,  email:data.email, idade:data.idade, pass:hashedPassword, company:companyId };
            const user = await this.userRepository.create(obj);
            await auditService.createLog({
                userId: user.id,
                action: 'CREATE_USER',
                metadata: { email: user.email },
            });
            return user;
        }else{
            const obj = {nome:name,cpf:data.cpf,  email:data.email, idade:data.idade, pass:hashedPassword };
            const user = await this.userRepository.create(obj);
            await auditService.createLog({
                userId: user.id,
                action: 'CREATE_USER',
                metadata: { email: user.email },
            });
            return user;
        }
    }

// _____________________________________________________________________________________________________________________________________



    // autenticar os usuários
    async login(email:string,pass:string){

        const obj = await this.userRepository.login(email);//pega os dados do usuário pelo email
        if(obj === null || obj === undefined || !obj)throw new Error('Não achamos esse email no db')//caso nao ache o email, throw erro de que nao existe
        const loginSecurity = await this.userRepository.getLoginSecurity(obj.id);

        if (loginSecurity.loginLockedAt && loginSecurity.loginUnlockCode && loginSecurity.loginUnlockExpiresAt) {
            if (loginSecurity.loginUnlockExpiresAt > new Date()) {
                await auditService.createLog({
                    userId: obj.id,
                    action: 'LOGIN_CODE_REQUIRED',
                    metadata: { email: obj.email },
                });
                return { requiresCode: true, email: obj.email };
            }

            await this.sendLoginUnlockCode(obj.id, obj.email);
            return { requiresCode: true, email: obj.email };
        }

        if(compareSync(pass, obj.Pass ) === true){
            try{
                await this.userRepository.resetLoginSecurity(obj.id);
                await auditService.createLog({
                    userId: obj.id,
                    action: 'LOGIN',
                    metadata: { email: obj.email },
                });
            }catch(error){
                console.error('Erro ao limpar segurança do login', error);
            }
            return {test:true, obj:obj}//se a senha do db = senha digitada retorne 
        }else{
            const failedLoginAttempts = loginSecurity.failedLoginAttempts + 1;

            try{
                if (failedLoginAttempts >= 10) {
                    await this.sendLoginUnlockCode(obj.id, obj.email);
                    await auditService.createLog({
                        userId: obj.id,
                        action: 'LOGIN_LOCKED',
                        metadata: { email: obj.email, failedLoginAttempts },
                    });
                    return { requiresCode: true, email: obj.email };
                }

                await this.userRepository.updateLoginSecurity(obj.id, {
                    failedLoginAttempts,
                });
                await auditService.createLog({
                    userId: obj.id,
                    action: 'LOGIN_FAILED',
                    metadata: { email: obj.email, failedLoginAttempts },
                });
            }catch(error){
                console.error('Erro ao registrar tentativa de login', error);
            }
            return {test:false}
        }
    }

    async verifyLoginCode(email:string, code:string)
    {
        const user = await this.userRepository.login(email);
        if(!user){
            throw new AppError(
                'Código inválido ou expirado',
                400,
                'INVALID_LOGIN_CODE'
            );
        }
        const loginSecurity = await this.userRepository.getLoginSecurity(user.id);

        if (!loginSecurity.loginUnlockCode || !loginSecurity.loginUnlockExpiresAt) {
            throw new AppError(
                'Código inválido ou expirado',
                400,
                'INVALID_LOGIN_CODE'
            );
        }

        if (loginSecurity.loginUnlockExpiresAt < new Date()) {
            throw new AppError(
                'Código expirado. Tente fazer login novamente para receber outro código.',
                400,
                'EXPIRED_LOGIN_CODE'
            );
        }

        if (!compareSync(code, loginSecurity.loginUnlockCode)) {
            await auditService.createLog({
                userId: user.id,
                action: 'LOGIN_CODE_FAILED',
                metadata: { email: user.email },
            });
            throw new AppError(
                'Código inválido',
                400,
                'INVALID_LOGIN_CODE'
            );
        }

        await this.userRepository.resetLoginSecurity(user.id);
        await auditService.createLog({
            userId: user.id,
            action: 'LOGIN_CODE_VERIFIED',
            metadata: { email: user.email },
        });

        return user;
    }

    private async sendLoginUnlockCode(userId:number, email:string)
    {
        const code = String(randomInt(100000, 1000000));
        const hashedCode = await hash(code, Number(process.env.saltRounds));
        const expiresAt = new Date(Date.now() + 1000 * 60 * 15);

        await this.userRepository.updateLoginSecurity(userId, {
            failedLoginAttempts:10,
            loginUnlockCode:hashedCode,
            loginUnlockExpiresAt:expiresAt,
            loginLockedAt:new Date(),
        });

        await this.emailService.sendLoginUnlockCode({
            to: email,
            code,
        });
    }

    async requestPasswordReset(email:string)
    {
        const user = await this.userRepository.login(email);

        if(!user){
            return;
        }

        const code = String(randomInt(100000, 1000000));
        const hashedCode = await hash(code, Number(process.env.saltRounds));
        const expiresAt = new Date(Date.now() + 1000 * 60 * 15);

        await this.userRepository.updateLoginSecurity(user.id, {
            loginUnlockCode:hashedCode,
            loginUnlockExpiresAt:expiresAt,
            loginLockedAt:null,
        });

        await this.emailService.sendPasswordResetCode({
            to:user.email,
            code,
        });

        await auditService.createLog({
            userId:user.id,
            action:'REQUEST_PASSWORD_RESET',
            metadata:{email:user.email},
        });
    }

    async resetPassword(email:string, code:string, newPassword:string)
    {
        const user = await this.userRepository.login(email);

        if(!user){
            throw new AppError(
                'Código inválido ou expirado',
                400,
                'INVALID_PASSWORD_RESET_CODE'
            );
        }

        const loginSecurity = await this.userRepository.getLoginSecurity(user.id);

        if (!loginSecurity.loginUnlockCode || !loginSecurity.loginUnlockExpiresAt) {
            throw new AppError(
                'Código inválido ou expirado',
                400,
                'INVALID_PASSWORD_RESET_CODE'
            );
        }

        if (loginSecurity.loginUnlockExpiresAt < new Date()) {
            throw new AppError(
                'Código expirado. Solicite uma nova recuperação de senha.',
                400,
                'EXPIRED_PASSWORD_RESET_CODE'
            );
        }

        if (!compareSync(code, loginSecurity.loginUnlockCode)) {
            await auditService.createLog({
                userId:user.id,
                action:'PASSWORD_RESET_CODE_FAILED',
                metadata:{email:user.email},
            });

            throw new AppError(
                'Código inválido',
                400,
                'INVALID_PASSWORD_RESET_CODE'
            );
        }

        const hashedPassword = await hash(newPassword, Number(process.env.saltRounds));
        await this.userRepository.updatePassword(user.id, hashedPassword);
        await this.userRepository.resetLoginSecurity(user.id);

        await auditService.createLog({
            userId:user.id,
            action:'RESET_PASSWORD',
            metadata:{email:user.email},
        });
    }
// _____________________________________________________________________________________________________________________________________


    //pega todos os usuários
    async getAll()
    {
        // if()
        const users =  await this.userRepository.getAll();
        const obj = [] as {
            id:number;
            nome:string;
            email:string;
            companyId:number|null;
            cpf:string|null;
            createdAt:Date;
            idade:number|null;
            role:string;
            status:string;
        }[];
        users.map((user:any)=>{
            const u = {id:user.id, nome:user.nome, email:user.email, companyId:user.companyId, cpf:user.cpf, createdAt:user.createdAt, idade:user.idade, role:user.role, status:user.status};
            obj.push(u);
        })
        return obj;
    }
// _____________________________________________________________________________________________________________________________________

    
    // acaba de registrar o usuário
    async vincularCompany(id:number, cnpj:string)
    {
        const company =  await this.companyRepository.getCompany(cnpj); 
        const user = this.userRepository.vincularCompany(company, id);
        await auditService.createLog({
            userId: id,
            action: 'LINK_COMPANY',
            metadata: { companyId: company },
        });
        return user;    
    }
// _____________________________________________________________________________________________________________________________________
    // remove o usuário da empresa após o ceo remove-lo
    async desvincularCompany(id:number, actorId:number = id)
    {
        const user = this.userRepository.desvincularCompany( id);
        await auditService.createLog({
            userId: actorId,
            action: 'UNLINK_COMPANY',
            metadata: { targetUserId: id },
        });
        return user;    
    }
// _____________________________________________________________________________________________________________________________________

    async createCookies (id:number)
    {

        const getUser = async(id:number)=>{
            return await this.userRepository.getUser(id)
        }
        const result = await getUser(id);
        const token = jwt.sign(
        {
            id:result!.id,
            companyId:result!.companyId,
            role:result!.role,
        },
        process.env.JWT_SECRET as string,
        {expiresIn:'1d'});

        const isProduction = process.env.NODE_ENV === 'production';
        return{name:AUTH_COOKIE_NAME,
            value:token,
            options:
            {
            httpOnly:true,
            secure: isProduction,
            sameSite: isProduction ? 'none' as const : 'lax' as const,
            maxAge:1000*60*60*24
            }
        }
    }

    resetCookies()
    {
        const isProduction = process.env.NODE_ENV === 'production';
        return{name:AUTH_COOKIE_NAME,
            options:
            {
            httpOnly:true,
            secure: isProduction,
            sameSite: isProduction ? 'none' as const : 'lax' as const,
            }
        }
    }

// _____________________________________________________________________________________________________________________________________

    decodeToken(token:unknown):Cookies{
        if(typeof token !== 'string') {
            throw new AppError('Autenticação necessária', 401, 'UNAUTHORIZED');
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET as string) as Cookies
        return decode;
    }   
// _____________________________________________________________________________________________________________________________________

    async getUserToLocalStorage(id:number){
        return await this.userRepository.getUser(id)
    }

// _____________________________________________________________________________________________________________________________________

    async activeUsersInCompany(companyId:number)
    {
        const users = await this.userRepository.activeUsersInCompany(companyId);
        const cleanUser:cleanUser[] = [];
        users.map((u:any)=>{
            const obj = { nome:u.nome, email:u.email, cpf:u.cpf, idade:u.idade, role:u.role,id:u.id};
            cleanUser.push(obj);
        })
        return cleanUser;
    }
// _____________________________________________________________________________________________________________________________________

    async offUsersInCompany(companyId:number)
    {
        const users = await this.userRepository.offUsersInCompany(companyId);
        const cleanUser:cleanUser[] = [];
        users.map((u:any)=>{
            const obj = { nome:u.nome, email:u.email, cpf:u.cpf, idade:u.idade, role:u.role, id:u.id};
            cleanUser.push(obj);
        });
        return cleanUser;
    }
// _____________________________________________________________________________________________________________________________________

    async changeStatus(
        status:'APROVADO'|'NEGADO',
        id:number,
        actor:AuthenticatedUserContext
    ){
        if(actor.companyId === null) {
            throw new AppError('Empresa não encontrada no token', 403, 'COMPANY_REQUIRED');
        }

        const targetUser = await this.userRepository.getAnyUserByIdAndCompany(id, actor.companyId);
        if(!targetUser) {
            throw new AppError('Usuário não encontrado na sua empresa', 404, 'USER_NOT_FOUND');
        }

        if(actor.role === 'ADMIN' && targetUser.role === 'CEO') {
            throw new AppError('Administradores não podem gerenciar o CEO', 403, 'ADMIN_CANNOT_MANAGE_CEO');
        }

        const user = await this.userRepository.changeStatusInCompany(status,id, actor.companyId);
        if(!user) {
            throw new AppError('Usuário não encontrado na sua empresa', 404, 'USER_NOT_FOUND');
        }
        await auditService.createLog({
            userId: actor.id,
            action: status === 'APROVADO' ? 'APPROVE_EMPLOYEE' : 'DENY_EMPLOYEE',
            metadata: { targetUserId: id, status },
        });
        return user;
    }
// _____________________________________________________________________________________________________________________________________

    async updateRole(role:'ADMIN'|'USER',id:number, actor:AuthenticatedUserContext)
    {
        if(actor.companyId === null) {
            throw new AppError('Empresa não encontrada no token', 403, 'COMPANY_REQUIRED');
        }

        const targetUser = await this.userRepository.getAnyUserByIdAndCompany(id, actor.companyId);
        if(!targetUser) {
            throw new AppError('Usuário não encontrado na sua empresa', 404, 'USER_NOT_FOUND');
        }

        if(actor.role === 'ADMIN' && targetUser.role === 'CEO') {
            throw new AppError('Administradores não podem gerenciar o CEO', 403, 'ADMIN_CANNOT_MANAGE_CEO');
        }

        if(targetUser.role === 'CEO') {
            throw new AppError('O CEO não pode ser rebaixado por esta ação', 403, 'CEO_ROLE_PROTECTED');
        }

        const updated = await this.userRepository.updateRoleInCompany(id, role, actor.companyId);
        if(!updated) {
            throw new AppError('Usuário não encontrado na sua empresa', 404, 'USER_NOT_FOUND');
        }
        await auditService.createLog({
            userId: actor.id,
            action: 'UPDATE_ROLE',
            metadata: { targetUserId: id, role },
        });
        return updated;
    }
// _____________________________________________________________________________________________________________________________________

    //provavelmente vou mudar isso
    async getCompanyUsers(companyId:number)
    {
        const users = await this.userRepository.getCompanyUsers(companyId);
        return users
    }
// _____________________________________________________________________________________________________________________________________

}





export class CompanyService{
    private companyRepository = new CompanyRepository();
    private userRep = new UserRepository();
    //valida os dados e chama a funçao da file repository para cadastrar a company
    async create(data:CreateCompanyDTO)
    {
        const cnpj = await this.companyRepository.isUnique('cnpj', data.cnpj);
        if(cnpj) throw new Error('Empresa já existe');
        const email = await this.companyRepository.isUnique('email', data.email);
        if(email) throw new Error('Empresa já existe');
        const telefone = await this.companyRepository.isUnique('telefone', data.telefone);
        if(telefone) throw new Error('Empresa já existe');
        const obj = {cnpj:data.cnpj, nome:data.nome, ownerId:data.ownerId, email:data.email, endereco:data.endereco, telefone:data.telefone};
        const result =  await this.companyRepository.create(obj);

        await this.userRep.updateCompIdRole(result.ownerId,result.id);
        await this.userRep.changeStatus('APROVADO', result.ownerId);
        await auditService.createLog({
            userId: result.ownerId,
            action: 'CREATE_COMPANY',
            metadata: { companyId: result.id, cnpj: result.cnpj },
        });
        return result;
    }


    async getAll()
    {
        return await this.companyRepository.getAll()
    }


    async getCompany(id:number)
    {
        return await this.companyRepository.getCompanyById(id);
    }

    async updateCompany(
        data:Partial<Omit<UpdateCompanyDTO, 'ownerId'>>,
        requester:AuthenticatedUserContext
    )
    {
        if(requester.companyId === null) {
            throw new AppError('Empresa não encontrada no token', 403, 'COMPANY_REQUIRED');
        }

        if(requester.role !== 'CEO' && requester.role !== 'ADMIN') {
            throw new AppError('Permissões insuficientes', 403, 'FORBIDDEN');
        }

        const dataWithCompanyId: Partial<Omit<UpdateCompanyDTO, 'ownerId'>> & {id:number} = {
            ...data,
            id: requester.companyId,
        };

        if(dataWithCompanyId.cnpj) {
            const cnpj = await this.companyRepository.isUniqueNot('cnpj', dataWithCompanyId.cnpj, dataWithCompanyId.id);
            if(cnpj) throw new Error('Outra empresa com esse cnpj já existe');
        }
        if(dataWithCompanyId.email) {
            const email = await this.companyRepository.isUniqueNot('email', dataWithCompanyId.email, dataWithCompanyId.id);
            if(email) throw new Error('Outra empresa com esse email já existe');
        }
        if(dataWithCompanyId.telefone) {
            const telefone = await this.companyRepository.isUniqueNot('telefone', dataWithCompanyId.telefone, dataWithCompanyId.id);
            if(telefone) throw new Error('Outra empresa com esse telefone já existe');
        }
        const company = await this.companyRepository.updateCompany(dataWithCompanyId);
        await auditService.createLog({
            userId: requester.id,
            action: 'UPDATE_COMPANY',
            metadata: { companyId: company.id },
        });
        return company;
    }
}





export class chatService{
    constructor(private readonly chatRep:ChatRepositorie = new ChatRepositorie()){}
    async createChat(nome:string, companyId:number, tipo:'DIRECT'|'GROUP')
    {
        try{
            const chat =await this.chatRep.createChat(nome, companyId, tipo);
            const msgs:{userId:number, content:string }[] = [];
            if(!chat.message)return;
            chat.message.map((msg:any   )=>{
                const obj = {userId:msg.userId, content:msg.content, data:msg.createdAt};
                msgs.push(obj);
            })
            return msgs
        }catch(e)
        {
            console.log(e)
            throw new AppError('Erro ao criar chat', 500, 'CREATE_CHAT_ERROR');
        }

    }

    async createMessage(userId:number, content:string, chatName:string, companyId?:number)
    {
        try{
            const chat = await this.chatRep.getChat(chatName);
            if(!chat) throw new Error('Não existe nenhum chat com esse nome');
            if(companyId !== undefined && chat.companyId !== companyId) {
                throw new AppError('Sem permissão para esse chat', 403, 'CHAT_FORBIDDEN');
            }
    
            const message = await this.chatRep.addMessage(userId, chat.id, content);
            await auditService.createLog({
                userId,
                action: 'CREATE_MESSAGE',
                metadata: { chatId: chat.id },
            });
            return message;
        }catch(e)
        {
            console.log(e);
            throw new AppError('Erro ao enviar mensagem', 500, 'CREATE_MESSAGE_ERROR');
        }
    }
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

interface TaskListItem {
    id: number;
    task: string;
    status: TaskStatusFilter;
    dateLimit: Date | null;
    createdAt: Date;
    autor: { nome: string };
    atarefado: { nome: string } | null;
    atarefadoId: number | null;
}

interface UpdateTaskStatusInput {
    companyId: number;
    requesterId: number;
    requesterRole: string;
    taskId: number;
    status: TaskStatusFilter;
}

export class TaskService{
    constructor(
        private readonly taskrepo:TaskRepository = new TaskRepository(),
        private readonly chatrepo:ChatRepositorie = new ChatRepositorie(),
        private readonly userRepository:UserRepository = new UserRepository()
    ){}

    async createTask(input: CreateTaskInput)
    {
        const {
            companyId,
            requesterId,
            requesterRole,
            assignedUserId,
            task,
            description,
            dueDate,
        } = input;

        if (requesterRole === 'USER' && assignedUserId !== requesterId) {
            throw new AppError(
                'Usuários comuns só podem criar tarefas para si mesmos',
                403,
                'USER_CAN_ONLY_ASSIGN_SELF'
            );
        }

        const assignedUser = await this.userRepository.getUserByIdAndCompany(
            assignedUserId,
            companyId
        );

        if (!assignedUser) {
            throw new AppError(
                'Funcionário não encontrado na sua empresa',
                404,
                'ASSIGNED_USER_NOT_FOUND'
            );
        }

        if (requesterRole === 'ADMIN' && assignedUser.role === 'CEO') {
            throw new AppError(
                'Administradores não podem criar tarefas para o CEO',
                403,
                'ADMIN_CANNOT_MANAGE_CEO'
            );
        }

        let chatId: number;
        let chatRoomId: string;

        if (assignedUserId === requesterId) {
            const selfRoomId = `self_${requesterId}`;
            const selfChat = await this.chatrepo.createChat(
                selfRoomId,
                companyId,
                'DIRECT'
            );
            chatId = selfChat.id;
            chatRoomId = selfRoomId;
        } else {
            const sortedIds = [requesterId, assignedUserId].sort((a, b) => a - b);
            const privateRoomId = `dm_${sortedIds[0]}_${sortedIds[1]}`;
            const chat = await this.chatrepo.createChat(
                privateRoomId,
                companyId,
                'DIRECT'
            );

            chatId = chat.id;
            chatRoomId = privateRoomId;
        }

        const taskText = description ? `${task}\n${description}` : task;

        const createdTask = await this.taskrepo.createTask(
            companyId,
            requesterId,
            assignedUserId,
            chatId,
            'A_FAZER',
            dueDate,
            taskText
        );

        const taskChatMessage = JSON.stringify({
            type: 'TASK_CREATED',
            taskId: createdTask.id,
            title: task,
            status: createdTask.status,
            dueDate: dueDate.toISOString(),
            assignedUserId,
            assignedUserName: assignedUser.nome,
        });

        const message = await this.chatrepo.addMessage(
            requesterId,
            chatId,
            taskChatMessage
        );

        taskEvents.emit('taskCreatedChatMessage', {
            roomId: chatRoomId,
            userId: requesterId,
            content: taskChatMessage,
            createdAt: message.createdAt,
        });

        await auditService.createLog({
            userId: requesterId,
            action: 'CREATE_TASK',
            metadata: {
                taskId: createdTask.id,
                companyId,
                assignedUserId,
                dueDate: dueDate.toISOString(),
            },
        });

        return createdTask;
    }

    async getTasks(
        companyId: number,
        requesterId: number,
        requesterRole: string,
        status?: TaskStatusFilter,
        assignedUserId?: number,
    ){
        const targetUserId = assignedUserId ?? requesterId;

        if (requesterRole === 'USER' && targetUserId !== requesterId) {
            throw new AppError(
                'Usuários comuns só podem visualizar as próprias tarefas',
                403,
                'USER_CAN_ONLY_VIEW_SELF_TASKS'
            );
        }

        const targetUser = await this.userRepository.getUserByIdAndCompany(
            targetUserId,
            companyId
        );

        if (!targetUser) {
            throw new AppError(
                'Funcionário não encontrado na sua empresa',
                404,
                'ASSIGNED_USER_NOT_FOUND'
            );
        }

        if (requesterRole === 'ADMIN' && targetUser.role === 'CEO') {
            throw new AppError(
                'Administradores não podem visualizar tarefas do CEO',
                403,
                'ADMIN_CANNOT_MANAGE_CEO'
            );
        }

        const tasks = await this.taskrepo.getTasks(
            companyId,
            targetUserId,
            status
        );

        return (tasks as TaskListItem[]).map((taskItem) => ({
            id: taskItem.id,
            task: taskItem.task,
            status: taskItem.status,
            dateLimit: taskItem.dateLimit,
            createdAt: taskItem.createdAt,
            autor: taskItem.autor.nome,
            atarefado: taskItem.atarefado?.nome ?? null,
            atarefadoId: taskItem.atarefadoId,
        }));
    }

    async updateTaskStatus(input: UpdateTaskStatusInput)
    {
        const task = await this.taskrepo.getTaskByIdAndCompany(
            input.taskId,
            input.companyId
        );

        if (!task) {
            throw new AppError(
                'Tarefa não encontrada na sua empresa',
                404,
                'TASK_NOT_FOUND'
            );
        }

        if (input.requesterRole === 'USER' && task.atarefadoId !== input.requesterId) {
            throw new AppError(
                'Usuários comuns só podem alterar tarefas designadas para eles',
                403,
                'USER_CAN_ONLY_UPDATE_ASSIGNED_TASKS'
            );
        }

        if (
            input.requesterRole === 'ADMIN' &&
            (task.atarefado?.role === 'CEO' || task.autor.role === 'CEO')
        ) {
            throw new AppError(
                'Administradores não podem alterar tarefas do CEO',
                403,
                'ADMIN_CANNOT_MANAGE_CEO'
            );
        }

        const updatedTask = await this.taskrepo.updateTaskStatus(
            input.taskId,
            input.status
        );

        await auditService.createLog({
            userId: input.requesterId,
            action: 'UPDATE_TASK',
            metadata: {
                taskId: updatedTask.id,
                companyId: input.companyId,
                status: input.status,
            },
        });

        return {
            id: updatedTask.id,
            task: updatedTask.task,
            status: updatedTask.status,
            dateLimit: updatedTask.dateLimit,
            createdAt: updatedTask.createdAt,
            autor: updatedTask.autor.nome,
            atarefado: updatedTask.atarefado?.nome ?? null,
            atarefadoId: updatedTask.atarefadoId,
        };
    }
}  