// Controllers -> Resolve o gerenciamento de requisições
// válida os dados de entrada, chama o service responsável pela lógica
// formata e envia a resposta http apropriada
// ). Se o campo nome não for enviado, o Controller nem deixa a requisição passar para o Service; ele já retorna um erro 400 Bad Request imediatamente.
import {} from 'express';
import { AUTH_COOKIE_NAME, UserService, CompanyService, TaskService, chatService } from './services.js';
import { tratamentoErroZod } from './zod/zodError.js';
import { createCompanyScheme, vincularCompany, updateCompanyScheme } from './zod/zodCompany.js';
import { createUserScheme, loginScheme, requestPasswordResetScheme, resetPasswordScheme, verifyLoginCodeScheme } from './zod/zodUser.js';
import { createTaskSchema, getTasksSchema, updateTaskStatusSchema } from './zod/zodTask.js';
import { AppError } from './errors/AppError.js';
const isZodError = (error) => {
    return Boolean(error &&
        typeof error === 'object' &&
        'issues' in error &&
        Array.isArray(error.issues));
};
export class UserController {
    userService;
    chatservice;
    constructor(userService = new UserService(), chatservice = new chatService()) {
        this.userService = userService;
        this.chatservice = chatservice;
    }
    //realizar o cadastro do usuário/ tem input
    async handleCadastro(req, res) {
        try {
            const data = createUserScheme.parse(req.body);
            if (!(data.idade) || isNaN(Number(data.idade)))
                throw new Error('Digite a sua idade');
            const result = await this.userService.create(data);
            // creates and sends cookies
            const cookies = await this.userService.createCookies(result.id);
            res.cookie(cookies.name, cookies.value, cookies.options);
            // return results msg
            const obj = { id: result.id };
            return res.status(201).json(obj);
        }
        catch (error) {
            if (isZodError(error))
                return tratamentoErroZod(error, res);
            console.log(error);
            return res.status(400).json({ message: 'Erro ao cadastrar usuário' });
        }
    }
    // _____________________________________________________________________________________________________________________________________
    async vincularCompany(req, res) {
        const token = req.cookies[AUTH_COOKIE_NAME];
        const decode = this.userService.decodeToken(token);
        const id = decode.id;
        try {
            const data = vincularCompany.parse(req.body);
            console.log(data);
            if (!data.cnpj)
                throw new Error('Digite o CNPJ');
            const user = await this.userService.vincularCompany(id, data.cnpj);
            const deleteCookies = this.userService.resetCookies();
            res.clearCookie(deleteCookies.name, deleteCookies.options);
            const createCookies = await this.userService.createCookies(id);
            res.cookie(createCookies.name, createCookies.value, createCookies.options);
            res.status(200).json({ message: 'sign up completo' });
        }
        catch (e) {
            if (isZodError(e))
                return tratamentoErroZod(e, res);
            console.log(e);
            return res.status(400).json({ message: 'Erro ao vincular empresa' });
        }
    }
    // _____________________________________________________________________________________________________________________________________
    async updateRole(req, res) {
        const { role, id } = req.body;
        try {
            if (!req.user) {
                return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
            }
            await this.userService.updateRole(role, Number(id), req.user);
            return res.status(200).json({ success: true, message: 'updated role' });
        }
        catch (e) {
            if (e instanceof AppError)
                return res.status(e.statusCode).json({ success: false, error: { message: e.message, code: e.code } });
            console.log(e);
            return res.status(400).json({ success: false, error: { message: 'Erro ao atualizar permissão do usuário', code: 'UPDATE_ROLE_ERROR' } });
        }
    }
    // _____________________________________________________________________________________________________________________________________
    async handleLogIn(req, res) {
        try {
            const data = loginScheme.parse(req.body);
            const result = await this.userService.login(data.email, data.pass);
            if ('requiresCode' in result && result.requiresCode === true) {
                return res.status(423).json({
                    success: false,
                    requiresCode: true,
                    email: result.email,
                    error: {
                        message: 'Muitas tentativas incorretas. Enviamos um código para o email informado.',
                        code: 'LOGIN_CODE_REQUIRED'
                    }
                });
            }
            if ('test' in result && result.test === true) {
                const cookies = await this.userService.createCookies(result.obj.id);
                res.cookie(cookies.name, cookies.value, cookies.options);
                return res.status(200).json(result.obj?.id);
            }
            else {
                return res.status(400).json({
                    success: false,
                    message: 'Senha incorreta',
                    error: {
                        message: 'Senha incorreta',
                        code: 'INVALID_PASSWORD'
                    }
                });
            }
        }
        catch (e) {
            if (isZodError(e))
                return tratamentoErroZod(e, res);
            console.log(e);
            return res.status(400).json({ message: 'Erro ao fazer login' });
        }
    }
    async verifyLoginCode(req, res) {
        try {
            const data = verifyLoginCodeScheme.parse(req.body);
            const user = await this.userService.verifyLoginCode(data.email, data.code);
            const cookies = await this.userService.createCookies(user.id);
            res.cookie(cookies.name, cookies.value, cookies.options);
            return res.status(200).json({
                success: true,
                data: { id: user.id }
            });
        }
        catch (e) {
            if (isZodError(e))
                return tratamentoErroZod(e, res);
            if (e instanceof AppError)
                return res.status(e.statusCode).json({ message: e.message });
            console.log(e);
            return res.status(400).json({ message: 'Erro ao validar código' });
        }
    }
    async requestPasswordReset(req, res) {
        try {
            const data = requestPasswordResetScheme.parse(req.body);
            await this.userService.requestPasswordReset(data.email);
            return res.status(200).json({
                success: true,
                message: 'Se esse email estiver cadastrado, enviaremos um código de recuperação.',
            });
        }
        catch (e) {
            if (isZodError(e))
                return tratamentoErroZod(e, res);
            console.log(e);
            return res.status(400).json({ message: 'Erro ao solicitar recuperação de senha' });
        }
    }
    async resetPassword(req, res) {
        try {
            const data = resetPasswordScheme.parse(req.body);
            await this.userService.resetPassword(data.email, data.code, data.newPassword);
            return res.status(200).json({
                success: true,
                message: 'Senha alterada com sucesso.',
            });
        }
        catch (e) {
            if (isZodError(e))
                return tratamentoErroZod(e, res);
            if (e instanceof AppError)
                return res.status(e.statusCode).json({ message: e.message });
            console.log(e);
            return res.status(400).json({ message: 'Erro ao redefinir senha' });
        }
    }
    //LOGOUT
    async handleLogOut(req, res) {
        const token = req.cookies[AUTH_COOKIE_NAME];
        if (token) {
            try {
                const decoded = this.userService.decodeToken(token);
                await this.userService.logAction(decoded.id, 'LOGOUT', { userId: decoded.id });
            }
            catch (e) {
                console.log(e);
            }
        }
        const cookies = this.userService.resetCookies();
        res.clearCookie(cookies.name, cookies.options);
        return res.status(200).json({ message: 'log out ok' });
    }
    async handleGetAll(req, res) {
        try {
            const result = await this.userService.getAll();
            return res.status(200).json(result);
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ message: 'Erro ao buscar usuários' });
        }
    }
    async validateToken(req, res) {
        const token = req.cookies[AUTH_COOKIE_NAME];
        try {
            const decode = this.userService.decodeToken(token);
            console.log(decode);
            return res.status(200).json({
                loggedIn: true,
                user: decode
            });
        }
        catch (e) {
            console.log(e);
            return res.status(401).json({ loggedIn: false, message: "Token inválido" });
        }
    }
    async validateSuperUser(req, res) {
        const token = req.cookies[AUTH_COOKIE_NAME];
        if (!token)
            return res.status(401).json({ logedIn: false, message: 'não autorizado' });
        try {
            const decode = this.userService.decodeToken(token);
            if (decode.role !== 'SUPERUSER') {
                return res.status(401).json({ logedIn: false, message: 'não autorizado' });
            }
            else {
                return res.status(200).json({
                    superUser: true,
                    message: 'autorizado'
                });
            }
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ message: 'Erro ao validar usuário super administrador' });
        }
    }
    returnCookies(req, res) {
        const token = req.cookies[AUTH_COOKIE_NAME];
        try {
            const decode = this.userService.decodeToken(token);
            return res.status(200).json(decode);
        }
        catch (e) {
            console.log(e);
            return res.status(401).json({ message: "Token inválido" });
        }
    }
    async getUserDataToLocalStorage(req, res) {
        const token = req?.cookies[AUTH_COOKIE_NAME];
        try {
            const decode = this.userService.decodeToken(token);
            const response = await this.userService.getUserToLocalStorage(decode.id);
            if (!response)
                throw new Error('nao teve resposta');
            const objLocalStorage = { nome: response.nome, idade: response.idade };
            return res.status(200).json({ objLocalStorage });
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ message: 'Erro ao buscar dados do usuário' });
        }
    }
    async activeUsersInCompany(req, res) {
        try {
            if (!req.user || req.user.companyId === null) {
                return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
            }
            const companyUsers = await this.userService.activeUsersInCompany(req.user.companyId);
            return res.status(200).json({ success: true, data: companyUsers });
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ success: false, error: { message: 'Erro ao buscar funcionários ativos', code: 'FETCH_ACTIVE_USERS_ERROR' } });
        }
    }
    async offUsersInCompany(req, res) {
        try {
            if (!req.user || req.user.companyId === null) {
                return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
            }
            const companyUsers = await this.userService.offUsersInCompany(req.user.companyId);
            return res.status(200).json({ success: true, data: companyUsers });
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ success: false, error: { message: 'Erro ao buscar solicitações pendentes', code: 'FETCH_PENDING_USERS_ERROR' } });
        }
    }
    async changeStatus(req, res) {
        try {
            const { status, id } = req.body;
            if (!req.user) {
                return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
            }
            if (status == 'NEGADO') {
                await this.userService.changeStatus(status, Number(id), req.user);
            }
            else {
                if (req.user.companyId === null)
                    throw new AppError('Empresa não encontrada no token', 403, 'COMPANY_REQUIRED');
                const active = await this.userService.activeUsersInCompany(req.user.companyId);
                await Promise.all(active.map(async (u) => {
                    if (u.id != Number(id)) {
                        const sortedIds = [Number(id), u.id].sort((a, b) => a - b);
                        const chat = `dm_${sortedIds[0]}_${sortedIds[1]}`;
                        await this.chatservice.createChat(chat, req.user.companyId, 'DIRECT');
                    }
                }));
                await this.userService.changeStatus(status, Number(id), req.user);
            }
            return res.status(200).json({ success: true, message: 'updated' });
        }
        catch (e) {
            if (e instanceof AppError)
                return res.status(e.statusCode).json({ success: false, error: { message: e.message, code: e.code } });
            console.log(e);
            return res.status(400).json({ success: false, error: { message: 'Erro ao atualizar status do funcionário', code: 'UPDATE_STATUS_ERROR' } });
        }
    }
    async getCompanyUsers(req, res) {
        try {
            if (!req.user || req.user.companyId === null) {
                return res.status(401).json({
                    success: false,
                    error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' },
                });
            }
            const users = await this.userService.getCompanyUsers(req.user.companyId);
            return res.status(200).json({
                success: true,
                data: users,
            });
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({
                success: false,
                error: { message: 'Erro ao buscar funcionários da empresa', code: 'FETCH_USERS_ERROR' },
            });
        }
    }
}
export class CompanyControler {
    userService;
    companyService;
    constructor(userService = new UserService(), companyService = new CompanyService()) {
        this.userService = userService;
        this.companyService = companyService;
    }
    //realizar o cadastro da empresa
    // tem input
    async handleCadastro(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
            }
            const deleteCookies = this.userService.resetCookies();
            let data = createCompanyScheme.parse(req.body);
            data.ownerId = req.user.id;
            const result = await this.companyService.create(data);
            res.clearCookie(deleteCookies.name, deleteCookies.options);
            const createCookies = await this.userService.createCookies(req.user.id);
            res.cookie(createCookies.name, createCookies.value, createCookies.options);
            return res.status(201).json(result);
        }
        catch (e) {
            if (isZodError(e))
                return tratamentoErroZod(e, res);
            console.log(e);
            return res.status(400).json({ message: 'Erro ao cadastrar empresa' });
        }
    }
    async getAllCompany(req, res) {
        try {
            const result = await this.companyService.getAll();
            return res.status(200).json(result);
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ message: 'Erro ao buscar empresas' });
        }
    }
    async getCompany(req, res) {
        try {
            if (!req.user || req.user.companyId === null) {
                return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
            }
            const company = await this.companyService.getCompany(req.user.companyId);
            return res.status(200).json(company);
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ message: 'Erro ao buscar dados da empresa' });
        }
    }
    async updateCompany(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
            }
            const data = updateCompanyScheme.parse(req.body.data);
            const company = await this.companyService.updateCompany(data, req.user);
            return res.status(200).json(company);
        }
        catch (e) {
            if (isZodError(e))
                return tratamentoErroZod(e, res);
            if (e instanceof AppError)
                return res.status(e.statusCode).json({ success: false, error: { message: e.message, code: e.code } });
            console.log(e);
            return res.status(400).json({ message: 'Erro ao atualizar empresa' });
        }
    }
}
export class ChatController {
    chatservice;
    userservice;
    constructor(chatservice = new chatService(), userservice = new UserService()) {
        this.chatservice = chatservice;
        this.userservice = userservice;
    }
    async createChat(req, res) {
        if (!req.user || req.user.companyId === null) {
            return res.status(401).json({ success: false, error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' } });
        }
        const companyId = req.user.companyId;
        const { nome, tipo } = req.body;
        try {
            const chat = await this.chatservice.createChat(nome, companyId, tipo);
            return res.status(200).json(chat);
        }
        catch (e) {
            console.log(e);
            return res.status(400).json({ message: 'Erro ao criar chat' });
        }
    }
}
export class TaskController {
    taskservice;
    constructor(taskservice = new TaskService()) {
        this.taskservice = taskservice;
    }
    async createTask(req, res) {
        try {
            if (!req.user || req.user.companyId === null) {
                return res.status(401).json({
                    success: false,
                    error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' },
                });
            }
            const data = createTaskSchema.parse(req.body);
            const createdTask = await this.taskservice.createTask({
                companyId: req.user.companyId,
                requesterId: req.user.id,
                requesterRole: req.user.role,
                assignedUserId: data.assignedUserId,
                task: data.task,
                description: data.description,
                dueDate: data.dueDate,
            });
            return res.status(201).json({
                success: true,
                data: createdTask,
            });
        }
        catch (error) {
            if (isZodError(error))
                return tratamentoErroZod(error, res);
            if (error instanceof AppError)
                return res.status(error.statusCode).json({ success: false, error: { message: error.message, code: error.code } });
            console.log(error);
            return res.status(500).json({ success: false, error: { message: 'Erro ao criar tarefa', code: 'INTERNAL_SERVER_ERROR' } });
        }
    }
    async getTask(req, res) {
        try {
            if (!req.user || req.user.companyId === null) {
                return res.status(401).json({
                    success: false,
                    error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' },
                });
            }
            const data = getTasksSchema.parse(req.body);
            const tasks = await this.taskservice.getTasks(req.user.companyId, req.user.id, req.user.role, data.status, data.assignedUserId);
            return res.status(200).json({
                success: true,
                data: tasks,
            });
        }
        catch (error) {
            if (isZodError(error))
                return tratamentoErroZod(error, res);
            if (error instanceof AppError)
                return res.status(error.statusCode).json({ success: false, error: { message: error.message, code: error.code } });
            console.log(error);
            return res.status(500).json({ success: false, error: { message: 'Erro ao buscar tarefas', code: 'INTERNAL_SERVER_ERROR' } });
        }
    }
    async updateTaskStatus(req, res) {
        try {
            if (!req.user || req.user.companyId === null) {
                return res.status(401).json({
                    success: false,
                    error: { message: 'Autenticação necessária', code: 'UNAUTHORIZED' },
                });
            }
            const data = updateTaskStatusSchema.parse(req.body);
            const task = await this.taskservice.updateTaskStatus({
                companyId: req.user.companyId,
                requesterId: req.user.id,
                requesterRole: req.user.role,
                taskId: data.taskId,
                status: data.status,
            });
            return res.status(200).json({
                success: true,
                data: task,
            });
        }
        catch (error) {
            if (isZodError(error))
                return tratamentoErroZod(error, res);
            if (error instanceof AppError)
                return res.status(error.statusCode).json({ success: false, error: { message: error.message, code: error.code } });
            console.log(error);
            return res.status(500).json({ success: false, error: { message: 'Erro ao atualizar status da tarefa', code: 'INTERNAL_SERVER_ERROR' } });
        }
    }
}
//# sourceMappingURL=controllers.js.map