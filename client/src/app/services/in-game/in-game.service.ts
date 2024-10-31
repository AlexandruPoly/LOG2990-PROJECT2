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
        this.startTurn(this.gameDataService.accessCode);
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

    startTurn(accessCode: string) {
        this.gameDataService.socketClientService.send(SocketEvent.startTurn, accessCode);
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.countDownUpdate, (countDown: number) => {
            this.gameDataService.serverCountDown = countDown;
        });
        this.gameDataService.socketClientService.on(SocketEvent.timerExpired, () => {
            this.startTurn(this.gameDataService.accessCode);
        });
        this.gameDataService.socketClientService.on(SocketEvent.turnChange, (activePlayerId: string) => {
            console.log('client active player id', activePlayerId);
            console.log('client player id', this.gameDataService.playerCharacter.id);
            if (this.gameDataService.playerCharacter.id === activePlayerId) {
                this.gameDataService.isActivePlayer = true;
                console.log('ITS MY TURN');
            } else {
                this.gameDataService.isActivePlayer = false;
            }
        });
    }
}
