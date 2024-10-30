import { CommonModule } from '@angular/common';
import { AfterViewChecked, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTabsModule } from '@angular/material/tabs';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
@Component({
    selector: 'app-chat-and-logs',
    templateUrl: './chat-and-logs.component.html',
    styleUrls: ['./chat-and-logs.component.scss'],
    standalone: true,
    imports: [MatTabsModule, CommonModule, MatCheckboxModule, FormsModule],
})
export class ChatAndLogsComponent implements AfterViewChecked, OnInit {
    @ViewChild('chatContainer') chatContainer: ElementRef;
    @Input() isLog: boolean = false;
    @Input() userName: string;
    @Input() accessCode: string;
    isInitialized: boolean = false;
    isFiltered: boolean = false;
    constructor(private chatAndLogsService: ChatAndLogsSocketService) {}
    get msgList() {
        return this.chatAndLogsService.msgList;
    }
    get logList() {
        return this.chatAndLogsService.logList;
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
        this.chatAndLogsService.sendMessage(messageInput, this.userName, this.accessCode);
    }
    messageScroll() {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
    }
}
