import { Injectable } from '@angular/core';
import { Msg } from '@app/interfaces/msg';
import { LogMessage } from '@common/cons-log';
import { SocketClientService } from './socket-client.service';
@Injectable({
    providedIn: 'root',
})
export class ChatAndLogsSocketService {
    msgList: Msg[] = [];
    logList: Msg[] = [];
    isConfigured: boolean;
    constructor(private socketClientService: SocketClientService) {}
    configureBaseSocketFeatures() {
        if (this.isConfigured) return;
        this.isConfigured = true;
        this.socketClientService.on('roomMessage', (data: { message: string; userName: string; sentTime: string }) => {
            this.msgList.push({ sentTime: data.sentTime, userName: data.userName, message: data.message, isServerMessage: false });
        });
        this.socketClientService.on('playerLeftMessage', (data: { message: string; sentTime: string; userName: string }) => {
            this.msgList.push({ sentTime: data.sentTime, userName: data.userName, message: data.message, isServerMessage: true });
            this.logList.push({ sentTime: data.sentTime, userName: data.userName, message: LogMessage.forfeit, isServerMessage: true });
        });
        this.socketClientService.on('logMessage', (data: { message: string; sentTime: string; userName: string; userName2: string }) => {
            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.userName,
                message: data.message,
                isServerMessage: true,
                userName2: data.userName2,
            });
        });
        this.socketClientService.on('CombatStarted', (data: { message: string; sentTime: string; userName: string; userName2: string }) => {
            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.userName,
                message: data.message,
                isServerMessage: true,
                userName2: data.userName2,
            });
        });
        this.socketClientService.on('playerAttacked', (data: { success: boolean; userName: string; userName2: string; sentTime: string }) => {
            let message = LogMessage.attackFailed;
            if (data.success) {
                message = LogMessage.attackSucceed;
            }

            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.userName,
                message,
                isServerMessage: true,
                userName2: data.userName2,
            });
        });
        this.socketClientService.on('playerFailFlee', (data: { userName: string; message: string; sentTime: string }) => {
            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.userName,
                message: data.message,
                isServerMessage: true,
            });
        });
    }
    sendMessage(messageInput: HTMLTextAreaElement, userName: string, accessCode: string) {
        if (messageInput.value === '') return;
        this.socketClientService.send('roomMessage', { accessCode, message: messageInput.value, userName });
        messageInput.value = '';
    }
    clearLogs() {
        this.logList = [];
    }
    disconnect() {
        this.msgList = [];
        this.isConfigured = false;
    }
}
