import { Injectable } from '@angular/core';
import { Msg } from '@app/interfaces/msg';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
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
        this.socketClientService.on(SocketEvent.RoomMessage, (data: { message: string; userName: string; sentTime: string }) => {
            this.msgList.push({ sentTime: data.sentTime, userName: data.userName, message: data.message });
        });
        this.socketClientService.on(SocketEvent.PlayerLeft, (data: { message: string; sentTime: string; userName: string }) => {
            this.msgList.push({ sentTime: data.sentTime, userName: data.userName, message: data.message, isServerMessage: true });
            this.logList.push({ sentTime: data.sentTime, userName: data.userName, message: LogMessage.Forfeit });
        });
        this.socketClientService.on(
            SocketEvent.LogMessage,
            (data: { message: string; sentTime: string; userName: string; userName2: string; is2PlayersToShow: boolean }) => {
                this.logList.unshift({
                    sentTime: data.sentTime,
                    userName: data.userName,
                    message: data.message,
                    userName2: data.userName2,
                    is2PlayersToShow: data.is2PlayersToShow,
                });
            },
        );
        this.socketClientService.on(
            SocketEvent.PlayerAttacked,
            (data: { success: boolean; userName: string; userName2: string; sentTime: string }) => {
                let message = LogMessage.AttackFailed;
                if (data.success) {
                    message = LogMessage.AttackSucceed;
                }

                this.logList.unshift({
                    sentTime: data.sentTime,
                    userName: data.userName,
                    message,
                    userName2: data.userName2,
                    is2PlayersToShow: true,
                });
            },
        );
        this.socketClientService.on(
            SocketEvent.PlayerFailFlee,
            (data: { userName: string; message: string; sentTime: string; userName2: string }) => {
                this.logList.unshift({
                    sentTime: data.sentTime,
                    userName: data.userName,
                    message: data.message,
                    userName2: data.userName2,
                });
            },
            
        );
    }
    sendMessage(messageInput: HTMLTextAreaElement, userName: string, accessCode: string) {
        if (messageInput.value === '') return;
        this.socketClientService.send(SocketEvent.RoomMessage, { accessCode, message: messageInput.value, userName });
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
