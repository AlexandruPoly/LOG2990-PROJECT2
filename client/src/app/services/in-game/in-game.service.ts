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
        if (this.gameDataService.playerCharacter.isAdmin) {
            this.startTurn(this.gameDataService.accessCode);
            this.gameDataService.socketClientService.send(SocketEvent.PlayerList, this.gameDataService.accessCode);
        }
        this.drawEverythingBack();
    }

    drawEverythingBack() {
        this.drawingService.clearCanvas(Layer.BACK);
        for (const character of this.gameDataService.characterList) {
            this.drawingService.drawImage(Layer.BACK, character.skin.skinUrl, character.position);
        }
        if(this.gameDataService.isActivePlayer){
            
        }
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
        this.gameDataService.socketClientService.send(SocketEvent.StartTurn, accessCode);
    }

    endTurn() {
        if (this.gameDataService.isActivePlayer) this.gameDataService.socketClientService.send(SocketEvent.EndTurn, this.gameDataService.accessCode);
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.CountDownUpdate, (countDown: number) => {
            this.gameDataService.serverCountDown = countDown;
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
