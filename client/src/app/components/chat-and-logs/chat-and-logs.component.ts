import { Component} from '@angular/core';
import {MatTabsModule} from '@angular/material/tabs';
import { Msg } from '@app/interfaces/msg';
import { CommonModule } from '@angular/common';
@Component({
    selector: 'app-chat-and-logs',
    templateUrl: './chat-and-logs.component.html',
    styleUrls: ['./chat-and-logs.component.scss'],
    standalone: true,
    imports: [MatTabsModule, CommonModule],
})
export class ChatAndLogsComponent {
msgList: Msg[] = [{sentTime: '12:00', username: 'user1', message: 'message1'}, {sentTime: '12:01', username: 'user2', message: 'message2'}];
username: string = 'user1';    

}