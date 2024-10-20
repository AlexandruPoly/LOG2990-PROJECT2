import { CommonModule } from '@angular/common';
import { AfterViewChecked, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Msg } from '@app/interfaces/msg';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
@Component({
    selector: 'app-chat-and-logs',
    templateUrl: './chat-and-logs.component.html',
    styleUrls: ['./chat-and-logs.component.scss'],
    standalone: true,
    imports: [MatTabsModule, CommonModule],
})
export class ChatAndLogsComponent implements AfterViewChecked, OnInit {
    @ViewChild('chatContainer') chatContainer: ElementRef;
    @Input() isLog: boolean = false;
    @Input() username: string;
    @Input() accessCode: string;
    @Input() msgList: Msg[] = [];
    constructor(private chatAndLogsService: ChatAndLogsSocketService) {
        this.chatAndLogsService.msgList = this.msgList;
    }
    ngOnInit() {
        this.configureBaseSocketFeatures();
    }
    ngAfterViewChecked() {
        this.messageScroll();
    }
    configureBaseSocketFeatures() {
        this.chatAndLogsService.configureBaseSocketFeatures();
    }
    sendMessage(messageInput: HTMLTextAreaElement) {
        this.chatAndLogsService.sendMessage(messageInput, this.username, this.accessCode);
    }
    messageScroll() {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
    }
}
