import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { MOCK_CHARACTER_4, MOCK_CHARACTER_5 } from '@app/mocks/mock-character';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { TileInfosService } from '@app/services/tile-infos-service/tile-infos.service';
import { GamePageService } from './game-page.service';
import { TileType } from '@common/const-tile';

describe('GamePageService', () => {
    let service: GamePageService;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;
    let chatAndLogsServiceSpy: jasmine.SpyObj<ChatAndLogsSocketService>;
    let gameDataServiceSpy: jasmine.SpyObj<GameDataService>;
    let routerSpy: jasmine.SpyObj<Router>;

    const mockSetTile = jasmine.createSpy('setTile');
    const mockSetCharacter = jasmine.createSpy('setCharacter');
    const mockTileSignal = jasmine.createSpyObj('WritableSignal<Tile | null>', ['subscribe', 'set']);
    mockTileSignal.set = mockSetTile;
    const mockCharacterSignal = jasmine.createSpyObj('WritableSignal<Character | null>', ['subscribe', 'set']);
    mockCharacterSignal.set = mockSetCharacter;
    const tileInfosMock: TileInfosService = {
        tile: mockTileSignal,
        character: mockCharacterSignal,
    } as TileInfosService;

    beforeEach(() => {
        spyOnProperty(history, 'state').and.returnValue({
            gameMap: {
                mapGrid: [
                    [{ tileType: 'Ground' }, { tileType: 'Water' }], // x = 0
                    [{ tileType: 'Grass' }, { tileType: 'Sand' }], // x = 1
                ],
            },
            character: MOCK_CHARACTER_4,
            characterList: [MOCK_CHARACTER_4, MOCK_CHARACTER_5],
            accessCode: 'test-access-code',
        });

        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['initialize', 'leftClick', 'drawEverythingFront', 'drawEverythingBack']);
        chatAndLogsServiceSpy = jasmine.createSpyObj('ChatAndLogsSocketService', ['clearLogs', 'disconnect']);
        gameDataServiceSpy = jasmine.createSpyObj('GameDataService', ['initialize', 'disconnect']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        let _activePlayerID = MOCK_CHARACTER_4.id;
        Object.defineProperty(gameDataServiceSpy, 'activePlayerID', {
            get: () => _activePlayerID,
            set: (value) => {
                _activePlayerID = value;
            },
        });

        gameDataServiceSpy.playerCharacter = MOCK_CHARACTER_4;
        gameDataServiceSpy.gameMap = history.state.gameMap;
        gameDataServiceSpy.characterList = history.state.characterList;

        TestBed.configureTestingModule({
            providers: [
                GamePageService,
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: ChatAndLogsSocketService, useValue: chatAndLogsServiceSpy },
                { provide: GameDataService, useValue: gameDataServiceSpy },
                { provide: Router, useValue: routerSpy },
                { provide: TileInfosService, useValue: tileInfosMock },
            ],
        });
        service = TestBed.inject(GamePageService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('initialize', () => {
        it('should initialize services and clear logs', () => {
            service.initialize();

            expect(gameDataServiceSpy.initialize).toHaveBeenCalledWith(
                history.state.gameMap,
                history.state.character,
                history.state.characterList,
                history.state.accessCode,
            );
            expect(inGameServiceSpy.initialize).toHaveBeenCalled();
            expect(chatAndLogsServiceSpy.clearLogs).toHaveBeenCalled();
        });
    });

    describe('handleLeftClick', () => {
        it('should call leftClick on inGameService with the correct coordinate', () => {
            const coordinate: Coordinate = { x: 1, y: 1 };
            service.handleLeftClick(coordinate);

            expect(inGameServiceSpy.leftClick).toHaveBeenCalledWith(coordinate);
        });
    });

    

    it('should draw everything back on inGameService when window is resized', () => {
        service.onResize();
        expect(inGameServiceSpy.drawEverythingBack).toHaveBeenCalled();
    });

    describe('handleMouseHover', () => {
        it('should call drawEverythingFront on inGameService with the correct coordinate', () => {
            const coordinate: Coordinate = { x: 2, y: 2 };
            service.handleMouseHover(coordinate);

            expect(inGameServiceSpy.drawEverythingFront).toHaveBeenCalledWith(coordinate);
        });
    });

    describe('disconnect', () => {
        it('should disconnect services and navigate to home', () => {
            service.disconnect();

            expect(gameDataServiceSpy.disconnect).toHaveBeenCalled();
            expect(chatAndLogsServiceSpy.disconnect).toHaveBeenCalled();
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
        });
    });

    describe('statToArray', () => {
        it('should return an array of the specified length', () => {
            const length = 5;
            const result = service.statToArray(length);

            expect(result.length).toBe(length);
        });
    });

    describe('handleRightClick', () => {
        it('should set tile and character when activePlayerID matches playerCharacter.id and character is found', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const mockTile = { tileType: TileType.Ground, tileCoord: { x: 1, y: 1 }, tileUrl: '' };
            const mockCharacter = {...MOCK_CHARACTER_4, position: { x: 0, y: 0 }};

            gameDataServiceSpy.gameMap.mapGrid[0][0] = mockTile;
            gameDataServiceSpy.characterList = [mockCharacter];
            gameDataServiceSpy.activePlayerID = MOCK_CHARACTER_4.id;

            service.handleRightClick(coordinate);

            expect(mockSetTile).toHaveBeenCalledWith(mockTile);
            expect(mockSetCharacter).toHaveBeenCalledWith(mockCharacter);
        });

        it('should set tile and character to null when activePlayerID matches playerCharacter.id and no character is found', () => {
            const coordinate: Coordinate = { x: 1, y: 1 };
            const mockTile = { tileType: TileType.Ground, tileCoord: { x: 1, y: 1 }, tileUrl: '' };

            gameDataServiceSpy.gameMap.mapGrid[1][1] = mockTile;
            gameDataServiceSpy.characterList = [];
            gameDataServiceSpy.activePlayerID = MOCK_CHARACTER_4.id;

            service.handleRightClick(coordinate);

            expect(mockSetTile).toHaveBeenCalledWith(mockTile);
            expect(mockSetCharacter).toHaveBeenCalledWith(null);
        });

        it('should not set tile or character when activePlayerID does not match playerCharacter.id', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            gameDataServiceSpy.activePlayerID = 'some-other-id';

            service.handleRightClick(coordinate);

            expect(mockSetTile).not.toHaveBeenCalled();
            expect(mockSetCharacter).not.toHaveBeenCalled();
        });
    });
});
