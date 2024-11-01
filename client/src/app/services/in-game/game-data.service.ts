import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { Tile } from '@common/tile';

@Injectable({
    providedIn: 'root',
})
export class GameDataService {
    private _gameMap: GameMap;
    private _accessCode: string;
    private _playerCharacter: Character;
    private _characterList: Character[];
    private _serverCountDown: number;

    private _possibleMoves: Map<Tile, { cost: number; path: Coordinate[] }>;

    // Combat
    private _fleeAttemptRemaining: number;
    private _inCombat: boolean;
    private _myTurn: boolean;
    private _isActivePlayer: boolean;
    private _opponentCharacter: Character;

    constructor(private _socketClientService: SocketClientService) {}

    get gameMap(): GameMap {
        return this._gameMap;
    }

    get isActivePlayer(): boolean {
        return this._isActivePlayer;
    }

    get playerCharacter(): Character {
        return this._playerCharacter;
    }

    get characterList(): Character[] {
        return this._characterList;
    }

    get accessCode(): string {
        return this._accessCode;
    }

    get possibleMoves(): Map<Tile, { cost: number; path: Coordinate[] }> {
        return this._possibleMoves;
    }

    get socketClientService(): SocketClientService {
        return this._socketClientService;
    }

    get serverCountDown(): number {
        return this._serverCountDown;
    }

    get fleeAttemptRemaining(): number {
        return this._fleeAttemptRemaining;
    }

    get inCombat(): boolean {
        return this._inCombat;
    }

    // TODO : faire une autre var pour tour de jeu
    get myTurn(): boolean {
        return this._myTurn;
    }

    get opponentCharacter(): Character {
        return this._opponentCharacter;
    }

    set gameMap(gameMap: GameMap) {
        this._gameMap = gameMap;
    }

    set possibleMoves(possibleMoves: Map<Tile, { cost: number; path: Coordinate[] }>) {
        this._possibleMoves = possibleMoves;
    }

    set playerCharacter(playerCharacter: Character) {
        this._playerCharacter = playerCharacter;
    }

    set characterList(characterList: Character[]) {
        this._characterList = characterList;
    }

    set accessCode(accessCode: string) {
        this._accessCode = accessCode;
    }

    set fleeAttemptRemaining(fleeAttemptRemaining: number) {
        this._fleeAttemptRemaining = fleeAttemptRemaining;
    }

    set inCombat(inCombat: boolean) {
        this._inCombat = inCombat;
    }

    set myTurn(myTurn: boolean) {
        this._myTurn = myTurn;
    }

    set opponentCharacter(opponentCharacter: Character) {
        this._opponentCharacter = opponentCharacter;
    }

    set serverCountDown(serverCountDown: number) {
        this._serverCountDown = serverCountDown;
    }

    set isActivePlayer(isActivePlayer: boolean) {
        this._isActivePlayer = isActivePlayer;
    }

    initialize(gameMap: GameMap, playerCharacter: Character, characterList: Character[], accessCode: string) {
        this.gameMap = gameMap;
        this.playerCharacter = playerCharacter;
        this.accessCode = accessCode;
        this.characterList = characterList;
        // this.configureBaseSocketFeatures();
    }

    disconnect() {
        this._socketClientService.disconnect();

        this._gameMap = {} as GameMap;
        this._playerCharacter = {} as Character;
        this._characterList = [];
        this._accessCode = '';
        this._fleeAttemptRemaining = 0;
        this._inCombat = false;
        this._myTurn = false;
        this._opponentCharacter = {} as Character;
    }

    configureBaseSocketFeatures() {
        this._socketClientService.on(SocketEvent.PlayerList, (characterList: Character[]) => {
            console.log('PlayerList', characterList);
            this.characterList = characterList;
        });
    }
}
