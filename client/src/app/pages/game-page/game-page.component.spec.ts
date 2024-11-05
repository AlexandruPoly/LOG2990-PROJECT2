import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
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
import { ExitedPlayers } from '@common/exited-players';
import { Socket } from 'socket.io-client';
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

    beforeEach(async () => {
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
            isActionLeft: false,
        };
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);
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

    it('should disconnect gamePageService on ngOnDestroy', () => {
        component.ngOnDestroy();
        expect(mockGamePageService.disconnect).toHaveBeenCalled();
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

    it('should handle left enter', () => {
        const coordinate: Coordinate = { x: 3, y: 3 };
        component.onLeftEnter(coordinate);
        expect(mockGamePageService.handleLeftEnter).toHaveBeenCalledWith(coordinate);
    });

    it('should handle right enter', () => {
        const coordinate: Coordinate = { x: 4, y: 4 };
        component.onRightEnter(coordinate);
        expect(mockGamePageService.handleRightEnter).toHaveBeenCalledWith(coordinate);
    });

    it('should handle mouse up', () => {
        const coordinate: Coordinate = { x: 5, y: 5 };
        component.onMouseUp(coordinate);
        expect(mockGamePageService.handleMouseUp).toHaveBeenCalledWith(coordinate);
    });

    it('should handle mouse hover', () => {
        const coordinate: Coordinate = { x: 6, y: 6 };
        component.onMouseHover(coordinate);
        expect(mockGamePageService.handleMouseHover).toHaveBeenCalledWith(coordinate);
    });

    it('should handle mouse leave', () => {
        component.onMouseLeave();
        expect(mockGamePageService.handleMouseLeave).toHaveBeenCalled();
    });

    it('should call forfeitGame from inGameService', () => {
        component.forfeitGame();
        expect(mockInGameService.forfeitGame).toHaveBeenCalled();
    });

    it('should call cancelForfeit from inGameService', () => {
        component.onCancel();
        expect(mockInGameService.cancelForfeit).toHaveBeenCalled();
    });

    it('should navigate to home on confirm', () => {
        component.onConfirm();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should call performAction from inGameService', () => {
        component.performAction();
        expect(mockInGameService.performAction).toHaveBeenCalled();
    });

    it('should get properties from gameDataService', () => {
        const mockCharacter: Character = MOCK_CHARACTER_1;
        const mockGameMap: GameMap = MOCK_GAME_1;
        const mockExitedPlayers: ExitedPlayers[] = [
            { id: MOCK_CHARACTER_2.id, name: MOCK_CHARACTER_2.name, gamesWon: MOCK_CHARACTER_2.gamesWon, isAdmin: MOCK_CHARACTER_2.isAdmin },
        ];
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
        mockGameDataService.isActionLeft = true;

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
        expect(component.isActionLeft).toBeTrue();
    });
});
