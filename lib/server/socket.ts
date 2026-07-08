import { AUTH_COOKIE_NAME, UserService } from "../services.js";
import { Server as HttpServer} from "http";
import { Server, Socket } from 'socket.io';
import cookie from 'cookie';
import { chatService } from "../services.js";
import { taskEvents } from './taskEvents.js';
interface AuthenticatedSocket extends Socket {
  userId?: number;
  companyId?: number | null;
}



export function setupSocket(httpServer:HttpServer)
{
    const chatservice = new chatService();
    const userService = new UserService();
    const addMessage = async(userId:number, content:string, chatNome:string, companyId:number)=>{
        const message = await chatservice.createMessage(userId, content, chatNome, companyId);
        return message;
    }

    const createChat =async (privateRoomId:string, companyId:number) =>{
        const chat = await chatservice.createChat(privateRoomId, companyId, 'DIRECT');
        return chat
    }

    const io = new Server(httpServer, {
        cors:{
            origin:process.env.FRONTEND_URL ?? "http://localhost:5173",
            credentials:true
        }
    });

   const onlineUsers = new Map<number, string>();

   taskEvents.on('taskCreatedChatMessage', (message:any) => {
        io.to(message.roomId).emit('receive-private-message', {
            content: message.content,
            userId: message.userId,
            roomId: message.roomId,
            createdAt: message.createdAt
        });
   });
    
   //pegar o userId a partir dos cookies
    io.use((socket: AuthenticatedSocket, next: (err?: Error) => void)=>{
        try{
            const cookieHeader = socket.handshake.headers.cookie;

            if(!cookieHeader){
                return next(new Error('Autenticação necessária'));
            }

            const cookies = cookie.parse(cookieHeader);
            const token = cookies[AUTH_COOKIE_NAME];
            if(!token){
                return next(new Error('Token não enviado'));
            }

            const decode = userService.decodeToken(token);
            socket.userId = decode.id;
            socket.companyId = decode.companyId;
            return next();
        }catch(error){
            console.error('Erro ao autenticar socket', error);
            return next(new Error('Token inválido ou expirado'));
        }

    });
    // io.on para ouvir eventos globais do servidor, sendo mais comum a conexão de novos usuários
    io.on('connection', (socket:AuthenticatedSocket)=>{
        const userId = Number(socket.userId!);//id de quem esta enviando
        const socketCompanyId = socket.companyId;
        if(socketCompanyId === null || socketCompanyId === undefined){
            socket.disconnect(true);
            return;
        }
        onlineUsers.set(userId, socket.id);//coloca no objeto onlineUsers o {idDoUser:id da sala}
        console.log('user ', userId, 'entrou');//log

        //ouvir um evento especifico, entrar no chat, enviado pelo cliente
        socket.on('join-private-chat', async (data:{targetUserId:number, companyId?:number, tipo:'DIRECT'|'GROUP'})=>{
            const {targetUserId } = data;
            
            const sortedIds = [userId, targetUserId].sort((a, b) => a - b);//[menorId,maiorId]
            const privateRoomId = `dm_${sortedIds[0]}_${sortedIds[1]}`;//da um nome ao chatRoom
            try{
                const targetUser = await userService.getCompanyUsers(socketCompanyId);
                if(!targetUser.some((user:any) => user.id === targetUserId)){
                    return socket.emit('chat-error', {message:'Sem permissão para esse chat'});
                }
                const chatMessages = await createChat(privateRoomId, socketCompanyId)
                console.log(chatMessages)
                socket.join(privateRoomId);//UserId join the chatRoom 
                socket.emit('private-chat-ready',{roomId:privateRoomId, chatMessages:chatMessages});//envia para o usuario que disparou o evento, userId, {roomId:privateRoomId}
            }catch(e)
            {
                console.log(e)
            }
        });

        //ouvir se usuário enviou uma mensagem
        socket.on('send-private-message',async (data:{chatNome:string, content:string})=>{
            try{
                const {chatNome, content} = data;
                console.log(chatNome)
                console.log(data)
                if(!chatNome.includes(`_${userId}`)){
                    return socket.emit('chat-error', {message:'Sem permissão para esse chat'});
                }
                await addMessage(userId, content, chatNome, socketCompanyId)
                
                //envia para todo mundo que esta na sala menos quem esta enviando a mensagem
                socket.to(chatNome).emit('receive-private-message',{
                    content,
                    userId:userId,
                    roomId:chatNome,
                    createdAt:new Date()
                });
                console.log('mensge de ',userId, 'enviada na sala', chatNome);
            }catch(error){
                console.error('Erro ao enviar mensagem privada', error);
                socket.emit('chat-error', {message:'Erro ao enviar mensagem'});
            }
        })
        //ouvi eventos de desconexão e deleta o usuário de userOnline
        socket.on('disconnect', ()=>{
            onlineUsers.delete(userId);
            console.log(`usuario ${userId} desconectou`)
        })
    })


  return io;
}