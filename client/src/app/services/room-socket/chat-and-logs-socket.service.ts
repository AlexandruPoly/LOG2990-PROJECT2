import { Injectable, signal } from '@angular/core';
import { Msg } from '@app/interfaces/msg';
import { SocketClientService } from './socket-client.service';

@Injectable({
    providedIn: 'root',
})
export class ChatAndLogsSocketService {
    msgList = signal<Msg[]>([]);
    logList: Msg[] = [];
    constructor(private socketClientService: SocketClientService) {}
    configureBaseSocketFeatures() {
        this.socketClientService.on('roomMessage', (data: { message: string; userName: string; sentTime: string }) => {
            this.msgList.update((msgs) => [
                ...msgs,
                { sentTime: data.sentTime, userName: data.userName, message: data.message, isServerMessage: false },
            ]);
        });
        this.socketClientService.on('playerLeftMessage', (data: { message: string; sentTime: string; playerName: string }) => {
            this.msgList.update((msgs) => [
                ...msgs,
                { sentTime: data.sentTime, userName: data.playerName, message: data.message, isServerMessage: true },
            ]);
            this.logList.push({ sentTime: data.sentTime, userName: data.playerName, message: 'a abandonné la partie', isServerMessage: true });
        });
        this.socketClientService.on('clearMessages', () => {
            this.clearMessages();
        });
        this.socketClientService.on('logMessage', (data: { message: string; sentTime: string; playerName: string }) => {
            this.logList.push({ sentTime: data.sentTime, userName: data.playerName, message: data.message, isServerMessage: true });
        });
        this.socketClientService.on('logMessage', (data: { message: string; sentTime: string; playerName: string; playerName2: string }) => {
            this.logList.push({
                sentTime: data.sentTime,
                userName: data.playerName,
                message: data.message,
                isServerMessage: true,
                userName2: data.playerName2,
            });
        });
    }
    sendMessage(messageInput: HTMLTextAreaElement, userName: string, accessCode: string) {
        if (messageInput.value === '') return;
        this.socketClientService.send('roomMessage', { accessCode: accessCode, message: messageInput.value, userName: userName });
        messageInput.value = '';
    }
    clearMessages() {
        this.msgList.set([]);
    }
}
