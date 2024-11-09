import { Component } from '@angular/core';

@Component({
    selector: 'app-game-view-character-info',
    templateUrl: './game-view-character-info.component.html',
    styleUrls: ['./game-view-character-info.component.css'],
    standalone: true,
})
export class GameViewCharacterInfoComponent {
    public static getInstance(): GameViewCharacterInfoComponent {
        if (!GameViewCharacterInfoComponent.instance) {
            GameViewCharacterInfoComponent.instance = new GameViewCharacterInfoComponent();
        }
        return GameViewCharacterInfoComponent.instance;
    }
}
