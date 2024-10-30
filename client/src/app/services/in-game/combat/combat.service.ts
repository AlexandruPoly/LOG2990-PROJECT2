import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { Character } from '@common/character';
import { GameDataService } from '@app/services/in-game/game-data.service';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    constructor(private gameDataService: GameDataService) {}

    //A CHANGÉ ICI
    initialize() {
        this.configureBaseSocketFeatures();
        this.gameDataService.fleeAttemptRemaining = 2;
        this.gameDataService.inCombat = false;
        this.gameDataService.myTurn = false;
        this.gameDataService.opponentCharacter = {} as Character;

        this.gameDataService.opponentCharacter =
            this.gameDataService.characterList.find((character) => character.id !== this.gameDataService.playerCharacter.id) ?? ({} as Character);
    }

    attack() {
        this.gameDataService.socketClientService.send('playerAttack', {});
    }
    flee() {
        this.gameDataService.socketClientService.send('playerFlee', {});
    }

    startCombat(accessCode: string, playerCharacter: Character, opponentCharacter: Character, gameMap: GameMap) {
        this.gameDataService.socketClientService.send('combatStart', {
            accessCode,
            playerOne: playerCharacter, 
            playerTwo: opponentCharacter,
            gameMap,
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

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on('combatStarted', (playerTurnName: string) => {
            this.gameDataService.inCombat = true;
            if (playerTurnName === this.gameDataService.playerCharacter.name) {
                this.gameDataService.myTurn = true;
            }
        });
        this.gameDataService.socketClientService.on('playerAttacked', (data: { defenderName: string; defenderHealth: number; success: boolean }) => {
            this.setHealth(data.defenderName, data.defenderHealth);
            this.gameDataService.myTurn = !this.gameDataService.myTurn;
        });
        this.gameDataService.socketClientService.on('playerFailFlee', (data: { character: Character; fleeAttemptsRemaining: number }) => {
            this.gameDataService.myTurn = !this.gameDataService.myTurn;
            if (data.character.name === this.gameDataService.playerCharacter.name) {
                this.gameDataService.fleeAttemptRemaining = data.fleeAttemptsRemaining;
            }
        });
        this.gameDataService.socketClientService.on('combatEnded', (data: { playerMaxHealth: number; characterList: Character[] }) => {
            this.gameDataService.inCombat = false;
            this.gameDataService.fleeAttemptRemaining = 2;
            this.gameDataService.playerCharacter.health = data.playerMaxHealth;
            this.gameDataService.characterList = data.characterList;
            this.gameDataService.opponentCharacter =
            this.gameDataService.characterList.find((character) => character.id !== this.gameDataService.playerCharacter.id) ?? ({} as Character);
        });
    }
}
