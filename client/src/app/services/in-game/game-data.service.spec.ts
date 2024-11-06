import { TestBed } from '@angular/core/testing';
import { GameDataService } from './game-data.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { GameMap } from '@app/interfaces/game-map';
import { Character } from '@common/character';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Coordinate } from '@common/coordinate';
import { ExitedPlayers } from '@common/exited-players';

describe('GameDataService', () => {
    let service: GameDataService;
    let socketClientService: jasmine.SpyObj<SocketClientService>;

    beforeEach(() => {
        const spy = jasmine.createSpyObj('SocketClientService', ['disconnect']);
        TestBed.configureTestingModule({
            providers: [GameDataService, { provide: SocketClientService, useValue: spy }],
        });
        service = TestBed.inject(GameDataService);
        socketClientService = TestBed.inject(SocketClientService) as jasmine.SpyObj<SocketClientService>;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should initialize game data correctly', () => {
        const gameMap: GameMap = {} as GameMap;
        const playerCharacter: Character = {} as Character;
        const characterList: Character[] = [];
        const accessCode = 'testCode';

        service.initialize(gameMap, playerCharacter, characterList, accessCode);

        expect(service.gameMap).toBe(gameMap);
        expect(service.playerCharacter).toBe(playerCharacter);
        expect(service.characterList).toBe(characterList);
        expect(service.accessCode).toBe(accessCode);
        expect(service.possibleActionTab).toEqual([]);
        expect(service.defenderDice).toBe(1);
        expect(service.attackerDice).toBe(1);
    });

    it('should disconnect and reset game data correctly', () => {
        service.disconnect();

        expect(socketClientService.disconnect).toHaveBeenCalled();
        expect(service.gameMap).toEqual({} as GameMap);
        expect(service.playerCharacter).toEqual({} as Character);
        expect(service.characterList).toEqual([]);
        expect(service.accessCode).toBe('');
        expect(service.showForfeitConfirm).toBeFalse();
        expect(service.inCombat).toBeFalse();
        expect(service.myTurn).toBeFalse();
        expect(service.opponentCharacter).toEqual({} as Character);
        expect(service.exitedPlayers).toEqual([]);
        expect(service.playerWon).toBeUndefined();
    });

    it('should set and get gameMap correctly', () => {
        const gameMap: GameMap = {} as GameMap;
        service.gameMap = gameMap;
        expect(service.gameMap).toBe(gameMap);
    });

    it('should set and get activePlayerID correctly', () => {
        const activePlayerID = 'player1';
        service.activePlayerID = activePlayerID;
        expect(service.activePlayerID).toBe(activePlayerID);
    });

    it('should set and get possibleMoves correctly', () => {
        const possibleMoves: ReachableTileInfo[] = [];
        service.possibleMoves = possibleMoves;
        expect(service.possibleMoves).toBe(possibleMoves);
    });

    it('should set and get playerCharacter correctly', () => {
        const playerCharacter: Character = {} as Character;
        service.playerCharacter = playerCharacter;
        expect(service.playerCharacter).toBe(playerCharacter);
    });

    it('should set and get characterList correctly', () => {
        const characterList: Character[] = [];
        service.characterList = characterList;
        expect(service.characterList).toBe(characterList);
    });

    it('should set and get accessCode correctly', () => {
        const accessCode = 'testCode';
        service.accessCode = accessCode;
        expect(service.accessCode).toBe(accessCode);
    });

    it('should set and get inCombat correctly', () => {
        const inCombat = true;
        service.inCombat = inCombat;
        expect(service.inCombat).toBe(inCombat);
    });

    it('should set and get myTurn correctly', () => {
        const myTurn = true;
        service.myTurn = myTurn;
        expect(service.myTurn).toBe(myTurn);
    });

    it('should set and get attackerDice correctly', () => {
        const attackerDice = 3;
        service.attackerDice = attackerDice;
        expect(service.attackerDice).toBe(attackerDice);
    });

    it('should set and get defenderDice correctly', () => {
        const defenderDice = 2;
        service.defenderDice = defenderDice;
        expect(service.defenderDice).toBe(defenderDice);
    });

    it('should set and get opponentCharacter correctly', () => {
        const opponentCharacter: Character = {} as Character;
        service.opponentCharacter = opponentCharacter;
        expect(service.opponentCharacter).toBe(opponentCharacter);
    });

    it('should set and get serverCountDown correctly', () => {
        const serverCountDown = 10;
        service.serverCountDown = serverCountDown;
        expect(service.serverCountDown).toBe(serverCountDown);
    });

    it('should set and get isActivePlayer correctly', () => {
        const isActivePlayer = true;
        service.isActivePlayer = isActivePlayer;
        expect(service.isActivePlayer).toBe(isActivePlayer);
    });

    it('should set and get showForfeitConfirm correctly', () => {
        const showForfeitConfirm = true;
        service.showForfeitConfirm = showForfeitConfirm;
        expect(service.showForfeitConfirm).toBe(showForfeitConfirm);
    });

    it('should set and get possibleActionTab correctly', () => {
        const possibleActionTab: Coordinate[] = [];
        service.possibleActionTab = possibleActionTab;
        expect(service.possibleActionTab).toBe(possibleActionTab);
    });

    it('should set and get isPerformingAction correctly', () => {
        const isPerformingAction = true;
        service.isPerformingAction = isPerformingAction;
        expect(service.isPerformingAction).toBe(isPerformingAction);
    });

    it('should set and get isActionLeft correctly', () => {
        const isActionLeft = true;
        service.isActionLeft = isActionLeft;
        expect(service.isActionLeft).toBe(isActionLeft);
    });

    it('should set and get playerWon correctly', () => {
        const playerWon: Character = {} as Character;
        service.playerWon = playerWon;
        expect(service.playerWon).toBe(playerWon);
    });

    it('should set and get isBetweenTurns correctly', () => {
        const isBetweenTurns = true;
        service.isBetweenTurns = isBetweenTurns;
        expect(service.isBetweenTurns).toBe(isBetweenTurns);
    });

    it('should set and get exitedPlayers correctly', () => {
        const exitedPlayers: ExitedPlayers[] = [];
        service.exitedPlayers = exitedPlayers;
        expect(service.exitedPlayers).toBe(exitedPlayers);
    });

    it('should get socketClientService correctly', () => {
        expect(service.socketClientService).toBe(socketClientService);
    });
});
