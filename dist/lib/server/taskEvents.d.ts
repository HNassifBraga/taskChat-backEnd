import { EventEmitter } from 'events';
interface TaskCreatedChatMessage {
    roomId: string;
    userId: number;
    content: string;
    createdAt: Date;
}
export declare const taskEvents: EventEmitter<{
    taskCreatedChatMessage: [TaskCreatedChatMessage];
}>;
export {};
//# sourceMappingURL=taskEvents.d.ts.map