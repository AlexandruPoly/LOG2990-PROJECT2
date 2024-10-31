import { Injectable } from '@angular/core';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { Character } from '@common/character';
import { CombatService } from '@app/services/in-game/combat/combat.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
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
        this.startTurnTimer();
    }

    startTurnTimer() {
        this.gameDataService.socketClientService.send(SocketEvent.startTurnTimer, {});
        console.log('timer started');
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

    endTurn(accessCode: string, currentPlayerIndex: number) {
        this.gameDataService.socketClientService.send(SocketEvent.endTurn, {
            accessCode,
            currentPlayerIndex,
        });
        this.gameDataService.socketClientService.send(SocketEvent.startTimer, {});
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.countDownUpdate, (countDown: number) => {
            console.log('countdown updated', countDown);
            this.gameDataService.serverCountDown = countDown;
        });
        //TODO mettre ca dans in game service
        this.gameDataService.socketClientService.on(SocketEvent.timerExpired, () => {
            this.endTurn(this.gameDataService.accessCode, this.gameDataService.currentPlayerIndex);
        });

        this.gameDataService.socketClientService.on(SocketEvent.turnChange, (currentPlayerIndex: number) => {
            console.log(currentPlayerIndex);
            this.gameDataService.currentPlayerIndex = currentPlayerIndex;
            if (this.gameDataService.playerCharacter.id === this.gameDataService.characterList[this.gameDataService.currentPlayerIndex].id) {
                this.gameDataService.isActivePlayer = true;
                console.log('ITS MY TURN');
            }
        });
    }
}
