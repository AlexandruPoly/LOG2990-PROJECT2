import { TestBed } from '@angular/core/testing';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Socket } from 'socket.io-client';
import { CombatService } from './combat.service';
import { AttackData } from '@common/attack-data';

class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
}
describe('CombatService', () => {
    let service: CombatService;
    let gameDataService: jasmine.SpyObj<GameDataService>;
    let socketClientServiceMock: SocketClientServiceMock;
    let socketHelper: SocketTestHelper;
    const MOCK_ATTACK_DATA: AttackData = {
        success: true,
        attackerDice: 3,
        defenderDice: 4,
    };

    beforeEach(async () => {
        socketClientServiceMock = new SocketClientServiceMock();
        socketHelper = new SocketTestHelper();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;
        gameDataService = jasmine.createSpyObj('GameDataService', [], {
            playerCharacter: MOCK_CHARACTER_1,
            accessCode: 'test-access-code',
            socketClientService: socketClientServiceMock,
        });
        await TestBed.configureTestingModule({
            providers: [CombatService, { provide: GameDataService, useValue: gameDataService }],
        }).compileComponents();
    });

    beforeEach(() => {
        service = TestBed.inject(CombatService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
    it('should initialize and set inCombat to false', () => {
        spyOn(service, 'configureBaseSocketFeatures');
        service.initialize();
        expect(service.configureBaseSocketFeatures).toHaveBeenCalled();
        expect(gameDataService.inCombat).toBeFalse();
    });
    it('should send PlayerAttack event on attack', () => {
        spyOn(gameDataService.socketClientService, 'send');
        service.attack();
        expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.PlayerAttack, 'test-access-code');
    });

    it('should send PlayerFlee event on flee', () => {
        spyOn(gameDataService.socketClientService, 'send');
        service.flee();
        expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.PlayerFlee, 'test-access-code');
    });

    it('should send CombatTimerExpired event on timeOutAttack if it is my turn', () => {
        gameDataService.myTurn = true;
        spyOn(gameDataService.socketClientService, 'send');
        service.timeOutAttack();
        expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.CombatTimerExpired, 'test-access-code');
    });

    it('should not send CombatTimerExpired event on timeOutAttack if it is not my turn', () => {
        gameDataService.myTurn = false;
        spyOn(gameDataService.socketClientService, 'send');
        service.timeOutAttack();
        expect(gameDataService.socketClientService.send).not.toHaveBeenCalled();
    });

    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            service.configureBaseSocketFeatures();
        });

        it('should handle CombatTimerExpired event', () => {
            spyOn(service, 'timeOutAttack');
            service.configureBaseSocketFeatures();
            socketHelper.peerSideEmit(SocketEvent.CombatTimerExpired);
            expect(service.timeOutAttack).toHaveBeenCalled();
        });
        it("should handle CombatStarted event and set player two as opponent if player's character is player one", () => {
            const data = { playerOne: MOCK_CHARACTER_1, playerTwo: MOCK_CHARACTER_2 };
            socketHelper.peerSideEmit(SocketEvent.CombatStarted, data);
            expect(gameDataService.isActivePlayer).toBeFalse();
            expect(gameDataService.inCombat).toBeTrue();
            expect(gameDataService.opponentCharacter).toEqual(data.playerTwo);
            expect(gameDataService.myTurn).toBeTrue();
        });
        it("should handle CombatStarted event and set player one as opponent if player's character is player two", () => {
            const data = { playerOne: MOCK_CHARACTER_2, playerTwo: MOCK_CHARACTER_1 };
            socketHelper.peerSideEmit(SocketEvent.CombatStarted, data);
            expect(gameDataService.isActivePlayer).toBeFalse();
            expect(gameDataService.inCombat).toBeTrue();
            expect(gameDataService.opponentCharacter).toEqual(data.playerOne);
            expect(gameDataService.myTurn).toBeFalse();
        });
        it('should handle PlayerAttacked event and set the opponent as the defender', () => {
            gameDataService.myTurn = true;
            const data = { attackData: MOCK_ATTACK_DATA, defender: MOCK_CHARACTER_2, attackerDice: 3, defenderDice: 4 };
            socketHelper.peerSideEmit(SocketEvent.PlayerAttacked, data);
            expect(gameDataService.opponentCharacter).toEqual(data.defender);
            expect(gameDataService.attackerDice).toBe(data.attackData.attackerDice);
            expect(gameDataService.defenderDice).toBe(data.attackData.defenderDice);
            expect(gameDataService.myTurn).toBeFalse();
        });
        it('should handle PlayerAttacked event and set the player as the defender', () => {
            gameDataService.myTurn = false;
            const data = { attackData: MOCK_ATTACK_DATA, defender: MOCK_CHARACTER_1, attacker: MOCK_CHARACTER_2 };
            socketHelper.peerSideEmit(SocketEvent.PlayerAttacked, data);
            expect(gameDataService.playerCharacter).toEqual(data.defender);
            expect(gameDataService.attackerDice).toBe(data.attackData.attackerDice);
            expect(gameDataService.defenderDice).toBe(data.attackData.defenderDice);
            expect(gameDataService.myTurn).toBeTrue();
        });
        it("should handle PlayerFailFlee event and set player's character as player one if it's the player's turn", () => {
            gameDataService.myTurn = true;
            const data = { playerOne: MOCK_CHARACTER_1 };
            socketHelper.peerSideEmit(SocketEvent.PlayerFailFlee, data);
            expect(gameDataService.playerCharacter).toEqual(data.playerOne);
            expect(gameDataService.myTurn).toBeFalse();
        });
        it("should handle PlayerFailFlee event and set opponent's character as player one if it's not player's turn", () => {
            gameDataService.myTurn = false;
            const data = { playerOne: MOCK_CHARACTER_1 };
            socketHelper.peerSideEmit(SocketEvent.PlayerFailFlee, data);
            expect(gameDataService.opponentCharacter).toEqual(data.playerOne);
            expect(gameDataService.myTurn).toBeTrue();
        });
        it("should handle CombatEnded event and set player's character as player one if it's the player's turn", () => {
            gameDataService.inCombat = true;
            gameDataService.myTurn = true;
            gameDataService.isActivePlayer = false;
            gameDataService.activePlayerID = MOCK_CHARACTER_1.id;
            const data = { playerOne: MOCK_CHARACTER_1, playerTwo: MOCK_CHARACTER_2 };
            socketHelper.peerSideEmit(SocketEvent.CombatEnded, data);
            expect(gameDataService.inCombat).toBeFalse();
            expect(gameDataService.playerCharacter).toEqual(data.playerOne);
            expect(gameDataService.isActivePlayer).toBeTrue();
        });
        it("should handle CombatEnded event and set player's character as player two if it's not player's turn", () => {
            console.log(gameDataService.playerCharacter);
            gameDataService.inCombat = true;
            gameDataService.myTurn = false;
            gameDataService.isActivePlayer = false;
            gameDataService.activePlayerID = MOCK_CHARACTER_2.id;
            const data = { playerOne: MOCK_CHARACTER_2, playerTwo: MOCK_CHARACTER_1 };
            socketHelper.peerSideEmit(SocketEvent.CombatEnded, data);
            expect(gameDataService.playerCharacter).toEqual(data.playerTwo);
            expect(gameDataService.isActivePlayer).toBeFalse();
        });
        it('should handle UpdatePlayerList event', () => {
            const data = { playerList: [MOCK_CHARACTER_1] };
            socketHelper.peerSideEmit(SocketEvent.UpdatePlayerList, data);
            expect(gameDataService.characterList).toEqual(data.playerList);
        });
    });
});
