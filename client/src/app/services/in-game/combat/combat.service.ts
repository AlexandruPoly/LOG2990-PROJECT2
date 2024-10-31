import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { Character } from '@common/character';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    constructor(private gameDataService: GameDataService) {}

    // A CHANGÉ ICI
    initialize() {
        this.configureBaseSocketFeatures();
        this.gameDataService.fleeAttemptRemaining = 2;
        this.gameDataService.inCombat = false;
        this.gameDataService.myTurn = true;
        this.gameDataService.opponentCharacter = {} as Character;

        this.gameDataService.opponentCharacter =
            this.gameDataService.characterList.find((character) => character.id !== this.gameDataService.playerCharacter.id) ?? ({} as Character);
    }

    attack() {
        this.gameDataService.socketClientService.send(SocketEvent.PlayerAttack, {});
    }
    flee() {
        this.gameDataService.socketClientService.send(SocketEvent.PlayerFlee, {});
    }

    startCombat(accessCode: string, playerCharacter: Character, opponentCharacter: Character, gameMap: GameMap) {
        this.gameDataService.socketClientService.send(SocketEvent.CombatStart, {
            accessCode,
            playerOne: playerCharacter,
            playerTwo: opponentCharacter,
            gameMap,
        });
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.CombatStarted, (playerTurnName: string) => {
            this.gameDataService.inCombat = true;
            if (playerTurnName === this.gameDataService.playerCharacter.name) {
                this.gameDataService.myTurn = true;
            }
        });
        this.gameDataService.socketClientService.on(
            SocketEvent.PlayerAttacked,
            (data: { defenderName: string; defenderHealth: number; success: boolean }) => {
                this.setHealth(data.defenderName, data.defenderHealth);
                this.gameDataService.myTurn = !this.gameDataService.myTurn;
            },
        );
        this.gameDataService.socketClientService.on(SocketEvent.PlayerFailFlee, (data: { character: Character; fleeAttemptsRemaining: number }) => {
            this.gameDataService.myTurn = !this.gameDataService.myTurn;
            if (data.character.name === this.gameDataService.playerCharacter.name) {
                this.gameDataService.fleeAttemptRemaining = data.fleeAttemptsRemaining;
            }
        });
        this.gameDataService.socketClientService.on(SocketEvent.CombatEnded, (data: { playerMaxHealth: number; characterList: Character[] }) => {
            this.gameDataService.inCombat = false;
            this.gameDataService.fleeAttemptRemaining = 2;
            this.gameDataService.playerCharacter.health = data.playerMaxHealth;
            this.gameDataService.characterList = data.characterList;
            this.gameDataService.opponentCharacter =
                this.gameDataService.characterList.find((character) => character.id !== this.gameDataService.playerCharacter.id) ?? ({} as Character);
        });
    }

    private setHealth(playerName: string, health: number) {
        if (playerName === this.gameDataService.playerCharacter.name) {
            this.gameDataService.playerCharacter.health = health;
        }
        if (playerName === this.gameDataService.opponentCharacter.name) {
            this.gameDataService.opponentCharacter.health = health;
        }
    }
}
