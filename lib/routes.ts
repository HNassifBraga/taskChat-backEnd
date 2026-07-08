// Routes -> camada de interface com o mundo externo.
// Define os endpoints da api. A ideia é mapear a url e o metodo http para o controller correspondente

import { Router } from "express";
import { UserController, CompanyControler, ChatController, TaskController } from "./controllers.js";

import type { Request, Response } from 'express';
import { authMiddleware } from './middlewares/authMiddleware.js';
import { permissionMiddleware } from './middlewares/permissionMiddleware.js';


const router = Router();
const userController = new UserController();
const companyControler = new CompanyControler();
const chatcontroller = new ChatController();
const taskController = new TaskController();
router.post('/registerCompany',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    
    companyControler.handleCadastro(req,res);
})

router.post('/registerUser',(req:Request,res:Response)=>{
    userController.handleCadastro(req,res);
})


router.get('/getAllUsers',
    authMiddleware,
    permissionMiddleware(['SUPERUSER']),
    (req:Request,res:Response)=>{
    userController.handleGetAll(req,res);
})


router.get('/logOut',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN', 'SUPERUSER']),
    (req:Request,res:Response)=>{
    userController.handleLogOut(req,res)  
})

router.post('/login',(req:Request,res:Response)=>{
    userController.handleLogIn(req,res);
})

router.post('/verifyLoginCode',(req:Request,res:Response)=>{
    userController.verifyLoginCode(req,res);
})

router.post('/requestPasswordReset',(req:Request,res:Response)=>{
    userController.requestPasswordReset(req,res);
})

router.post('/resetPassword',(req:Request,res:Response)=>{
    userController.resetPassword(req,res);
})


router.get('/validate',(req:Request,res:Response)=>{
    userController.validateToken(req,res);
})

router.get('/validateSuperuser',(req:Request,res:Response)=>{
    userController.validateSuperUser(req,res);
})

router.post('/vincularCompany',
    authMiddleware,
    permissionMiddleware(['USER']),
    (req:Request,res:Response)=>{
    userController.vincularCompany(req,res);
});

router.get('/returnCookies',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN', 'SUPERUSER']),
    (req:Request,res:Response)=>{
    userController.returnCookies(req,res);
})
 
router.get('/getLocalStorage',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN', 'SUPERUSER']),
    (req:Request,res:Response)=>{
    userController.getUserDataToLocalStorage(req,res);
})

router.get('/getAllCompany',
    authMiddleware,
    permissionMiddleware(['SUPERUSER']),
    (req:Request,res:Response)=>{
    companyControler.getAllCompany(req,res);
})

router.get('/getActiveUsersCompany',
    authMiddleware,
    permissionMiddleware(['CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    userController.activeUsersInCompany(req,res);
});
router.get('/getOffUsersCompany',
    authMiddleware,
    permissionMiddleware(['CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    userController.offUsersInCompany(req,res);
})

router.post('/changeStatus',
    authMiddleware,
    permissionMiddleware(['CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    userController.changeStatus(req,res);
})
router.post('/updateRole',
    authMiddleware,
    permissionMiddleware(['CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    userController.updateRole(req,res);
})
router.get('/companyUsers',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    userController.getCompanyUsers(req,res);
})

router.post('/createTask',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN']),
    (req:Request, res:Response)=>{
    taskController.createTask(req,res);
})

router.post('/getTasks',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    taskController.getTask(req,res);
})

router.put('/updateTaskStatus',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    taskController.updateTaskStatus(req,res);
})

router.get('/getCompany',
    authMiddleware,
    permissionMiddleware(['USER', 'CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    companyControler.getCompany(req,res);
})

router.put('/updateCompany',
    authMiddleware,
    permissionMiddleware(['CEO', 'ADMIN']),
    (req:Request,res:Response)=>{
    companyControler.updateCompany(req,res);
})

export {router};