import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTooltip } from '@angular/material/tooltip';
import { ItemContainerData } from '@app/classes/item-container-data';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EditionPageItemGroupComponent } from '@app/components/edition-page-item-group/edition-page-item-group.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { EditionPageService } from '@app/services/edition-page/edition-page.service';
import { ItemService } from '@app/services/item/item.service';
import { TileType } from 'src/const/const-tile';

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
        EditionPageItemGroupComponent,
        StarsBackgroundComponent,
        ReturnButtonComponent,
        MatTooltip,
    ],
})
export class EditionPageComponent implements OnInit, OnDestroy {
    constructor(public editionPageService: EditionPageService) {}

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

    get showConfirmBox(): boolean {
        return this.editionPageService.showConfirmBox;
    }

    get showRestartBox(): boolean {
        return this.editionPageService.showRestartBox;
    }

    ngOnInit(): void {
        this.editionPageService.onInit(history.state.gameMap);
    }

    ngOnDestroy(): void {
        this.editionPageService.itemContainerData = new ItemContainerData(new ItemService());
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
        this.editionPageService.goBackToAdmin();
    }

    async createGame() {
        this.editionPageService.createGame();
    }

    mouseUp(): void {
        this.editionPageService.mouseUp();
    }
}
