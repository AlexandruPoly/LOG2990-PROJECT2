import { TestBed } from '@angular/core/testing';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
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
        service.sendMessage(messageInput, username,accessCode);
        expect(socketClientServiceMock.send).toHaveBeenCalledWith('roomMessage', {
            accessCode: accessCode,
            message,
            userName: username,
        });
        expect(messageInput.value).toBe('');
    });

    it('should not send a message if the messageInput is empty', () => {
        const messageInput = { value: '' } as HTMLTextAreaElement;
        spyOn(socketClientServiceMock, 'send');

        service.sendMessage(messageInput, username,accessCode);
        expect(socketClientServiceMock.send).not.toHaveBeenCalled();
    });
    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            service.configureBaseSocketFeatures();
        });

    it('should push messages to msgList when receiving a roomMessage', () => {
        const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00' , isServerMessage: false};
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
});
});
