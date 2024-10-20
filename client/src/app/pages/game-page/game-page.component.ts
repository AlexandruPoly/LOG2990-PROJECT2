import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

@Component({
    selector: 'app-game-view',
    templateUrl: 'game-page.component.html',
    styleUrls: ['game-page.component.scss'],
    standalone: true,
    imports: [SidebarComponent, CommonModule, EightBitButtonComponent, StarsBackgroundComponent, GameMapComponent, ChatAndLogsComponent],
})
export class GamePageComponent implements OnInit {
    character: Character;
    gameMap: GameMap;
    constructor(public socketClientService: SocketClientService) {}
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
}
