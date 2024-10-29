import { TestBed } from '@angular/core/testing';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { LogMessage } from '@common/cons-log';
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
        expect(socketClientServiceMock.send).toHaveBeenCalledWith('roomMessage', {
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
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: false };
            socketHelper.peerSideEmit('roomMessage', mockData);
            expect(service.msgList).toEqual([mockData]);
        });
        it('should push more messages to msgList when receiving a roomMessage', () => {
            const mockData = [
                { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: false },
                { message: 'Test Message 2', userName: 'test-user', sentTime: '12:01', isServerMessage: false },
                { message: 'Test Message 3', userName: 'test-user', sentTime: '12:01', isServerMessage: false },
            ];
            socketHelper.peerSideEmit('roomMessage', mockData[0]);
            socketHelper.peerSideEmit('roomMessage', mockData[1]);
            socketHelper.peerSideEmit('roomMessage', mockData[2]);
            expect(service.msgList).toEqual(mockData);
        });
        it('should push messages to msgList and logList when receiving a playerLeftMessage', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true };
            socketHelper.peerSideEmit('playerLeftMessage', mockData);
            expect(service.msgList).toEqual([mockData]);
            expect(service.logList[0].message).toEqual(LogMessage.forfeit);
        });
        it('should push messages to logList when receiving a logMessage', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true, username2: undefined };
            socketHelper.peerSideEmit('logMessage', mockData);
            expect(service.logList.length).toEqual(1);
        });
        it('should push messages to logList when receiving a CombatStarted', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true, username2: 'test-user2' };
            socketHelper.peerSideEmit('CombatStarted', mockData);
            expect(service.logList.length).toEqual(1);
        });
        it('should push messages to logList when receiving a playerAttacked unsuccessful', () => {
            const mockData = { success: false, userName: 'test-user', sentTime: '12:00', username2: 'test-user2' };
            socketHelper.peerSideEmit('playerAttacked', mockData);
            expect(service.logList.length).toEqual(1);
            expect(service.logList[0].message).toEqual(LogMessage.attackFailed);
        });
        it('should push messages to logList when receiving a playerAttacked successful', () => {
            const mockData = { success: true, userName: 'test-user', sentTime: '12:00', username2: 'test-user2' };
            socketHelper.peerSideEmit('playerAttacked', mockData);
            expect(service.logList.length).toEqual(1);
            expect(service.logList[0].message).toEqual(LogMessage.attackSucceed);
        });
        it('should push messages to logList when receiving a playerFailFlee', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00' };
            socketHelper.peerSideEmit('playerFailFlee', mockData);
            expect(service.logList.length).toEqual(1);
        });
    });
    it('should clear logList when clearLogs is called', () => {
        service.logList = [{ message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true }];
        service.clearLogs();
        expect(service.logList).toEqual([]);
    });
});
