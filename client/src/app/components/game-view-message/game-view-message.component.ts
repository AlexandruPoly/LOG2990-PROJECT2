import { Component, Input } from '@angular/core';
import { Character } from '@common/character';

@Component({
    selector: 'app-game-view-message',
    templateUrl: './game-view-message.component.html',
    styleUrls: ['./game-view-message.component.scss'],
    standalone: true,
})
export class GameViewMessageComponent {
    @Input() playerWon: Character;
    @Input() playerTurn: Character;
}
