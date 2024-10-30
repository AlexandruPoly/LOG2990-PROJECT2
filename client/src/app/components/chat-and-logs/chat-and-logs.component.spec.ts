import { TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { ChatAndLogsComponent } from './chat-and-logs.component';

describe('ChatAndLogsComponent', () => {
    let component: ChatAndLogsComponent;
    let chatAndLogsSocketServiceSpy: jasmine.SpyObj<ChatAndLogsSocketService>;

    beforeEach(async () => {
        const spy = jasmine.createSpyObj('ChatAndLogsSocketService', ['configureBaseSocketFeatures', 'sendMessage']);

        await TestBed.configureTestingModule({
            imports: [ChatAndLogsComponent, BrowserAnimationsModule],
            providers: [{ provide: ChatAndLogsSocketService, useValue: spy }],
        }).compileComponents();
    });

    beforeEach(() => {
        chatAndLogsSocketServiceSpy = TestBed.inject(ChatAndLogsSocketService) as jasmine.SpyObj<ChatAndLogsSocketService>;
        const fixture = TestBed.createComponent(ChatAndLogsComponent);
        component = fixture.componentInstance;
        component.accessCode = 'test-code';
        component.userName = 'test-user';
        fixture.detectChanges();
    });
    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call configureBaseSocketFeatures on init', () => {
        component.ngOnInit();
        expect(chatAndLogsSocketServiceSpy.configureBaseSocketFeatures).toHaveBeenCalled();
    });

    it('should scroll to the bottom of chat container after view checked', () => {
        const spy = spyOn(component, 'messageScroll');
        component.ngAfterViewChecked();
        expect(spy).toHaveBeenCalled();
    });

    it('should send a message when sendMessage is called', () => {
        const message = 'Hello World';
        const messageInput = { value: message } as HTMLTextAreaElement;
        component.sendMessage(messageInput);
        expect(chatAndLogsSocketServiceSpy.sendMessage).toHaveBeenCalledWith(messageInput, component.userName, component.accessCode);
    });

    it('should return the correct log list from the service', () => {
        const mockLogList = [
            { message: 'Test Message', userName: 'test-user', sentTime: '12:00' },
            { message: 'Test Message 2', userName: 'test-user', sentTime: '12:01' },
            { message: 'Test Message 3', userName: 'test-user', sentTime: '12:01' },
        ];
        chatAndLogsSocketServiceSpy.logList = mockLogList;
        expect(component.logList).toEqual(mockLogList);
    });
});
