import { Injectable } from '@angular/core';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { Character } from '@common/character';
import { CombatService } from '@app/services/in-game/combat/combat.service';
import { GameDataService } from '@app/services/in-game/game-data.service';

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
        this.combatService.initialize();
        this.drawEverything();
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
}
