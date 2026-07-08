import { EventEmitter } from 'events';

interface TaskCreatedChatMessage {
  roomId: string;
  userId: number;
  content: string;
  createdAt: Date;
}

export const taskEvents = new EventEmitter<{
  taskCreatedChatMessage: [TaskCreatedChatMessage];
}>();
