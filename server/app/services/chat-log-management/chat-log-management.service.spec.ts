import { Test, TestingModule } from '@nestjs/testing';
import { ChatLogManagementService } from './chat-log-management.service';

import { mockServer } from '@app/mocks/mock-server';
import { TimeService } from '@app/services/time/time.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Socket } from 'socket.io';

describe('ChatLogManagementService', () => {
    let service: ChatLogManagementService;
    let timeService: TimeService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ChatLogManagementService,
                {
                    provide: TimeService,
                    useValue: {
                        getCurrentTime: jest.fn().mockReturnValue('2024-10-30T12:00:00Z'),
                    },
                },
            ],
        }).compile();

        service = module.get<ChatLogManagementService>(ChatLogManagementService);
        timeService = module.get<TimeService>(TimeService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('sendRoomMessage', () => {
        it('should send room message with correct data', () => {
            const client = {} as Socket;
            const data = {
                accessCode: 'test-access-code',
                message: 'Hello World!',
                userName: 'test-user',
            };

            service.sendRoomMessage(client, data, mockServer);

            expect(mockServer.to).toHaveBeenCalledWith(data.accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.RoomMessage, {
                message: data.message,
                sentTime: '2024-10-30T12:00:00Z',
                userName: data.userName,
            });
            expect(timeService.getCurrentTime).toHaveBeenCalledTimes(1);
        });
    });
});
