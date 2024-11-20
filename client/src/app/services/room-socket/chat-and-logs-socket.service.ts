import { Injectable } from '@angular/core';
import { Msg } from '@app/interfaces/msg';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { AttackData } from '@common/attack-data';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemInFrench, ItemType } from '@common/const-items';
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
        this.socketClientService.on(SocketEvent.PlayerLeft, (data: { message: string; sentTime: string; userName: string; isInGame: boolean }) => {
            this.msgList.push({ sentTime: data.sentTime, userName: data.userName, message: data.message, isServerMessage: true });
            if (data.isInGame) this.logList.push({ sentTime: data.sentTime, userName: data.userName, message: LogMessage.Forfeit });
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
            (data: { attackData: AttackData; attacker: Character; defender: Character; sentTime: string }) => {
                const result = data.attackData.success ? LogMessage.AttackSucceed : LogMessage.AttackFailed;
                const message = this.attackResultMessage(data.attackData);
                this.logList.unshift({
                    sentTime: data.sentTime,
                    userName: '',
                    message,
                    userName2: '',
                });
                this.logList.unshift({
                    sentTime: data.sentTime,
                    userName: data.attacker.name,
                    message: result,
                    userName2: data.defender.name,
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

        this.socketClientService.on(SocketEvent.DoorAction, (data: { userName: string; message: string; sentTime: string }) => {
            this.logList.unshift({ sentTime: data.sentTime, userName: data.userName, message: data.message });
        });
        this.socketClientService.on(SocketEvent.ChangeDebugState, (data: { sentTime: string; message: string }) => {
            this.logList.unshift({ sentTime: data.sentTime, userName: '', message: data.message });
        });
        this.socketClientService.on(SocketEvent.GameEnded, (data: { playerList: Character[]; sentTime: string }) => {
            this.sendEndGameMessage(data.playerList, data.sentTime);
        });
        this.socketClientService.on(SocketEvent.ItemsOnMapChanged, (data: { userName: string; message: string; item: string; sentTime: string }) => {
            this.logList.unshift({ sentTime: data.sentTime, userName: data.userName, message: data.message + ' ' + this.itemUrlToString(data.item) });
        });
    }

    sendMessage(messageInput: HTMLTextAreaElement, userName: string, accessCode: string) {
        if (messageInput.value === '') return;
        this.socketClientService.send(SocketEvent.RoomMessage, { accessCode, message: messageInput.value, userName });
        messageInput.value = '';
    }
    sendEndGameMessage(characterList: Character[], sentTime: string) {
        let message: string = LogMessage.GameEnd;
        message += LogMessage.PlayerRemaining;
        for (const character of characterList) {
            message += '• ' + character.name + '\n';
        }
        message += LogMessage.GameEndThanks;
        this.logList.unshift({ sentTime, userName: '', message });
    }
    clearLogs() {
        this.logList = [];
    }
    disconnect() {
        this.clearLogs();
        this.msgList = [];
        this.isConfigured = false;
    }
    attackResultMessage(attackData: AttackData): string {
        let attackResult = 0;
        let message: string = LogMessage.DiceRollAttack;
        message += attackData.attackerDice;
        if (attackData.attackerDebuff) {
            message += LogMessage.IceDebuffAttacker;
            attackResult += -attackData.attackerDebuff;
        }
        message += LogMessage.DiceRollDefense + attackData.defenderDice;
        if (attackData.defenderDebuff) {
            message += LogMessage.IceDebuffDefender;
            attackResult += attackData.defenderDebuff;
        }
        attackResult += attackData.attackerDice - attackData.defenderDice;
        message += ' = ' + attackResult;
        return message;
    }
    itemUrlToString(item: string): string {
        switch (item) {
            case ItemType.LightSaber:
                return ItemInFrench.LightSaber;
            case ItemType.Helmet:
                return ItemInFrench.Helmet;
            case ItemType.JetPack:
                return ItemInFrench.JetPack;
            case ItemType.HoverBoard:
                return ItemInFrench.HoverBoard;
            case ItemType.RayGun:
                return ItemInFrench.RayGun;
            case ItemType.IceSkates:
                return ItemInFrench.IceSkates;
            default:
                return '';
        }
    }
}
