import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { Coordinate } from '@app/interfaces/coordinate';
import { GamePageService } from '@app/services/in-game/game-page.service';

@Component({
    selector: 'app-game-view',
    templateUrl: 'game-page.component.html',
    styleUrls: ['game-page.component.scss'],
    standalone: true,
    imports: [SidebarComponent, CommonModule, EightBitButtonComponent, StarsBackgroundComponent, GameMapComponent, ChatAndLogsComponent],
    providers: [GamePageService],
})
export class GamePageComponent implements OnInit {
    character: Character;
    gameMap: GameMap;

    constructor(private gamePageService: GamePageService) {}

    ngOnInit(): void {
        this.character = history.state.character;
        this.gameMap = history.state.gameMap;
    }
    statToArray(stat: string): unknown[] {
        switch (stat) {
            case 'speed':
                return new Array(this.character.speed);
            case 'defense':
                return new Array(this.character.defense);
            case 'damage':
                return new Array(this.character.damage);
            default:
                return new Array(this.character.health);
        }
    }

    onLeftClick(coordinate: Coordinate): void {
        this.gamePageService.handleLeftClick(coordinate);
    }

    onRightClick(coordinate: Coordinate): void {
        this.gamePageService.handleRightClick(coordinate);
    }

    onLeftEnter(coordinate: Coordinate): void {
        this.gamePageService.handleLeftEnter(coordinate);
    }

    onRightEnter(coordinate: Coordinate): void {
        this.gamePageService.handleRightEnter(coordinate);
    }

    onMouseUp(coordinate: Coordinate): void {
        this.gamePageService.handleMouseUp(coordinate);
    }
}
