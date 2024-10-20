import { Injectable } from '@angular/core';
import { Msg } from '@app/interfaces/msg';
import { SocketClientService } from './socket-client.service';

@Injectable({
    providedIn: 'root',
})
export class ChatAndLogsSocketService {
    msgList: Msg[] = [];
    constructor(private socketClientService: SocketClientService) {}
    configureBaseSocketFeatures() {
        this.socketClientService.on('roomMessage', (data: { message: string; username: string; sentTime: string }) => {
            this.msgList.push({ sentTime: data.sentTime, username: data.username, message: data.message, isServerMessage: false });
        });
        this.socketClientService.on('playerLeftMessage', (data: { message: string; sentTime: string }) => {
            this.msgList.push({ sentTime: data.sentTime, username: 'Server', message: data.message, isServerMessage: true });
        });
    }
    sendMessage(messageInput: HTMLTextAreaElement, username: string, accessCode: string) {
        if (messageInput.value === '') return;
        this.socketClientService.send('roomMessage', { accessCode: accessCode, message: messageInput.value, username: username });
        messageInput.value = '';
    }
}
