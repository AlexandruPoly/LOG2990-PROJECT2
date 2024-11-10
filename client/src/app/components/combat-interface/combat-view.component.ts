import { Component } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { Character } from '@common/character';
import { DICE_4_LINKS, DICE_6_LINKS, DICE_ATTACK, DICE_DEFENSE } from 'src/const/const-dice';

@Component({
    selector: 'app-combat-view',
    templateUrl: './combat-view.component.html',
    styleUrls: ['./combat-view.component.scss'],
    standalone: true,
    imports: [EightBitButtonComponent],
})
export class CombatViewComponent {
    diceAttack = DICE_ATTACK;
    diceDefense = DICE_DEFENSE;
    constructor(
        private gameDataService: GameDataService,
        private gamePageService: GamePageService,
        private inGameService: InGameService,
    ) {}

    get playerCharacter(): Character {
        return this.gameDataService.playerCharacter;
    }

    get opponentCharacter(): Character {
        return this.gameDataService.opponentCharacter;
    }

    get myTurn(): boolean {
        return this.gameDataService.myTurn;
    }

    get attackerDice(): number {
        return this.gameDataService.attackerDice;
    }

    get defenderDice(): number {
        return this.gameDataService.defenderDice;
    }

    get inCombat(): boolean {
        return this.gameDataService.inCombat;
    }

    get serverCountDown(): number {
        return this.gameDataService.serverCountDown;
    }

    diceImage(dice: number, diceAttribute: string, combatSide: string): string {
        if (diceAttribute === combatSide) {
            return DICE_6_LINKS[dice];
        } else {
            return DICE_4_LINKS[dice];
        }
    }

    statToArray(stat: number): number[] {
        return this.gamePageService.statToArray(stat);
    }

    attack() {
        this.inGameService.attack();
    }

    flee() {
        this.inGameService.flee();
    }
}
