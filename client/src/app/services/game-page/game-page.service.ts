import { Injectable } from '@angular/core';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { ChatAndLogsSocketService } from '../room-socket/chat-and-logs-socket.service';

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
    }
    disconnect() {
        console.log('disconnect game');
        this.chatAndLogsService.disconnect();
        this.socketClientService.disconnect();
    }
    configureBaseSocketFeatures() {
        this.socketClientService.on('combatStarted', (playerTurnName: String) => {
            this.inCombat = true;
            if (playerTurnName === this.playerCharacter.name) {
                this.myTurn = true;
            }
        });
        this.socketClientService.on('playerAttacked', (data: { DefenderName: String; DefenderHealth: number; success: boolean }) => {
            this.setHealth(data.DefenderName, data.DefenderHealth);
            if (data.success) {
                console.log('Attaque réussie sur ' + data.DefenderName);
            } else {
                console.log('Attaque échouée sur ' + data.DefenderName);
            }
            this.myTurn = !this.myTurn;
        });
        this.socketClientService.on('playerFailFlee', (data: { character: Character; fleeAttemptsRemaining: number }) => {
            this.myTurn = !this.myTurn;
            console.log(data.character.name + " n'a pas fui, il lui reste " + data.fleeAttemptsRemaining + ' tentatives');
            if (data.character.name === this.playerCharacter.name) {
                this.fleeAttemptRemaining = data.fleeAttemptsRemaining;
            }
            console.log(this.fleeAttemptRemaining);
        });
        this.socketClientService.on('combatEnded', (data: { playerMaxHealth: number; characterList: Character[] }) => {
            console.log('Combat terminé');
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
            accessCode: accessCode,
            playerOne: playerCharacter,
            playerTwo: opponentCharacter,
            gameMap: gameMap,
        });
    }
    attack() {
        this.socketClientService.send('playerAttack', {});
    }
    flee() {
        this.socketClientService.send('playerFlee', {});
    }
    private setHealth(playerName: String, health: number) {
        if (playerName === this.playerCharacter.name) {
            this.playerCharacter.health = health;
        }
        if (playerName === this.opponentCharacter.name) {
            this.opponentCharacter.health = health;
        }
    }
}
