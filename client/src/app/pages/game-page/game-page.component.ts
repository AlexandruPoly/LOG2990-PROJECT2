import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { CombatViewComponent } from '@app/components/combat-interface/combat-view.component';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameViewMessageComponent } from '@app/components/game-view-message/game-view-message.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayerListGameViewComponent } from '@app/components/player-list-game-view/player-list-game-view.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { TileInfosViewerComponent } from '@app/components/tile-infos-viewer/tile-infos-viewer.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { Character } from '@common/character';
import { ExitedPlayers } from '@common/exited-players';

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
        CombatViewComponent,
        ConfirmBoxComponent,
        GameViewMessageComponent,
        TileInfosViewerComponent,
    ],
})
export class GamePageComponent implements OnInit, OnDestroy {
    constructor(
        private gamePageService: GamePageService,
        private inGameService: InGameService,
        private gameDataService: GameDataService,
        private router: Router,
    ) {}

    get playerWon(): Character {
        return this.gameDataService.playerWon;
    }

    get attackerDice(): number {
        return this.gameDataService.attackerDice;
    }

    get defenderDice(): number {
        return this.gameDataService.defenderDice;
    }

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

    get exitedPlayers(): ExitedPlayers[] {
        return this.gameDataService.exitedPlayers;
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

    get countDown(): number {
        return this.gameDataService.serverCountDown;
    }

    get isActivePlayer(): boolean {
        return this.gameDataService.isActivePlayer;
    }

    get showForfeitConfirm(): boolean {
        return this.gameDataService.showForfeitConfirm;
    }

    get possibleActionTab(): Coordinate[] {
        return this.gameDataService.possibleActionTab;
    }

    get isPerformingAction(): boolean {
        return this.gameDataService.isPerformingAction;
    }

    get isActionLeft(): boolean {
        return this.gameDataService.isActionLeft;
    }

    get activePlayerId(): string {
        return this.gameDataService.activePlayerID;
    }

    get isBetweenTurns(): boolean {
        return this.gameDataService.isBetweenTurns;
    }

    ngOnInit(): void {
        this.gamePageService.initialize();
    }

    ngOnDestroy(): void {
        this.gamePageService.disconnect();
    }

    statToArray(stat: number): number[] {
        return this.gamePageService.statToArray(stat);
    }

    endTurn() {
        this.inGameService.endTurn();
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

    forfeitGame() {
        this.inGameService.forfeitGame();
    }

    onCancel() {
        this.inGameService.cancelForfeit();
    }

    onConfirm() {
        this.router.navigate(['/']);
    }

    performAction() {
        this.inGameService.performAction();
    }

    playerTurn(): Character {
        return this.characterList.find((character) => character.id === this.activePlayerId) ?? ({} as Character);
    }
}
