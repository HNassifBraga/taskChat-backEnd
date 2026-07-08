// Routes -> camada de interface com o mundo externo.
// Define os endpoints da api. A ideia é mapear a url e o metodo http para o controller correspondente
import { Router } from "express";
import { UserController, CompanyControler, ChatController, TaskController } from "./controllers.js";
import { authMiddleware } from './middlewares/authMiddleware.js';
import { permissionMiddleware } from './middlewares/permissionMiddleware.js';
const router = Router();
const userController = new UserController();
const companyControler = new CompanyControler();
const chatcontroller = new ChatController();
const taskController = new TaskController();
router.post('/registerCompany', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN']), (req, res) => {
    companyControler.handleCadastro(req, res);
});
router.post('/registerUser', (req, res) => {
    userController.handleCadastro(req, res);
});
router.get('/getAllUsers', authMiddleware, permissionMiddleware(['SUPERUSER']), (req, res) => {
    userController.handleGetAll(req, res);
});
router.get('/logOut', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN', 'SUPERUSER']), (req, res) => {
    userController.handleLogOut(req, res);
});
router.post('/login', (req, res) => {
    userController.handleLogIn(req, res);
});
router.post('/verifyLoginCode', (req, res) => {
    userController.verifyLoginCode(req, res);
});
router.post('/requestPasswordReset', (req, res) => {
    userController.requestPasswordReset(req, res);
});
router.post('/resetPassword', (req, res) => {
    userController.resetPassword(req, res);
});
router.get('/validate', (req, res) => {
    userController.validateToken(req, res);
});
router.get('/validateSuperuser', (req, res) => {
    userController.validateSuperUser(req, res);
});
router.post('/vincularCompany', authMiddleware, permissionMiddleware(['USER']), (req, res) => {
    userController.vincularCompany(req, res);
});
router.get('/returnCookies', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN', 'SUPERUSER']), (req, res) => {
    userController.returnCookies(req, res);
});
router.get('/getLocalStorage', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN', 'SUPERUSER']), (req, res) => {
    userController.getUserDataToLocalStorage(req, res);
});
router.get('/getAllCompany', authMiddleware, permissionMiddleware(['SUPERUSER']), (req, res) => {
    companyControler.getAllCompany(req, res);
});
router.get('/getActiveUsersCompany', authMiddleware, permissionMiddleware(['CEO', 'ADMIN']), (req, res) => {
    userController.activeUsersInCompany(req, res);
});
router.get('/getOffUsersCompany', authMiddleware, permissionMiddleware(['CEO', 'ADMIN']), (req, res) => {
    userController.offUsersInCompany(req, res);
});
router.post('/changeStatus', authMiddleware, permissionMiddleware(['CEO', 'ADMIN']), (req, res) => {
    userController.changeStatus(req, res);
});
router.post('/updateRole', authMiddleware, permissionMiddleware(['CEO', 'ADMIN']), (req, res) => {
    userController.updateRole(req, res);
});
router.get('/companyUsers', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN']), (req, res) => {
    userController.getCompanyUsers(req, res);
});
router.post('/createTask', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN']), (req, res) => {
    taskController.createTask(req, res);
});
router.post('/getTasks', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN']), (req, res) => {
    taskController.getTask(req, res);
});
router.put('/updateTaskStatus', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN']), (req, res) => {
    taskController.updateTaskStatus(req, res);
});
router.get('/getCompany', authMiddleware, permissionMiddleware(['USER', 'CEO', 'ADMIN']), (req, res) => {
    companyControler.getCompany(req, res);
});
router.put('/updateCompany', authMiddleware, permissionMiddleware(['CEO', 'ADMIN']), (req, res) => {
    companyControler.updateCompany(req, res);
});
export { router };
//# sourceMappingURL=routes.js.map