import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { DrawingService } from '@app/services/drawing/drawing.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';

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
    serverCountDown: number;
    currentPlayerIndex: number = 0;

    constructor(
        public socketClientService: SocketClientService,
        private drawingService: DrawingService,
        private chatAndLogsService: ChatAndLogsSocketService,
    ) {}

    connect() {
        this.socketClientService.connect();
    }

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
        if (this.playerCharacter.id === this.characterList[this.currentPlayerIndex].id) {
            this.myTurn = true;
            console.log('ITS MY TURN');
        }
        this.startTimer();
    }

    // Console log temporaire
    handleLeftClick(coordinate: Coordinate): void {
        this.drawingService.drawImage('/assets/characters/PERSO2.png', coordinate);
        // eslint-disable-next-line no-console
        console.log('Left Click at:', coordinate);
    }

    handleRightClick(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Right Click at:', coordinate);
    }

    handleLeftEnter(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Left Enter at:', coordinate);
    }

    handleRightEnter(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Right Enter at:', coordinate);
    }

    handleMouseUp(coordinate: Coordinate): void {
        // eslint-disable-next-line no-console
        console.log('Mouse Up at:', coordinate);
    }

    handleMouseHover(coordinate: Coordinate): void {
        this.drawingService.clearCanvas();
        this.drawingService.setStrokeColor('cyan');
        // eslint-disable-next-line
        this.drawingService.setStrokeSize(5);
        this.drawingService.rectangleFromCoordinate(coordinate);
    }

    handleMouseLeave(): void {
        this.drawingService.clearCanvas();
    }

    disconnect() {
        this.chatAndLogsService.disconnect();
        this.socketClientService.disconnect();
    }
    configureBaseSocketFeatures() {
        this.socketClientService.on('countDownUpdate', (countDown: number) => {
            this.serverCountDown = countDown;
        });
        this.socketClientService.on(SocketEvent.CombatStarted, (playerTurnName: string) => {
            this.inCombat = true;
            if (playerTurnName === this.playerCharacter.name) {
                this.myTurn = true;
            }
        });
        this.socketClientService.on(SocketEvent.PlayerAttacked, (data: { defenderName: string; defenderHealth: number; success: boolean }) => {
            this.setHealth(data.defenderName, data.defenderHealth);
            this.myTurn = !this.myTurn;
        });
        this.socketClientService.on(SocketEvent.PlayerFailFlee, (data: { character: Character; fleeAttemptsRemaining: number }) => {
            this.myTurn = !this.myTurn;
            if (data.character.name === this.playerCharacter.name) {
                this.fleeAttemptRemaining = data.fleeAttemptsRemaining;
            }
        });
        this.socketClientService.on(SocketEvent.CombatEnded, (data: { playerMaxHealth: number; characterList: Character[] }) => {
            this.inCombat = false;
            this.fleeAttemptRemaining = 2;
            this.playerCharacter.health = data.playerMaxHealth;
            this.characterList = data.characterList;
            this.opponentCharacter = this.characterList.find((character) => character.id !== this.playerCharacter.id) ?? ({} as Character);
        });
        this.socketClientService.on(SocketEvent.timerExpired, () => {
            this.endTurn(this.accessCode, this.currentPlayerIndex);
        });

        this.socketClientService.on(SocketEvent.turnChange, (currentPlayerIndex: number) => {
            console.log(currentPlayerIndex);
            this.currentPlayerIndex = currentPlayerIndex;
            if (this.playerCharacter.id === this.characterList[this.currentPlayerIndex].id) {
                this.myTurn = true;
                console.log('ITS MY TURN');
            }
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
        this.socketClientService.send(SocketEvent.CombatStart, {
            accessCode,
            playerOne: playerCharacter,
            playerTwo: opponentCharacter,
            gameMap,
        });
    }
    attack() {
        this.socketClientService.send(SocketEvent.PlayerAttack, {});
    }
    flee() {
        this.socketClientService.send(SocketEvent.PlayerFlee, {});
    }
    startTimer() {
        this.socketClientService.send(SocketEvent.startTimer, {});
    }

    endTurn(accessCode: string, currentPlayerIndex: number) {
        console.log('ending turn');
        console.log('client side access code', accessCode);
        console.log('client side current player index', currentPlayerIndex);
        this.socketClientService.send(SocketEvent.endTurn, {
            accessCode,
            currentPlayerIndex,
        });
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
