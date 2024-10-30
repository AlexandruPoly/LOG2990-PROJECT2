import { Injectable } from '@angular/core';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

@Injectable({
    providedIn: 'root',
})
export class GamePageService {
    gameMap: GameMap;
    fleeAttemptRemaining: number;
    playerCharacter: Character;
    opponentCharacter: Character;
    characterList: Character[];
    accessCode: string;
    inCombat: boolean;
    myTurn: boolean;
    serverCountDown : number;

    constructor(
        public socketClientService: SocketClientService,
        private chatAndLogsService: ChatAndLogsSocketService,
    ) {}

    initialize() {
        this.configureBaseSocketFeatures();
        this.playerCharacter = history.state.character;
        this.fleeAttemptRemaining = 2;
        this.accessCode = history.state.accessCode;
        this.gameMap = history.state.gameMap;
        this.characterList = history.state.characterList;
        this.accessCode = history.state.accessCode;
        this.inCombat = false;
        this.opponentCharacter = this.characterList.find((character) => character.id !== this.playerCharacter.id) ?? ({} as Character);
        this.myTurn = false;
        this.chatAndLogsService.clearLogs();
        this.startTimer();
    }
    disconnect() {
        this.chatAndLogsService.disconnect();
        this.socketClientService.disconnect();
    }
    configureBaseSocketFeatures() {
        this.socketClientService.on("countDownUpdate", (countDown: number) => {
            this.serverCountDown = countDown;
        });
        this.socketClientService.on('combatStarted', (playerTurnName: string) => {
            this.inCombat = true;
            if (playerTurnName === this.playerCharacter.name) {
                this.myTurn = true;
            }
        });
        this.socketClientService.on('playerAttacked', (data: { defenderName: string; defenderHealth: number; success: boolean }) => {
            this.setHealth(data.defenderName, data.defenderHealth);
            this.myTurn = !this.myTurn;
        });
        this.socketClientService.on('playerFailFlee', (data: { character: Character; fleeAttemptsRemaining: number }) => {
            this.myTurn = !this.myTurn;
            if (data.character.name === this.playerCharacter.name) {
                this.fleeAttemptRemaining = data.fleeAttemptsRemaining;
            }
        });
        this.socketClientService.on('combatEnded', (data: { playerMaxHealth: number; characterList: Character[] }) => {
            this.inCombat = false;
            this.fleeAttemptRemaining = 2;
            this.playerCharacter.health = data.playerMaxHealth;
            this.characterList = data.characterList;
            this.opponentCharacter = this.characterList.find((character) => character.id !== this.playerCharacter.id) ?? ({} as Character);
        });
    }
    statToArray(stat: string, character: Character): unknown[] {
        if (!character) return [];
        switch (stat) {
            case 'speed':
                return new Array(character.speed);
            case 'defense':
                return new Array(character.defense);
            case 'damage':
                return new Array(character.damage);
            default:
                return new Array(character.health);
        }
    }
    getSocketClientService() {
        return this.socketClientService;
    }

    startCombat(accessCode: string, playerCharacter: Character, opponentCharacter: Character, gameMap: GameMap) {
        this.socketClientService.send('combatStart', {
            accessCode,
            playerOne: playerCharacter,
            playerTwo: opponentCharacter,
            gameMap,
        });
    }
    attack() {
        this.socketClientService.send('playerAttack', {});
    }
    flee() {
        this.socketClientService.send('playerFlee', {});
    }
    startTimer() {
        this.socketClientService.send('timerStart', {});
    }
    private setHealth(playerName: string, health: number) {
        if (playerName === this.playerCharacter.name) {
            this.playerCharacter.health = health;
        }
        if (playerName === this.opponentCharacter.name) {
            this.opponentCharacter.health = health;
        }
    }
}
