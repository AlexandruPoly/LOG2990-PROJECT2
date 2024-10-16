import { TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Socket } from 'socket.io-client';
import { ChatAndLogsComponent } from './chat-and-logs.component';
class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
}

describe('ChatAndLogsComponent', () => {
    let component: ChatAndLogsComponent;
    let socketClientServiceMock: SocketClientServiceMock;
    let socketHelper: SocketTestHelper;

    beforeEach(async () => {
        socketHelper = new SocketTestHelper();
        socketClientServiceMock = new SocketClientServiceMock();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;
        await TestBed.configureTestingModule({
            imports: [ChatAndLogsComponent, BrowserAnimationsModule],
        }).compileComponents();
    });
    beforeEach(() => {
        const fixture = TestBed.createComponent(ChatAndLogsComponent);
        component = fixture.componentInstance;
        component.socketClientService = socketClientServiceMock;
        component.accessCode = 'test-code';
        component.username = 'test-user';
        fixture.detectChanges();
    });
    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call configureBaseSocketFeatures on init', () => {
        component.ngOnInit();
    });

    it('should scroll to the bottom of chat container after view checked', () => {
        const spy = spyOn(component, 'messageScroll');
        component.ngAfterViewChecked();
        expect(spy).toHaveBeenCalled();
    });

    it('should send a message when sendMessage is called', () => {
        const message = 'Hello World';
        const messageInput = { value: message } as HTMLTextAreaElement;
        spyOn(socketClientServiceMock, 'send');
        component.sendMessage(messageInput);
        expect(socketClientServiceMock.send).toHaveBeenCalledWith('roomMessage', {
            accessCode: component.accessCode,
            message,
            username: component.username,
        });
        expect(messageInput.value).toBe('');
    });

    it('should not send a message if the messageInput is empty', () => {
        const messageInput = { value: '' } as HTMLTextAreaElement;
        spyOn(socketClientServiceMock, 'send');

        component.sendMessage(messageInput);
        expect(socketClientServiceMock.send).not.toHaveBeenCalled();
    });

    it('should push messages to msgList when receiving a roomMessage', () => {
        const mockData = { message: 'Test Message', username: 'test-user', sentTime: '12:00' };
        socketHelper.peerSideEmit('roomMessage', mockData);
        expect(component.msgList).toEqual([mockData]);
    });
    it('should push more messages to msgList when receiving a roomMessage', () => {
        const mockData = [
            { message: 'Test Message', username: 'test-user', sentTime: '12:00' },
            { message: 'Test Message 2', username: 'test-user', sentTime: '12:01' },
            { message: 'Test Message 3', username: 'test-user', sentTime: '12:01' },
        ];
        socketHelper.peerSideEmit('roomMessage', mockData[0]);
        socketHelper.peerSideEmit('roomMessage', mockData[1]);
        socketHelper.peerSideEmit('roomMessage', mockData[2]);
        expect(component.msgList).toEqual(mockData);
    });
});
