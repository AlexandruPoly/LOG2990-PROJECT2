import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';
import { GameStats } from '@common/game-stats';
import { ReachableTileInfo } from '@common/reachable-tile-info';

@Injectable({
    providedIn: 'root',
})
export class GameDataService {
    private _gameMap: GameMap;
    private _accessCode: string;
    private _playerCharacter: Character;
    private _characterList: Character[];
    private _serverCountDown: number;
    private _possibleMoves: ReachableTileInfo[];
    private _activePlayerID: string;
    private _possibleActionTab: Coordinate[];
    private _exitedPlayers: Character[];
    private _playerWon?: Character;
    private _isDebugEnabled: boolean;
    private _gameStats?: GameStats;
    // Flags pour l'affichage
    private _showForfeitConfirm: boolean;
    private _isPerformingAction: boolean;
    private _isBetweenTurns: boolean;

    // Combat
    private _inCombat: boolean;
    private _myTurn: boolean;
    private _isActivePlayer: boolean;
    private _opponentCharacter: Character;
    private _attackerDice: number;
    private _defenderDice: number;

    constructor(private _socketClientService: SocketClientService) {}

    get isBetweenTurns(): boolean {
        return this._isBetweenTurns;
    }

    get playerWon(): Character | undefined {
        return this._playerWon;
    }

    get isPerformingAction(): boolean {
        return this._isPerformingAction;
    }
    get gameStats(): GameStats | undefined {
        return this._gameStats;
    }
    get possibleActionTab(): Coordinate[] {
        return this._possibleActionTab;
    }

    get showForfeitConfirm(): boolean {
        return this._showForfeitConfirm;
    }

    get activePlayerID(): string {
        return this._activePlayerID;
    }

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

    get possibleMoves(): ReachableTileInfo[] {
        return this._possibleMoves;
    }

    get socketClientService(): SocketClientService {
        return this._socketClientService;
    }

    get serverCountDown(): number {
        return this._serverCountDown;
    }

    get inCombat(): boolean {
        return this._inCombat;
    }

    get myTurn(): boolean {
        return this._myTurn;
    }

    get exitedPlayers(): Character[] {
        return this._exitedPlayers;
    }
    get opponentCharacter(): Character {
        return this._opponentCharacter;
    }

    get attackerDice(): number {
        return this._attackerDice;
    }

    get defenderDice(): number {
        return this._defenderDice;
    }

    get isDebugEnabled(): boolean {
        return this._isDebugEnabled;
    }

    set isDebugEnabled(isDebugEnabled: boolean) {
        this._isDebugEnabled = isDebugEnabled;
    }

    set gameMap(gameMap: GameMap) {
        this._gameMap = gameMap;
    }

    set activePlayerID(activePlayerID: string) {
        this._activePlayerID = activePlayerID;
    }

    set possibleMoves(possibleMoves: ReachableTileInfo[]) {
        this._possibleMoves = possibleMoves;
    }
    set gameStats(gameStats: GameStats | undefined) {
        this._gameStats = gameStats;
    }
    set playerCharacter(playerCharacter: Character) {
        this._playerCharacter = playerCharacter;
    }

    set characterList(characterList: Character[]) {
        this._characterList = characterList;
        for (const character of this._characterList) {
            if (character.id === this._playerCharacter.id) {
                this._playerCharacter = character;
            }
        }
    }

    set accessCode(accessCode: string) {
        this._accessCode = accessCode;
    }

    set inCombat(inCombat: boolean) {
        this._inCombat = inCombat;
    }

    set myTurn(myTurn: boolean) {
        this._myTurn = myTurn;
    }

    set attackerDice(attackerDice: number) {
        this._attackerDice = attackerDice;
    }

    set defenderDice(defenderDice: number) {
        this._defenderDice = defenderDice;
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

    set showForfeitConfirm(showForfeitConfirm: boolean) {
        this._showForfeitConfirm = showForfeitConfirm;
    }

    set possibleActionTab(possibleActionTab: Coordinate[]) {
        this._possibleActionTab = possibleActionTab;
    }

    set isPerformingAction(isPerformingAction: boolean) {
        this._isPerformingAction = isPerformingAction;
    }

    set playerWon(playerWon: Character | undefined) {
        this._playerWon = playerWon;
    }

    set isBetweenTurns(isBetweenTurns: boolean) {
        this._isBetweenTurns = isBetweenTurns;
    }

    set exitedPlayers(exitedPlayers: Character[]) {
        this._exitedPlayers = exitedPlayers;
    }

    initialize(gameMap: GameMap, playerCharacter: Character, characterList: Character[], accessCode: string) {
        this.gameMap = gameMap;
        this.playerCharacter = playerCharacter;
        this.accessCode = accessCode;
        this.characterList = characterList;
        this._possibleActionTab = [];
        this._possibleMoves = [];
        this._inCombat = false;
        this._defenderDice = 1;
        this._attackerDice = 1;
        this._isDebugEnabled = false;
    }
    disconnect() {
        this._socketClientService.disconnect();
        this._gameMap = {} as GameMap;
        this._playerCharacter = {} as Character;
        this._characterList = [];
        this._accessCode = '';
        this._showForfeitConfirm = false;
        this._inCombat = false;
        this._myTurn = false;
        this._opponentCharacter = {} as Character;
        this._exitedPlayers = [];
        this._playerWon = undefined;
    }
}
