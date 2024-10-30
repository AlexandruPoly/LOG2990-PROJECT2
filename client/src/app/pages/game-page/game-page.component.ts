import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayerListGameViewComponent } from '@app/components/player-list-game-view/player-list-game-view.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@common/character';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { GameDataService } from '@app/services/in-game/game-data.service';

@Component({
    selector: 'app-game-view',
    templateUrl: 'game-page.component.html',
    styleUrls: ['game-page.component.scss'],
    standalone: true,
    imports: [
        SidebarComponent,
        CommonModule,
        EightBitButtonComponent,
        StarsBackgroundComponent,
        GameMapComponent,
        ChatAndLogsComponent,
        PlayerListGameViewComponent,
    ],
})
export class GamePageComponent implements OnInit, OnDestroy {
    constructor(
        private gamePageService: GamePageService,
        private inGameService: InGameService,
        private gameDataService: GameDataService,
    ) {}

    get gameMap(): GameMap {
        return this.gameDataService.gameMap;
    }

    get playerCharacter(): Character {
        return this.gameDataService.playerCharacter;
    }

    get accessCode(): string {
        return this.gameDataService.accessCode;
    }

    get characterList(): Character[] {
        return this.gameDataService.characterList;
    }

    get opponentCharacter(): Character {
        return this.gameDataService.opponentCharacter;
    }

    get inCombat(): boolean {
        return this.gameDataService.inCombat;
    }

    get myTurn(): boolean {
        return this.gameDataService.myTurn;
    }

    get fleeAttemptRemaining(): number {
        return this.gameDataService.fleeAttemptRemaining;
    }

    get countDown(): number {
        return this.gamePageService.serverCountDown;
    }

    ngOnInit(): void {
        this.gamePageService.initialize();
    }

    ngOnDestroy(): void {
        this.gamePageService.disconnect();
    }

    startCombat() {
        this.inGameService.startCombat(this.opponentCharacter);
    }

    attack() {
        this.inGameService.attack();
    }

    flee() {
        this.inGameService.flee();
    }

    statToArray(stat: string, character: Character): unknown[] {
        return this.gamePageService.statToArray(stat, character);
    }

    getSocketClientService() {
        return this.gamePageService.getSocketClientService();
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

    onMouseHover(coordinate: Coordinate): void {
        this.gamePageService.handleMouseHover(coordinate);
    }

    onMouseLeave(): void {
        this.gamePageService.handleMouseLeave();
    }
}
