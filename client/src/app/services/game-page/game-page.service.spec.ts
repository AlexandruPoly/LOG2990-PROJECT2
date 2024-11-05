import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { GamePageService } from './game-page.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { TileInfosService } from '@app/services/tile-infos-service/tile-infos.service';
import { Coordinate } from '@app/interfaces/coordinate';
import { MOCK_CHARACTER_4, MOCK_CHARACTER_5 } from '@app/mocks/mock-character';

describe('GamePageService', () => {
  let service: GamePageService;
  let inGameServiceSpy: jasmine.SpyObj<InGameService>;
  let chatAndLogsServiceSpy: jasmine.SpyObj<ChatAndLogsSocketService>;
  let gameDataServiceSpy: jasmine.SpyObj<GameDataService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let tileInfosMock: any;

  beforeEach(() => {
    spyOnProperty(history, 'state').and.returnValue({
      gameMap: {
        mapGrid: [
          [{ tileType: 'Ground' }, { tileType: 'Water' }], // x = 0
          [{ tileType: 'Grass' }, { tileType: 'Sand' }],   // x = 1
        ],
      },
      character: MOCK_CHARACTER_4,
      characterList: [MOCK_CHARACTER_4, MOCK_CHARACTER_5],
      accessCode: 'test-access-code',
    });

    inGameServiceSpy = jasmine.createSpyObj('InGameService', ['initialize', 'leftClick', 'drawEverythingFront']);
    chatAndLogsServiceSpy = jasmine.createSpyObj('ChatAndLogsSocketService', ['clearLogs', 'disconnect']);
    gameDataServiceSpy = jasmine.createSpyObj('GameDataService', ['initialize', 'disconnect']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    tileInfosMock = {
      tile: null,
      character: {
        set: jasmine.createSpy('set'),
      },
    };

    let _activePlayerID = 'player-id-1';
    Object.defineProperty(gameDataServiceSpy, 'activePlayerID', {
      get: () => _activePlayerID,
      set: (value) => { _activePlayerID = value; },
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

  describe('#initialize', () => {
    it('should initialize services and clear logs', () => {
      service.initialize();

      expect(gameDataServiceSpy.initialize).toHaveBeenCalledWith(
        history.state.gameMap,
        history.state.character,
        history.state.characterList,
        history.state.accessCode
      );
      expect(inGameServiceSpy.initialize).toHaveBeenCalled();
      expect(chatAndLogsServiceSpy.clearLogs).toHaveBeenCalled();
    });
  });

  describe('#handleLeftClick', () => {
    it('should call leftClick on inGameService with the correct coordinate', () => {
      const coordinate: Coordinate = { x: 1, y: 1 };
      service.handleLeftClick(coordinate);

      expect(inGameServiceSpy.leftClick).toHaveBeenCalledWith(coordinate);
    });
  });

  describe('#handleRightClick', () => {
    beforeEach(() => {
      tileInfosMock.tile = null;
      tileInfosMock.character.set.calls.reset();
    });

    it('should set tile and character info when active player matches player ID and character is found', () => {
      const coordinate: Coordinate = { x: 0, y: 0 };
      service.handleRightClick(coordinate);

      expect(tileInfosMock.tile).toEqual(gameDataServiceSpy.gameMap.mapGrid[coordinate.x][coordinate.y]);
      expect(tileInfosMock.character.set).toHaveBeenCalledWith(MOCK_CHARACTER_4);
    });

    it('should set character to null when character is not found at coordinate', () => {
      const coordinate: Coordinate = { x: 0, y: 1 };
      service.handleRightClick(coordinate);

      expect(tileInfosMock.tile).toEqual(gameDataServiceSpy.gameMap.mapGrid[coordinate.x][coordinate.y]);
      expect(tileInfosMock.character.set).toHaveBeenCalledWith(null);
    });

    it('should not set tile or character if active player ID does not match player character ID', () => {
      gameDataServiceSpy.activePlayerID = 'other-player-id';
      service.handleRightClick({ x: 0, y: 0 });

      expect(tileInfosMock.tile).toBeNull();
      expect(tileInfosMock.character.set).not.toHaveBeenCalled();
    });
  });

  describe('#handleMouseHover', () => {
    it('should call drawEverythingFront on inGameService with the correct coordinate', () => {
      const coordinate: Coordinate = { x: 2, y: 2 };
      service.handleMouseHover(coordinate);

      expect(inGameServiceSpy.drawEverythingFront).toHaveBeenCalledWith(coordinate);
    });
  });

  describe('#disconnect', () => {
    it('should disconnect services and navigate to home', () => {
      service.disconnect();

      expect(gameDataServiceSpy.disconnect).toHaveBeenCalled();
      expect(chatAndLogsServiceSpy.disconnect).toHaveBeenCalled();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
    });
  });

  describe('#statToArray', () => {
    it('should return an array of the specified length', () => {
      const length = 5;
      const result = service.statToArray(length);

      expect(result.length).toBe(length);
    });
  });
});
