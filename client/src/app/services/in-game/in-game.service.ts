import { Injectable } from '@angular/core';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { CombatService } from '@app/services/in-game/combat/combat.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    constructor(
        private gameDataService: GameDataService,
        private drawingService: DrawingService,
        private combatService: CombatService,
    ) {}

    initialize() {
        this.configureBaseSocketFeatures();
        this.combatService.initialize();
        this.drawEverything();
        this.startBreak();
    }

    drawEverything() {
        this.drawingService.clearAllCanvas();
        for (const character of this.gameDataService.characterList) {
            this.drawingService.drawImage(Layer.BACK, character.skin.skinUrl, character.position);
        }
        // this.drawingService.drawImage(this.gameDataService.playerCharacter.skin.skinUrl, this.gameDataService.playerCharacter.position);
    }

    startCombat(opponentCharacter: Character) {
        this.combatService.startCombat(
            this.gameDataService.accessCode,
            this.gameDataService.playerCharacter,
            opponentCharacter,
            this.gameDataService.gameMap,
        );
    }

    flee() {
        this.combatService.flee();
    }

    attack() {
        this.combatService.attack();
    }

    startBreak() {
        this.gameDataService.socketClientService.send(SocketEvent.StartBreak, {});
    }

    startTurn() {
        this.gameDataService.socketClientService.send(SocketEvent.StartTurn, this.gameDataService.accessCode);
    }

    endTurn() {
        if (this.gameDataService.isActivePlayer)
            this.gameDataService.socketClientService.send(SocketEvent.EndTurn, this.gameDataService.accessCode);
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.CountDownUpdate, (countDown: number) => {
            this.gameDataService.serverCountDown = countDown;
        });
        this.gameDataService.socketClientService.on(SocketEvent.BreakTimerExpired, () => {
            this.startTurn();
        });
        this.gameDataService.socketClientService.on(SocketEvent.TimerExpired, () => {
            this.endTurn();
        });
        this.gameDataService.socketClientService.on(SocketEvent.TurnEnd, () => {
            this.gameDataService.isActivePlayer = false;
        });
        this.gameDataService.socketClientService.on(SocketEvent.TurnStart, () => {
            this.gameDataService.isActivePlayer = true;
        });
    }
}
