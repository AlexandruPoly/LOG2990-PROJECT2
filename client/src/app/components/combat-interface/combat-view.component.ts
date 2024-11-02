import { Component } from '@angular/core';
import { Character } from '@common/character';
import { DiceLinks } from 'src/const/const-dice';
import { GamePageService } from '../../services/game-page/game-page.service';
import { GameDataService } from '../../services/in-game/game-data.service';
import { InGameService } from '../../services/in-game/in-game.service';
import { EightBitButtonComponent } from '../eight-bit-button/eight-bit-button.component';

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

    diceImage(dice: number): string {
        switch (dice) {
            case 1:
                return DiceLinks.dice1;
            case 2:
                return DiceLinks.dice2;
            case 3:
                return DiceLinks.dice3;
            case 4:
                return DiceLinks.dice4;
            case 5:
                return DiceLinks.dice5;
            case 6:
                return DiceLinks.dice6;
            default:
                return DiceLinks.dice0;
        }
    }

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
