import { Injectable } from '@angular/core';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    constructor(private gameDataService: GameDataService) {}

    // A CHANGÉ ICI
    initialize() {
        this.configureBaseSocketFeatures();
        this.gameDataService.inCombat = false;
        this.gameDataService.opponentCharacter = {} as Character;
        this.gameDataService.opponentCharacter =
            this.gameDataService.characterList.find((character) => character.id !== this.gameDataService.playerCharacter.id) ?? ({} as Character);
    }

    attack() {
        this.gameDataService.socketClientService.send(SocketEvent.PlayerAttack, this.gameDataService.accessCode);
    }
    flee() {
        this.gameDataService.socketClientService.send(SocketEvent.PlayerFlee, this.gameDataService.accessCode);
    }

    startCombat(accessCode: string, playerCharacter: Character, opponentCharacter: Character) {
        this.gameDataService.socketClientService.send(SocketEvent.CombatStart, {
            accessCode,
            playerOne: playerCharacter,
            playerTwo: opponentCharacter,
        });
    }

    timeOutAttack() {
        if (this.gameDataService.myTurn)
            this.gameDataService.socketClientService.send(SocketEvent.CombatTimerExpired, this.gameDataService.accessCode);
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.CombatTimerExpired, () => {
            this.timeOutAttack();
        });
        this.gameDataService.socketClientService.on(SocketEvent.CombatStarted, (playerTurnName: string) => {
            this.gameDataService.isActivePlayer = false;
            this.gameDataService.inCombat = true;
            this.gameDataService.myTurn = playerTurnName === this.gameDataService.playerCharacter.name;
        });
        this.gameDataService.socketClientService.on(
            SocketEvent.PlayerAttacked,
            (data: { defender: Character; attackerDice: number; defenderDice: number }) => {
                if (!this.gameDataService.myTurn) this.gameDataService.playerCharacter = data.defender;
                else this.gameDataService.opponentCharacter = data.defender;
                this.gameDataService.attackerDice = data.attackerDice;
                this.gameDataService.defenderDice = data.defenderDice;
                this.gameDataService.myTurn = !this.gameDataService.myTurn;
            },
        );
        this.gameDataService.socketClientService.on(SocketEvent.PlayerFailFlee, (data: { playerOne: Character }) => {
            if (this.gameDataService.myTurn) this.gameDataService.playerCharacter = data.playerOne;
            else this.gameDataService.opponentCharacter = data.playerOne;
            this.gameDataService.myTurn = !this.gameDataService.myTurn;
        });
        this.gameDataService.socketClientService.on(SocketEvent.CombatEnded, (data: { playerOne: Character; playerTwo: Character }) => {
            this.gameDataService.inCombat = false;
            if (this.gameDataService.myTurn) this.gameDataService.playerCharacter = data.playerOne;
            else this.gameDataService.playerCharacter = data.playerTwo;
            this.gameDataService.opponentCharacter =
                this.gameDataService.characterList.find((character) => character.id !== this.gameDataService.playerCharacter.id) ?? ({} as Character);
            if (this.gameDataService.activePlayerID === this.gameDataService.playerCharacter.id) this.gameDataService.isActivePlayer = true;
        });
        this.gameDataService.socketClientService.on(SocketEvent.UpdatePlayerList, (data: { playerList: Character[] }) => {
            this.gameDataService.characterList = data.playerList;
        });
    }
}
