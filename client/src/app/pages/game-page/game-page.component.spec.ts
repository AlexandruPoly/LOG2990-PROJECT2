import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NavigationStart, Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_3 } from '@app/mocks/mock-character';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { Subject } from 'rxjs';
import { Socket } from 'socket.io-client';
import { ConstRoutes } from 'src/const/const-router';
import { GamePageComponent } from './game-page.component';

describe('GamePageComponent', () => {
    let component: GamePageComponent;
    let fixture: ComponentFixture<GamePageComponent>;
    let mockGamePageService: jasmine.SpyObj<GamePageService>;
    let mockInGameService: jasmine.SpyObj<InGameService>;
    let mockGameDataService: Partial<GameDataService>;
    let mockRouter: jasmine.SpyObj<Router>;
    let mockSocketClientService: jasmine.SpyObj<SocketClientService>;
    let mockChatAndLogsSocketService: jasmine.SpyObj<ChatAndLogsSocketService>;
    let routerEventsSubject: Subject<NavigationStart>;

    beforeEach(async () => {
        routerEventsSubject = new Subject<NavigationStart>();

        mockGamePageService = jasmine.createSpyObj('GamePageService', [
            'initialize',
            'disconnect',
            'statToArray',
            'handleLeftClick',
            'handleRightClick',
            'handleLeftEnter',
            'handleRightEnter',
            'handleMouseUp',
            'handleMouseHover',
            'handleMouseLeave',
            'onResize',
        ]);
        mockInGameService = jasmine.createSpyObj('InGameService', ['endTurn', 'forfeitGame', 'cancelForfeit', 'performAction']);
        mockGameDataService = {
            playerWon: MOCK_CHARACTER_1,
            attackerDice: 4,
            defenderDice: 6,
            gameMap: MOCK_GAME_1,
            playerCharacter: MOCK_CHARACTER_1,
            accessCode: '1234',
            characterList: [MOCK_CHARACTER_1, MOCK_CHARACTER_2],
            exitedPlayers: [MOCK_CHARACTER_3],
            opponentCharacter: MOCK_CHARACTER_2,
            inCombat: false,
            myTurn: false,
            serverCountDown: 0,
            isActivePlayer: false,
            showForfeitConfirm: false,
            possibleActionTab: [],
            isPerformingAction: false,
            activePlayerID: MOCK_CHARACTER_1.id,
        };
        mockRouter = jasmine.createSpyObj('Router', ['navigate'], {
            events: routerEventsSubject.asObservable(),
        });
        mockSocketClientService = jasmine.createSpyObj('SocketClientService', ['on', 'emit', 'off']);
        const mockSocket: Partial<Socket> = jasmine.createSpyObj('socket', ['on', 'emit', 'off']);
        mockSocketClientService.socket = mockSocket as Socket;
        mockChatAndLogsSocketService = jasmine.createSpyObj('ChatAndLogsSocketService', ['configureBaseSocketFeatures']);

        await TestBed.configureTestingModule({
            imports: [GamePageComponent, NoopAnimationsModule],
            providers: [
                { provide: GamePageService, useValue: mockGamePageService },
                { provide: InGameService, useValue: mockInGameService },
                { provide: GameDataService, useValue: mockGameDataService },
                { provide: Router, useValue: mockRouter },
                { provide: SocketClientService, useValue: mockSocketClientService },
                { provide: ChatAndLogsSocketService, useValue: mockChatAndLogsSocketService },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(GamePageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the GamePageComponent', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize gamePageService on ngOnInit', () => {
        component.ngOnInit();
        expect(mockGamePageService.initialize).toHaveBeenCalled();
    });
    it('should call gamePageService.disconnect when navigating away from stats', () => {
        const mockUrl = '/some-other-url';

        routerEventsSubject.next(new NavigationStart(1, mockUrl));

        expect(mockGamePageService.disconnect).toHaveBeenCalled();
    });
    it('should not call gamePageService.disconnect when navigating to stats', () => {
        routerEventsSubject.next(new NavigationStart(1, ConstRoutes.Stats));

        expect(mockGamePageService.disconnect).not.toHaveBeenCalled();
    });
    it('should unsubscribe routerSubscription on ngOnDestroy', () => {
        const unsubscribeSpy = spyOn(component['routerSubscription'], 'unsubscribe');
        component.ngOnDestroy();
        expect(unsubscribeSpy).toHaveBeenCalled();
    });
    it('should call statToArray from gamePageService', () => {
        const STAT = 3;
        const ARRAY: number[] = [1, 2, STAT];
        mockGamePageService.statToArray.and.returnValue(ARRAY);
        const result = component.statToArray(STAT);
        expect(mockGamePageService.statToArray).toHaveBeenCalledWith(STAT);
        expect(result).toEqual(ARRAY);
    });

    it('should call endTurn from inGameService', () => {
        component.endTurn();
        expect(mockInGameService.endTurn).toHaveBeenCalled();
    });

    it('should handle left click', () => {
        const coordinate: Coordinate = { x: 1, y: 1 };
        component.onLeftClick(coordinate);
        expect(mockGamePageService.handleLeftClick).toHaveBeenCalledWith(coordinate);
    });

    it('should handle right click', () => {
        const coordinate: Coordinate = { x: 2, y: 2 };
        component.onRightClick(coordinate);
        expect(mockGamePageService.handleRightClick).toHaveBeenCalledWith(coordinate);
    });

    it('should handle mouse hover', () => {
        const coordinate: Coordinate = { x: 6, y: 6 };
        component.onMouseHover(coordinate);
        expect(mockGamePageService.handleMouseHover).toHaveBeenCalledWith(coordinate);
    });

    it('should call forfeitGame from inGameService', () => {
        component.forfeitGame();
        expect(mockInGameService.forfeitGame).toHaveBeenCalled();
    });

    it('should call cancelForfeit from inGameService', () => {
        component.onCancel();
        expect(mockInGameService.cancelForfeit).toHaveBeenCalled();
    });

    it('should call performAction from inGameService', () => {
        component.performAction();

        expect(mockInGameService.performAction).toHaveBeenCalled();
    });

    it('should get properties from gameDataService', () => {
        const mockCharacter: Character = MOCK_CHARACTER_1;
        const mockGameMap: GameMap = MOCK_GAME_1;
        const mockExitedPlayers: Character[] = [MOCK_CHARACTER_2];
        const ATTACKER_DICE = 2;
        const DEFENDER_DICE = 3;
        const SERVER_COUNTDOWN = 30;
        const ACCESS_CODE = '4321';

        mockGameDataService.playerWon = mockCharacter;
        mockGameDataService.attackerDice = ATTACKER_DICE;
        mockGameDataService.defenderDice = DEFENDER_DICE;
        mockGameDataService.gameMap = mockGameMap;
        mockGameDataService.playerCharacter = mockCharacter;
        mockGameDataService.accessCode = ACCESS_CODE;
        mockGameDataService.characterList = [mockCharacter];
        mockGameDataService.exitedPlayers = mockExitedPlayers;
        mockGameDataService.opponentCharacter = mockCharacter;
        mockGameDataService.inCombat = true;
        mockGameDataService.myTurn = true;
        mockGameDataService.serverCountDown = SERVER_COUNTDOWN;
        mockGameDataService.isActivePlayer = true;
        mockGameDataService.showForfeitConfirm = true;
        mockGameDataService.possibleActionTab = [{ x: 1, y: 1 }];
        mockGameDataService.isPerformingAction = true;
        mockGameDataService.activePlayerID = mockCharacter.id;
        // Test getters
        expect(component.playerWon).toEqual(mockCharacter);
        expect(component.attackerDice).toEqual(ATTACKER_DICE);
        expect(component.defenderDice).toEqual(DEFENDER_DICE);
        expect(component.gameMap).toEqual(mockGameMap);
        expect(component.playerCharacter).toEqual(mockCharacter);
        expect(component.accessCode).toEqual(ACCESS_CODE);
        expect(component.characterList).toEqual([mockCharacter]);
        expect(component.exitedPlayers).toEqual(mockExitedPlayers);
        expect(component.opponentCharacter).toEqual(mockCharacter);
        expect(component.inCombat).toBeTrue();
        expect(component.myTurn).toBeTrue();
        expect(component.countDown).toEqual(SERVER_COUNTDOWN);
        expect(component.isActivePlayer).toBeTrue();
        expect(component.showForfeitConfirm).toBeTrue();
        expect(component.possibleActionTab).toEqual([{ x: 1, y: 1 }]);
        expect(component.isPerformingAction).toBeTrue();
        expect(component.activePlayerId).toEqual(mockCharacter.id);
    });

    it('should return the active player character when activePlayerId matches a character in characterList', () => {
        const result = component.playerTurn();

        expect(result).toEqual(MOCK_CHARACTER_1);
    });

    it('should return undefined when activePlayerId does not match a character in characterList', () => {
        mockGameDataService.activePlayerID = 'invalid-id';
        const result = component.playerTurn();

        expect(result).toEqual({} as Character);
    });

    it('should call gamePageService.onResize when window is resized', () => {
        window.dispatchEvent(new Event('resize'));
        expect(mockGamePageService.onResize).toHaveBeenCalled();
    });

    it('should call gamePageService.onResize when document visibility changes to visible', () => {
        Object.defineProperty(document, 'visibilityState', { value: 'visible', writable: true });
        document.dispatchEvent(new Event('visibilitychange'));
        expect(mockGamePageService.onResize).toHaveBeenCalled();
    });

    it('should call navigate Home on quitGame()', () => {
        component.quitGame();
        expect(mockRouter.navigate).toHaveBeenCalled();
    });
});
