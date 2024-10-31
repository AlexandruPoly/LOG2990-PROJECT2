import { Socket } from 'socket.io';

export const mockSocket: Partial<Socket> = {
    id: 'mock-socket-id',
    join: jest.fn(),
    emit: jest.fn(),
    leave: jest.fn(),
};
