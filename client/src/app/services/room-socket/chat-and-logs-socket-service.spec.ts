import { TestBed } from '@angular/core/testing';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Socket } from 'socket.io-client';
import { ChatAndLogsSocketService } from './chat-and-logs-socket.service';

class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
}

describe('ChatAndLogsSocketService', () => {
    let service: ChatAndLogsSocketService;
    let socketClientServiceMock: SocketClientServiceMock;
    let socketHelper: SocketTestHelper;
    const accessCode = 'test-code';
    const username = 'test-user';
    beforeEach(async () => {
        socketHelper = new SocketTestHelper();
        socketClientServiceMock = new SocketClientServiceMock();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;
        await TestBed.configureTestingModule({
            providers: [ChatAndLogsSocketService, { provide: SocketClientService, useValue: socketClientServiceMock }],
        }).compileComponents();
    });
    beforeEach(() => {
        service = TestBed.inject(ChatAndLogsSocketService);
    });
    it('should create', () => {
        expect(service).toBeTruthy();
    });

    it('should send a message when sendMessage is called', () => {
        const message = 'Hello World';
        const messageInput = { value: message } as HTMLTextAreaElement;
        spyOn(socketClientServiceMock, 'send');
        service.sendMessage(messageInput, username, accessCode);
        expect(socketClientServiceMock.send).toHaveBeenCalledWith(SocketEvent.RoomMessage, {
            accessCode,
            message,
            userName: username,
        });
        expect(messageInput.value).toBe('');
    });

    it('should not send a message if the messageInput is empty', () => {
        const messageInput = { value: '' } as HTMLTextAreaElement;
        spyOn(socketClientServiceMock, 'send');

        service.sendMessage(messageInput, username, accessCode);
        expect(socketClientServiceMock.send).not.toHaveBeenCalled();
    });
    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            service.configureBaseSocketFeatures();
        });

        it('should push messages to msgList when receiving a roomMessage', () => {
            service.configureBaseSocketFeatures();
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00' };
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData);
            expect(service.msgList).toEqual([mockData]);
        });
        it('should push more messages to msgList when receiving a roomMessage', () => {
            const mockData = [
                { message: 'Test Message', userName: 'test-user', sentTime: '12:00' },
                { message: 'Test Message 2', userName: 'test-user', sentTime: '12:01' },
                { message: 'Test Message 3', userName: 'test-user', sentTime: '12:01' },
            ];
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData[0]);
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData[1]);
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData[2]);
            expect(service.msgList).toEqual(mockData);
        });
        it('should push messages to msgList and logList when receiving a playerLeftMessage', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true };
            socketHelper.peerSideEmit(SocketEvent.PlayerLeft, mockData);
            expect(service.msgList).toEqual([mockData]);
            expect(service.logList[0].message).toEqual(LogMessage.Forfeit);
        });
        it('should push messages to logList when receiving a logMessage', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true, username2: undefined };
            socketHelper.peerSideEmit(SocketEvent.LogMessage, mockData);
            expect(service.logList.length).toEqual(1);
        });
        it('should push messages to logList when receiving a playerAttacked unsuccessful', () => {
            const mockData = { success: false, userName: 'test-user', sentTime: '12:00', username2: 'test-user2', attackerDice: 1, defenderDice: 2 };
            spyOn(service, 'attackResultMessage').and.returnValue(LogMessage.AttackFailed);
            socketHelper.peerSideEmit(SocketEvent.PlayerAttacked, mockData);
            expect(service.logList.length).toEqual(1);
            expect(service.logList[0].message).toEqual(LogMessage.AttackFailed);
        });
        it('should push messages to logList when receiving a playerAttacked successful', () => {
            const mockData = { success: true, userName: 'test-user', sentTime: '12:00', username2: 'test-user2', attackerDice: 1, defenderDice: 2 };
            spyOn(service, 'attackResultMessage').and.returnValue(LogMessage.AttackSucceed);
            socketHelper.peerSideEmit(SocketEvent.PlayerAttacked, mockData);
            expect(service.logList.length).toEqual(1);
            expect(service.logList[0].message).toEqual(LogMessage.AttackSucceed);
        });
        it('should push messages to logList when receiving a playerFailFlee', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00' };
            socketHelper.peerSideEmit(SocketEvent.PlayerFailFlee, mockData);
            expect(service.logList.length).toEqual(1);
        });
        it('should push messages to logList when receiving a doorAction event', () => {
            const mockData = { userName: 'test-user', sentTime: '12:00' };
            socketHelper.peerSideEmit(SocketEvent.DoorAction, mockData);
            expect(service.logList.length).toEqual(1);
        });
    });
    it('should clear logList when clearLogs is called', () => {
        service.logList = [{ message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true }];
        service.clearLogs();
        expect(service.logList).toEqual([]);
    });
    it('should clear msgList when disconnect is called', () => {
        service.msgList = [{ message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true }];
        service.disconnect();
        expect(service.msgList).toEqual([]);
        expect(service.isConfigured).toBeFalse();
    });
});
