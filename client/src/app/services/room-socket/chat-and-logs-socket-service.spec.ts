import { TestBed } from '@angular/core/testing';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemInFrench, ItemType } from '@common/const-items';
import { Socket } from 'socket.io-client';
import { ChatAndLogsSocketService } from './chat-and-logs-socket.service';

class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
}

describe('ChatAndLogsSocketService', () => {
    let service: ChatAndLogsSocketService;
    let socketClientServiceMock: SocketClientServiceMock;
    let socketHelper: SocketTestHelper;
    const accessCode = 'test-code';
    const username = 'test-user';
    beforeEach(async () => {
        socketHelper = new SocketTestHelper();
        socketClientServiceMock = new SocketClientServiceMock();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;
        await TestBed.configureTestingModule({
            providers: [ChatAndLogsSocketService, { provide: SocketClientService, useValue: socketClientServiceMock }],
        }).compileComponents();
    });
    beforeEach(() => {
        service = TestBed.inject(ChatAndLogsSocketService);
    });
    it('should create', () => {
        expect(service).toBeTruthy();
    });

    it('should send a message when sendMessage is called', () => {
        const message = 'Hello World';
        const messageInput = { value: message } as HTMLTextAreaElement;
        spyOn(socketClientServiceMock, 'send');
        service.sendMessage(messageInput, username, accessCode);
        expect(socketClientServiceMock.send).toHaveBeenCalledWith(SocketEvent.RoomMessage, {
            accessCode,
            message,
            userName: username,
        });
        expect(messageInput.value).toBe('');
    });

    it('should not send a message if the messageInput is empty', () => {
        const messageInput = { value: '' } as HTMLTextAreaElement;
        spyOn(socketClientServiceMock, 'send');

        service.sendMessage(messageInput, username, accessCode);
        expect(socketClientServiceMock.send).not.toHaveBeenCalled();
    });
    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            service.configureBaseSocketFeatures();
        });

        it('should push messages to msgList when receiving a roomMessage', () => {
            service.configureBaseSocketFeatures();
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00' };
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData);
            expect(service.msgList).toEqual([mockData]);
        });
        it('should push more messages to msgList when receiving a roomMessage', () => {
            const mockData = [
                { message: 'Test Message', userName: 'test-user', sentTime: '12:00' },
                { message: 'Test Message 2', userName: 'test-user', sentTime: '12:01' },
                { message: 'Test Message 3', userName: 'test-user', sentTime: '12:01' },
            ];
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData[0]);
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData[1]);
            socketHelper.peerSideEmit(SocketEvent.RoomMessage, mockData[2]);
            expect(service.msgList).toEqual(mockData);
        });
        it('should push messages to msgList and logList when receiving a playerLeftMessage', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true };
            socketHelper.peerSideEmit(SocketEvent.PlayerLeft, { ...mockData, isInGame: true });
            expect(service.msgList).toEqual([mockData]);
            expect(service.logList[0].message).toEqual(LogMessage.Forfeit);
        });
        it('should push messages to msgList when receiving a playerLeftMessage notInGame', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true };
            socketHelper.peerSideEmit(SocketEvent.PlayerLeft, { ...mockData, isInGame: false });
            expect(service.msgList).toEqual([mockData]);
        });
        it('should push messages to logList when receiving a logMessage', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true, username2: undefined };
            socketHelper.peerSideEmit(SocketEvent.LogMessage, mockData);
            expect(service.logList.length).toEqual(1);
        });
        it('should push messages to logList when receiving a playerAttacked unsuccessful', () => {
            const attacker = MOCK_CHARACTER_1;
            const defender = MOCK_CHARACTER_2;
            const attackData = { success: false, attackerDice: 1, defenderDice: 2 };
            const mockData = { attackData, attacker, sentTime: '12:00', defender };
            spyOn(service, 'attackResultMessage').and.returnValue(LogMessage.AttackFailed);
            socketHelper.peerSideEmit(SocketEvent.PlayerAttacked, mockData);
            expect(service.logList.length).toEqual(2);
            expect(service.logList[0].message).toEqual(LogMessage.AttackFailed);
        });
        it('should push messages to logList when receiving a playerAttacked successful', () => {
            const attacker = MOCK_CHARACTER_1;
            const defender = MOCK_CHARACTER_2;
            const attackData = { success: true, attackerDice: 1, defenderDice: 2 };
            const mockData = { attackData, attacker, sentTime: '12:00', defender };
            spyOn(service, 'attackResultMessage').and.returnValue(LogMessage.AttackSucceed);
            socketHelper.peerSideEmit(SocketEvent.PlayerAttacked, mockData);
            expect(service.logList.length).toEqual(2);
            expect(service.logList[0].message).toEqual(LogMessage.AttackSucceed);
        });
        it('should return message when item on map is changed', () => {
            const mockData = {
                userName: 'test-user',
                message: 'Test Message',
                item: ItemType.Helmet,
                sentTime: '12:00',
                characterList: [MOCK_CHARACTER_1, MOCK_CHARACTER_2],
            };
            spyOn(service, 'itemUrlToString').and.returnValue('Casque');
            socketHelper.peerSideEmit(SocketEvent.ItemsOnMapChanged, mockData);
            expect(service.logList[0].message).toEqual(mockData.message + ' Casque');
        });
        it('should push messages to logList when receiving a playerFailFlee', () => {
            const mockData = { message: 'Test Message', userName: 'test-user', sentTime: '12:00' };
            socketHelper.peerSideEmit(SocketEvent.PlayerFailFlee, mockData);
            expect(service.logList.length).toEqual(1);
        });
        it('should push messages to logList when receiving a doorAction event', () => {
            const mockData = { userName: 'test-user', sentTime: '12:00' };
            socketHelper.peerSideEmit(SocketEvent.DoorAction, mockData);
            expect(service.logList.length).toEqual(1);
        });
        it('should call endGameMessage when receiving a gameEnd event', () => {
            const mockData = { characterList: [MOCK_CHARACTER_1, MOCK_CHARACTER_2], sentTime: '12:00' };
            spyOn(service, 'sendEndGameMessage');
            socketHelper.peerSideEmit(SocketEvent.GameEnded, mockData);
            expect(service.sendEndGameMessage).toHaveBeenCalled();
        });
    });
    it('should clear logList when clearLogs is called', () => {
        service.logList = [{ message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true }];
        service.clearLogs();
        expect(service.logList).toEqual([]);
    });
    it('should clear msgList when disconnect is called', () => {
        service.msgList = [{ message: 'Test Message', userName: 'test-user', sentTime: '12:00', isServerMessage: true }];
        service.disconnect();
        expect(service.msgList).toEqual([]);
        expect(service.isConfigured).toBeFalse();
    });
    it('should return a message based on attackData', () => {
        const attackData = { success: true, attackerDice: 1, defenderDice: 2 };
        const result = service.attackResultMessage(attackData);
        expect(result).toEqual(
            LogMessage.DiceRollAttack +
                attackData.attackerDice +
                LogMessage.DiceRollDefense +
                attackData.defenderDice +
                ' = ' +
                (attackData.attackerDice - attackData.defenderDice),
        );
    });
    it('should return a message based on attackData with debuff', () => {
        const attackData = { success: true, attackerDice: 1, defenderDice: 2, attackerDebuff: 2, defenderDebuff: 2 };
        const result = service.attackResultMessage(attackData);
        expect(result).toEqual(
            LogMessage.DiceRollAttack +
                attackData.attackerDice +
                '' +
                LogMessage.IceDebuffAttacker +
                LogMessage.DiceRollDefense +
                +attackData.defenderDice +
                '' +
                LogMessage.IceDebuffDefender +
                ' = ' +
                (attackData.attackerDice - attackData.defenderDice - attackData.attackerDebuff + attackData.defenderDebuff),
        );
    });
    it('should return end game message based on characterList', () => {
        const characterList = [MOCK_CHARACTER_1, MOCK_CHARACTER_2];
        const sentTime = '12:00';
        service.sendEndGameMessage(characterList, sentTime);
        let message = LogMessage.GameEnd + LogMessage.PlayerRemaining;
        for (const character of characterList) {
            message += '• ' + character.name + '\n';
        }
        message += LogMessage.GameEndThanks;
        expect(service.logList[0].message).toEqual(message);
    });

    describe('itemUrlToString', () => {
        it('should return the correct French name for LightSaber', () => {
            const result = service.itemUrlToString(ItemType.LightSaber);
            expect(result).toEqual(ItemInFrench.LightSaber);
        });

        it('should return the correct French name for Helmet', () => {
            const result = service.itemUrlToString(ItemType.Helmet);
            expect(result).toEqual(ItemInFrench.Helmet);
        });

        it('should return the correct French name for JetPack', () => {
            const result = service.itemUrlToString(ItemType.JetPack);
            expect(result).toEqual(ItemInFrench.JetPack);
        });

        it('should return the correct French name for HoverBoard', () => {
            const result = service.itemUrlToString(ItemType.HoverBoard);
            expect(result).toEqual(ItemInFrench.HoverBoard);
        });

        it('should return the correct French name for RayGun', () => {
            const result = service.itemUrlToString(ItemType.RayGun);
            expect(result).toEqual(ItemInFrench.RayGun);
        });

        it('should return the correct French name for IceSkates', () => {
            const result = service.itemUrlToString(ItemType.IceSkates);
            expect(result).toEqual(ItemInFrench.IceSkates);
        });

        it('should return an empty string for an unknown item', () => {
            const result = service.itemUrlToString('unknown-item');
            expect(result).toEqual('');
        });
    });
});
