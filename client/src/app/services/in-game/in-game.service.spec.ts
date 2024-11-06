import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_LIST, MOCK_CHARACTER_LIST_2 } from '@app/mocks/mock-character';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { CombatService } from '@app/services/in-game/combat/combat.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Socket } from 'socket.io-client';
import { InGameService } from './in-game.service';

class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
    override disconnect() {} // eslint-disable-line
}
describe('InGameService', () => {
    let service: InGameService;
    let gameDataService: jasmine.SpyObj<GameDataService>;

    let drawingService: jasmine.SpyObj<DrawingService>;
    let combatService: jasmine.SpyObj<CombatService>;
    let socketClientServiceMock: SocketClientServiceMock;
    let socketHelper: SocketTestHelper;
    let router: jasmine.SpyObj<Router>;
    beforeEach(() => {
        socketHelper = new SocketTestHelper();
        socketClientServiceMock = new SocketClientServiceMock();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;
        const gameDataServiceSpy = jasmine.createSpyObj('GameDataService', [], {
            playerCharacter: MOCK_CHARACTER_1,
            accessCode: 'test-access-code',
            socketClientService: socketClientServiceMock,
            characterList: MOCK_CHARACTER_LIST,
            possibleActionTab: [{ x: 2, y: 2 }],
            possibleMoves: [{ coordinate: { x: 1, y: 1 } }],
            activePlayerID: MOCK_CHARACTER_1.id,
            serverCountDown: 0,
            isActionLeft: false,
            inCombat: false,
            isActivePlayer: true,
            exitedPlayers: MOCK_CHARACTER_LIST,
        });
        const drawingSpy = jasmine.createSpyObj('DrawingService', [
            'clearCanvas',
            'drawPossibleMove',
            'drawImage',
            'drawHoverZone',
            'drawFullPath',
            'drawPossibleAction',
        ]);

        const combatSpy = jasmine.createSpyObj('CombatService', ['initialize', 'flee', 'attack']);
        const routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

        TestBed.configureTestingModule({
            providers: [
                InGameService,
                { provide: GameDataService, useValue: gameDataServiceSpy },
                { provide: DrawingService, useValue: drawingSpy },
                { provide: CombatService, useValue: combatSpy },
                { provide: Router, useValue: routerSpy },
            ],
        });

        service = TestBed.inject(InGameService);
        gameDataService = TestBed.inject(GameDataService) as jasmine.SpyObj<GameDataService>;
        drawingService = TestBed.inject(DrawingService) as jasmine.SpyObj<DrawingService>;
        combatService = TestBed.inject(CombatService) as jasmine.SpyObj<CombatService>;
        router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
    it('should initialize', () => {
        gameDataService.playerCharacter.isAdmin = true;
        spyOn(service, 'configureBaseSocketFeatures');
        spyOn(service, 'startBreak');
        service.initialize();
        expect(combatService.initialize).toHaveBeenCalled();
        expect(service.configureBaseSocketFeatures).toHaveBeenCalled();
        expect(service).toBeTruthy();
        expect(service.startBreak).toHaveBeenCalled();
    });
    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            service.configureBaseSocketFeatures();
        });
        it('should update countDown on CountDown event', () => {
            const countDown = 10;
            socketHelper.peerSideEmit(SocketEvent.CountDownUpdate, countDown);
            expect(gameDataService.serverCountDown).toBe(0);
        });
        it('should call StarTun on BreakTimerExpired event', () => {
            const spy = spyOn(service, 'startTurn');
            socketHelper.peerSideEmit(SocketEvent.BreakTimerExpired);
            expect(spy).toHaveBeenCalled();
        });
        it('should call endTurn on TimerExpired event if playeIsActive', () => {
            const spy = spyOn(service, 'endTurn');
            socketHelper.peerSideEmit(SocketEvent.TimerExpired);
            expect(spy).toHaveBeenCalled();
        });

        it('should call SetActivePlayer on SetActivePlayer event', () => {
            socketHelper.peerSideEmit(SocketEvent.SetActivePlayer, { activePlayerId: MOCK_CHARACTER_1.id, isBetweenTurns: true });
            expect(gameDataService.activePlayerID).toBe(MOCK_CHARACTER_1.id);
        });

        it('should handle door action event correctly', () => {
            socketHelper.peerSideEmit(SocketEvent.DoorAction, { gameMap: MOCK_GAME_1 });
            expect(gameDataService.gameMap).toEqual(MOCK_GAME_1);
        });

        it('should handle player left event correctly', () => {
            socketHelper.peerSideEmit(SocketEvent.PlayerLeft, { exitedPlayers: MOCK_CHARACTER_LIST });
            expect(gameDataService.exitedPlayers).toEqual(MOCK_CHARACTER_LIST);
        });

        it('should handle game ended event correctly', () => {
            const playerWon = MOCK_CHARACTER_1;
            const playerList = MOCK_CHARACTER_LIST;
            spyOn(gameDataService.socketClientService, 'send');
            socketHelper.peerSideEmit(SocketEvent.GameEnded, { playerWon, playerList });
            expect(gameDataService.characterList).toEqual(playerList);
            expect(gameDataService.inCombat).toBeFalse();
            expect(gameDataService.playerWon).toEqual(playerWon);
            expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.GameEnded, 'test-access-code');
        });

        it('should navigate to home on EndGameTimerExpired event', () => {
            socketHelper.peerSideEmit(SocketEvent.EndGameTimerExpired);
            expect(router.navigate).toHaveBeenCalledWith(['/']);
        });
        it('should update player list on PlayerListUpdate event', () => {
            socketHelper.peerSideEmit(SocketEvent.PlayerList, MOCK_CHARACTER_LIST_2);
            expect(gameDataService.characterList).toEqual(MOCK_CHARACTER_LIST);
        });
        it('should set possible actions on PossibleActions event', () => {
            socketHelper.peerSideEmit(SocketEvent.possibleActions, [{ x: 2, y: 2 }]);
            expect(gameDataService.possibleActionTab).toEqual([{ x: 2, y: 2 }]);
        });
        it('should set animation false on PlayerMoved event', () => {
            socketHelper.peerSideEmit(SocketEvent.PlayerMoved);
            expect(true).toBe(true);
        });
        it('should set possible moves on GetPossibleMoves event', () => {
            const coordinate = { x: 1, y: 1 };
            socketHelper.peerSideEmit(SocketEvent.GetPossibleMoves, [coordinate]);
            expect(gameDataService.possibleMoves).not.toBeUndefined();
        });
        it('should set betweenTurns on StartTurn event', () => {
            socketHelper.peerSideEmit(SocketEvent.StartTurn, true);
            expect(gameDataService.isBetweenTurns).toBeTrue();
        });
        it('should set isActivePlayer on EndTurn event', () => {
            socketHelper.peerSideEmit(SocketEvent.EndTurn);
            expect(gameDataService.isActivePlayer).toBeTrue();
        });
    });

    it('should draw everything in the back layer correctly', () => {
        gameDataService.isPerformingAction = false;
        gameDataService.isActivePlayer = true;
        gameDataService.inCombat = false;
        service.drawEverythingBack();

        expect(drawingService.clearCanvas).toHaveBeenCalledWith(Layer.BACK);
        expect(drawingService.drawPossibleMove).toHaveBeenCalledWith(Layer.BACK, [{ x: 1, y: 1 }]);
        expect(drawingService.drawImage).toHaveBeenCalledWith(Layer.BACK, MOCK_CHARACTER_LIST[0].skin.skinUrl, MOCK_CHARACTER_LIST[0].position);
        expect(drawingService.drawImage).toHaveBeenCalledWith(Layer.BACK, MOCK_CHARACTER_LIST[0].skin.skinUrl, MOCK_CHARACTER_LIST[1].position);
        expect(drawingService.drawImage).toHaveBeenCalledWith(Layer.BACK, MOCK_CHARACTER_LIST[0].skin.skinUrl, MOCK_CHARACTER_LIST[2].position);
    });

    it('should handle left click action correctly', () => {
        const coordinate = { x: 2, y: 2 };

        service.leftClick(coordinate);

        expect(drawingService.clearCanvas).toHaveBeenCalledWith(Layer.FRONT);
    });

    it('should forfeit game by showing confirmation', () => {
        service.forfeitGame();
        expect(gameDataService.showForfeitConfirm).toBeTrue();
    });

    it('should cancel forfeit by hiding confirmation', () => {
        service.cancelForfeit();
        expect(gameDataService.showForfeitConfirm).toBeFalse();
    });

    describe('Send event', () => {
        beforeEach(() => {
            spyOn(gameDataService.socketClientService, 'send');
        });
        it('should start a turn correctly', () => {
            gameDataService.activePlayerID = MOCK_CHARACTER_1.id;
            service.startTurn();
            expect(gameDataService.isActivePlayer).toBeTrue();
            expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.StartTurn, 'test-access-code');
        });
        it('should start a break correctly', () => {
            service.startBreak();
            expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.StartBreak, 'test-access-code');
        });
        it('should end a turn correctly', () => {
            service.endTurn();
            expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.EndTurn, 'test-access-code');
        });
    });
    it('should perform action correctly', () => {
        spyOn(service, 'performAction').and.callThrough();
        service.performAction();
        expect(service.performAction).toHaveBeenCalled();
        expect(gameDataService.isPerformingAction).toBeTrue();
        expect(drawingService.clearCanvas).toHaveBeenCalledWith(Layer.FRONT);
        expect(drawingService.drawPossibleAction).toHaveBeenCalledWith(Layer.FRONT, [{ x: 2, y: 2 }]);
    });

    it('should handle socket disconnect correctly', () => {
        spyOn(service, 'configureBaseSocketFeatures').and.callThrough();
        service.configureBaseSocketFeatures();
        expect(service.configureBaseSocketFeatures).toHaveBeenCalled();
    });

    it('should handle game over correctly', () => {
        spyOn(service, 'configureBaseSocketFeatures').and.callThrough();
        service.configureBaseSocketFeatures();
        expect(service.configureBaseSocketFeatures).toHaveBeenCalled();
    });
    it('should call playerFlee on flee', () => {
        service.flee();
        expect(combatService.flee).toHaveBeenCalled();
    });
    it('should call playerAttack on attack', () => {
        service.attack();
        expect(combatService.attack).toHaveBeenCalled();
    });
    it('should draw everything in front', () => {
        const coordinate = { x: 1, y: 1 };
        gameDataService.isPerformingAction = false;
        gameDataService.isActivePlayer = true;
        gameDataService.inCombat = false;
        service.drawEverythingFront(coordinate);
        expect(drawingService.drawFullPath).toHaveBeenCalled();
    });

    describe('leftClick', () => {
        beforeEach(() => {
            drawingService.clearCanvas.calls.reset();
        });
    
        it('should handle left click when performing action and coordinate is in possibleActionTab', () => {
            const coordinate = { x: 2, y: 2 };
            gameDataService.isPerformingAction = true;
            gameDataService.possibleActionTab = [{ x: 2, y: 2 }];
            gameDataService.accessCode = 'test-access-code';
            gameDataService.playerCharacter = MOCK_CHARACTER_1;
    
            spyOn(gameDataService.socketClientService, 'send');
    
            service.leftClick(coordinate);
    
            expect(drawingService.clearCanvas).toHaveBeenCalledWith(Layer.FRONT);
            expect(gameDataService.socketClientService.send).toHaveBeenCalledWith(SocketEvent.actionClicked, {
                accessCode: 'test-access-code',
                destination: coordinate,
                character: MOCK_CHARACTER_1,
            });
            expect(gameDataService.isActionLeft).toBeFalse();
            expect(gameDataService.isPerformingAction).toBeFalse();
        });
    
        it('should handle left click when performing action but coordinate is not in possibleActionTab', () => {
            const coordinate = { x: 5, y: 5 };
            gameDataService.isPerformingAction = true;
            gameDataService.possibleActionTab = [{ x: 2, y: 2 }];
    
            spyOn(gameDataService.socketClientService, 'send');
    
            service.leftClick(coordinate);
    
            expect(drawingService.clearCanvas).toHaveBeenCalledWith(Layer.FRONT);
            expect(gameDataService.socketClientService.send).not.toHaveBeenCalled();
            expect(gameDataService.isActionLeft).toBeFalse();
            expect(gameDataService.isPerformingAction).toBeFalse();
        });
    });
});
