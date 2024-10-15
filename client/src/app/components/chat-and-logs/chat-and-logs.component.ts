import { AfterViewChecked, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { AfterViewChecked, Component, ElementRef, Input, OnInit, ViewChild} from '@angular/core';
import {MatTabsModule} from '@angular/material/tabs';
import { Msg } from '@app/interfaces/msg';
import { CommonModule } from '@angular/common';
import { RoomSocketService } from '@app/services/room-socket/room-socket.service';
@Component({
    selector: 'app-chat-and-logs',
    templateUrl: './chat-and-logs.component.html',
    styleUrls: ['./chat-and-logs.component.scss'],
    standalone: true,
    imports: [MatTabsModule, CommonModule],
})
export class ChatAndLogsComponent implements AfterViewChecked {
    ngAfterViewChecked(): void {
        throw new Error('Method not implemented.');
    }
export class ChatAndLogsComponent implements AfterViewChecked, OnInit{
    @ViewChild('chatContainer') chatContainer: ElementRef;
    @Input() isLog: boolean = false;
    msgList: Msg[] = [
        { sentTime: '12:01:02', username: 'user1', message: 'message1' },
        { sentTime: '12:01:01', username: 'user2', message: 'message2' },
    ];
    username: string = 'user1';
    @Input() isLog: boolean = false; 
    @Input() username: string;
    @Input() accessCode: string;
    @Input() roomSocketService: RoomSocketService;
    msgList: Msg[]= [];
    ngOnInit() {
        this.configureBaseSocketFeatures();
    }
    ngAfterViewChecked() {
        this.messageScroll();
    }
    }
    configureBaseSocketFeatures(){
        this.roomSocketService.on('roomMessage',(data : {message: string, username:string,sentTime: string}) => {
            console.log(data.message);
            this.msgList.push({sentTime: data.sentTime, username: data.username, message: data.message});
        }
        );}
    sendMessage(messageInput: HTMLTextAreaElement) {
        if (messageInput.value === '') return;
        this.msgList.push({ sentTime: '12:02', username: this.username, message: messageInput.value });
        this.roomSocketService.send('roomMessage', {accessCode: this.accessCode ,message: messageInput.value, username: this.username});
        messageInput.value = '';
    }
    messageScroll() {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
    }
}
