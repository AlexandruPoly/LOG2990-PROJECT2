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
        this.socketClientService.on('playerLeftMessage', (data: { message: string; sentTime: string; playerName: string }) => {
            this.msgList.push({ sentTime: data.sentTime, userName: data.playerName, message: data.message, isServerMessage: true });
            this.logList.push({ sentTime: data.sentTime, userName: data.playerName, message: 'a abandonné la partie', isServerMessage: true });
        });
        this.socketClientService.on('logMessage', (data: { message: string; sentTime: string; playerName: string; playerName2: string }) => {
            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.playerName,
                message: data.message,
                isServerMessage: true,
                userName2: data.playerName2,
            });
        });
        this.socketClientService.on('CombatStarted', (data: { message: string; sentTime: string; playerName: string; playerName2: string }) => {
            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.playerName,
                message: data.message,
                isServerMessage: true,
                userName2: data.playerName2,
            });
        });
        this.socketClientService.on('playerAttacked', (data: { success: boolean; playerName: string; playerName2: string; sentTime: string }) => {
            let message = LogMessage.attackFailed;
            if (data.success) {
                message = LogMessage.attackSucceed;
            }

            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.playerName,
                message: message,
                isServerMessage: true,
                userName2: data.playerName2,
            });
        });
        this.socketClientService.on('playerFailFlee', (data: { playerName: string; message: string; sentTime: string }) => {
            this.logList.unshift({
                sentTime: data.sentTime,
                userName: data.playerName,
                message: data.message,
                isServerMessage: true,
            });
        });
    }
    sendMessage(messageInput: HTMLTextAreaElement, userName: string, accessCode: string) {
        if (messageInput.value === '') return;
        this.socketClientService.send('roomMessage', { accessCode: accessCode, message: messageInput.value, userName: userName });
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
