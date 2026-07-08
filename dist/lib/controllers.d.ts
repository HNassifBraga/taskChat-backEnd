import { type Request, type Response } from 'express';
import { UserService, CompanyService, TaskService, chatService } from './services.js';
export declare class UserController {
    private readonly userService;
    private readonly chatservice;
    constructor(userService?: UserService, chatservice?: chatService);
    handleCadastro(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    vincularCompany(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    updateRole(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    handleLogIn(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    verifyLoginCode(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    requestPasswordReset(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    resetPassword(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    handleLogOut(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    handleGetAll(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    validateToken(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    validateSuperUser(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    returnCookies(req: Request, res: Response): Response<any, Record<string, any>>;
    getUserDataToLocalStorage(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    activeUsersInCompany(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    offUsersInCompany(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    changeStatus(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getCompanyUsers(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
export declare class CompanyControler {
    private readonly userService;
    private readonly companyService;
    constructor(userService?: UserService, companyService?: CompanyService);
    handleCadastro(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getAllCompany(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getCompany(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    updateCompany(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
export declare class ChatController {
    private readonly chatservice;
    private readonly userservice;
    constructor(chatservice?: chatService, userservice?: UserService);
    createChat(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
export declare class TaskController {
    private readonly taskservice;
    constructor(taskservice?: TaskService);
    createTask(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getTask(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    updateTaskStatus(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
//# sourceMappingURL=controllers.d.ts.map