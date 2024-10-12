import { AfterViewChecked, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Msg } from '@app/interfaces/msg';
import { CommonModule } from '@angular/common';
@Component({
    selector: 'app-chat-and-logs',
    templateUrl: './chat-and-logs.component.html',
    styleUrls: ['./chat-and-logs.component.scss'],
    standalone: true,
    imports: [MatTabsModule, CommonModule],
})
export class ChatAndLogsComponent implements AfterViewChecked {
    @ViewChild('chatContainer') chatContainer: ElementRef;
    @Input() isLog: boolean = false;
    msgList: Msg[] = [
        { sentTime: '12:01:02', username: 'user1', message: 'message1' },
        { sentTime: '12:01:01', username: 'user2', message: 'message2' },
    ];
    username: string = 'user1';
    ngAfterViewChecked() {
        this.messageScroll();
    }
    sendMessage(messageInput: HTMLTextAreaElement) {
        if (messageInput.value === '') return;
        this.msgList.push({ sentTime: '12:02', username: this.username, message: messageInput.value });
        messageInput.value = '';
    }
    messageScroll() {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
    }
}
