import { Component } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { Character } from '@common/character';
import { DiceLinks, FIVE, FOUR, ONE, SIX, THREE, TWO } from 'src/const/const-dice';

@Component({
    selector: 'app-combat-view',
    templateUrl: './combat-view.component.html',
    styleUrls: ['./combat-view.component.scss'],
    standalone: true,
    imports: [EightBitButtonComponent],
})
export class CombatViewComponent {
    constructor(
        private gameDataService: GameDataService,
        private gamePageService: GamePageService,
        private inGameService: InGameService,
    ) {}

    get playerCharacter(): Character | undefined {
        return this.gameDataService.playerCharacter;
    }

    get opponentCharacter(): Character | undefined {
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

    diceImage(dice: number): string {
        switch (dice) {
            case ONE:
                return DiceLinks.Dice1;
            case TWO:
                return DiceLinks.Dice2;
            case THREE:
                return DiceLinks.Dice3;
            case FOUR:
                return DiceLinks.Dice4;
            case FIVE:
                return DiceLinks.Dice5;
            case SIX:
                return DiceLinks.Dice6;
            default:
                return DiceLinks.Dice0;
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
