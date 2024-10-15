import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ItemContainerData } from '@app/classes/item-container-data';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ItemContainerComponent } from '@app/components/item-container/item/item-container.component';
import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { TileType } from 'src/const/const-tile';

import { EditionPageService } from '@app/services/edition-page/edition-page.service';

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    imports: [
        SidebarComponent,
        ConfirmBoxComponent,
        CommonModule,
        GameMapComponent,
        EightBitButtonComponent,
        ItemComponent,
        FormsModule,
        ErrorBoxComponent,
        ItemContainerComponent,
        StarsBackgroundComponent,
        ReturnButtonComponent,
        MatTooltip,
    ],
})
export class EditionPageComponent implements OnInit {
    constructor(
        private router: Router,
        private editionPageService: EditionPageService,
    ) {}

    get gameMap(): GameMap {
        return this.editionPageService.gameMap;
    }

    get itemContainerData(): ItemContainerData {
        return this.editionPageService.itemContainerData;
    }

    get tileType(): typeof TileType {
        return TileType;
    }

    get selectedTile(): TileType {
        return this.editionPageService.selectedTile;
    }

    get isNameValid(): boolean {
        return this.editionPageService.isNameValid;
    }

    get isDescriptionValid(): boolean {
        return this.editionPageService.isDescriptionValid;
    }

    get showConfirmBox(): boolean {
        return this.editionPageService.showConfirmBox;
    }

    get showRestartBox(): boolean {
        return this.editionPageService.showRestartBox;
    }

    get showErrorBox(): boolean {
        return this.editionPageService.showErrorBox;
    }

    get errorMessage(): string {
        return this.editionPageService.errorMessage;
    }

    ngOnInit(): void {
        this.editionPageService.onInit(history.state.gameMap);
    }

    tileChanged(tileType: TileType): void {
        this.editionPageService.tileChanged(tileType);
    }

    changeTileType(co: Coordinate): void {
        this.editionPageService.changeTileType(co);
    }

    deleteTileOnClick(co: Coordinate): void {
        this.editionPageService.deleteTileOnClick(co);
    }

    deleteTileOnEnter(co: Coordinate): void {
        this.editionPageService.deleteTileOnEnter(co);
    }

    onClickSave(): void {
        this.editionPageService.onClickSave();
    }

    onClickRestart(): void {
        this.editionPageService.onClickRestart();
    }

    async onConfirmSave() {
        this.editionPageService.onConfirmSave();
    }

    async updateGameMap() {
        this.editionPageService.updateGameMap();
    }

    onClearError(): void {
        this.editionPageService.onClearError();
    }

    onCancel(): void {
        this.editionPageService.onCancel();
    }
    onConfirmRestart(): void {
        this.editionPageService.onConfirmRestart(history.state.gameMap);
    }

    async mapToImage() {
        this.editionPageService.mapToImage();
    }

    goBackToAdmin(): void {
        this.router.navigate(['/admin']);
    }

    async createGame() {
        this.editionPageService.createGame();
    }

    mouseUp(): void {
        this.editionPageService.mouseUp();
    }
}
