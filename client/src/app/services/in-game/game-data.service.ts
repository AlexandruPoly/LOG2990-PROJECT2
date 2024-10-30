import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { Character } from '@common/character';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

@Injectable({
    providedIn: 'root',
})

export class GameDataService {
    constructor(
        private _socketClientService: SocketClientService,
    ) {}

    private _gameMap: GameMap;
    private _accessCode: string;
    private _playerCharacter: Character;
    private _characterList: Character[];

    //Combat
    private _fleeAttemptRemaining: number;
    private _inCombat: boolean;
    private _myTurn: boolean;
    private _opponentCharacter: Character;


    set gameMap(gameMap: GameMap) {
        this._gameMap = gameMap;
    }

    get gameMap(): GameMap {
        return this._gameMap;
    }

    set playerCharacter(playerCharacter: Character) {
        this._playerCharacter = playerCharacter;
    }

    get playerCharacter(): Character {
        return this._playerCharacter;
    }

    set characterList(characterList: Character[]) {
        this._characterList = characterList;
    }

    get characterList(): Character[] {
        return this._characterList;
    }

    set accessCode(accessCode: string) {
        this._accessCode = accessCode;
    }

    get accessCode(): string {
        return this._accessCode;
    }

    get socketClientService(): SocketClientService {
        return this._socketClientService;
    }

    //Combat
    set fleeAttemptRemaining(fleeAttemptRemaining: number) {
        this._fleeAttemptRemaining = fleeAttemptRemaining;
    }

    get fleeAttemptRemaining(): number {
        return this._fleeAttemptRemaining;
    }

    set inCombat(inCombat: boolean) {
        this._inCombat = inCombat;
    }

    get inCombat(): boolean {
        return this._inCombat;
    }

    set myTurn(myTurn: boolean) {
        this._myTurn = myTurn;
    }

    get myTurn(): boolean {
        return this._myTurn;
    }

    set opponentCharacter(opponentCharacter: Character) {
        this._opponentCharacter = opponentCharacter;
    }

    get opponentCharacter(): Character {
        return this._opponentCharacter;
    }

    initialize(gameMap: GameMap, playerCharacter: Character, characterList: Character[], accessCode: string) {
        this._socketClientService.connect();

        this.gameMap = gameMap;
        this.playerCharacter = playerCharacter;
        this.characterList = characterList;
        this.accessCode = accessCode;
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

}