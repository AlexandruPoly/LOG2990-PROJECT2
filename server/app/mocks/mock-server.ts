import { Server } from 'socket.io';

export const mockServer = {
    to: jest.fn().mockReturnThis(),
    emit: jest.fn(),
} as unknown as Server;
