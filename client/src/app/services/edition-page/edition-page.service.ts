import { Injectable } from '@angular/core';
import { ItemContainerData } from '@app/classes/item-container-data';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { EditionPageItemGroupService } from '@app/services/edition-page-item-group/edition-page-item-group.service';
import { GameValidationService } from '@app/services/game-validation/game-validation.service';
import { ItemService } from '@app/services/item/item.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { ReturnService } from '@app/services/return/return.service';
import { TileService } from '@app/services/tile/tile.service';
import html2canvas from 'html2canvas';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})
export class EditionPageService {
    itemContainerData: ItemContainerData = new ItemContainerData(new ItemService());
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    isDescriptionValid: boolean = true;
    isNameValid: boolean = true;
    tileType = TileType;
    selectedTile: TileType = TileType.Ground;
    gameMap: GameMap;
    itemGotDeleted: boolean = false;

    constructor(
        private returnService: ReturnService,
        private tileService: TileService,
        private gameValidationService: GameValidationService,
        private editionPageItemGroupService: EditionPageItemGroupService,
        private mapCommunicationService: MapCommunicationService,
    ) {}

    onInit(gameMap: GameMap): void {
        this.gameMap = JSON.parse(JSON.stringify(gameMap));
        this.itemContainerData.gameMap = this.gameMap;
        this.editionPageItemGroupService.itemContainerData = this.itemContainerData;
        this.editionPageItemGroupService.initiateContainerValue(this.itemContainerData.gameMap.mapGrid);
    }

    tileChanged(tileType: TileType): void {
        if (this.selectedTile === tileType) {
            this.selectedTile = TileType.Ground;
            this.editionPageItemGroupService.itemContainerData.isTileSelected = false;
        } else {
            this.selectedTile = tileType;
            this.editionPageItemGroupService.itemContainerData.isTileSelected = true;
        }
    }

    changeTileType(co: Coordinate): void {
        if (
            (this.selectedTile === this.tileType.ClosedDoor || this.selectedTile === this.tileType.Wall) &&
            this.gameMap.mapGrid[co.x][co.y].itemType
        ) {
            const itemType = this.gameMap.mapGrid[co.x][co.y].itemType;
            if (itemType) {
                this.editionPageItemGroupService.increaseNbItemPlacable(itemType);
                this.editionPageItemGroupService.removeItemFromTile(co);
            }
        }
        if (!(this.selectedTile === TileType.Ground)) {
            this.tileService.changeTileType(this.gameMap.mapGrid[co.x][co.y], this.selectedTile);
        }
    }

    deleteTileOnClick(co: Coordinate): void {
        if (this.gameMap.mapGrid[co.x][co.y].itemType) {
            this.editionPageItemGroupService.deleteItemFromTile(co);
            this.itemGotDeleted = true;
        } else {
            this.tileService.changeTileType(this.gameMap.mapGrid[co.x][co.y], TileType.Ground);
        }
    }

    deleteTileOnEnter(co: Coordinate): void {
        if (this.itemGotDeleted) {
            this.itemGotDeleted = false;
            return;
        }
        this.tileService.changeTileType(this.gameMap.mapGrid[co.x][co.y], TileType.Ground);
    }

    onClickSave(): void {
        this.mapToImage();
        this.showConfirmBox = true;
    }

    onClickRestart(): void {
        this.showRestartBox = true;
    }

    async onConfirmSave() {
        this.showConfirmBox = false;
        const validationResult = this.gameValidationService.validateGameData(this.gameMap, this.itemContainerData.numberSpawnPointToPlace);
        if (!validationResult.isValid) {
            this.isDescriptionValid = validationResult.fields.isDescriptionValid;
            this.isNameValid = validationResult.fields.isNameValid;
            return;
        }

        this.gameMap.lastModified = new Date().toISOString().split('T')[0];
        await this.mapToImage();

        if (this.gameMap && this.gameMap._id) {
            await this.updateGameMap();
        } else {
            await this.createGame();
        }
    }

    async updateGameMap() {
        const res = await this.mapCommunicationService.updateGame(this.gameMap);
        if (res.success) {
            this.goBackToAdmin();
        } else if (res.isNameValid) {
            this.isNameValid = false;
        }
    }

    onCancel(): void {
        this.showConfirmBox = false;
        this.showRestartBox = false;
    }

    onConfirmRestart(gameMap: GameMap): void {
        this.showRestartBox = false;
        this.gameMap = JSON.parse(JSON.stringify(gameMap));
        this.itemContainerData.gameMap = this.gameMap;
        this.editionPageItemGroupService.resetItemContainer(this.gameMap.mapGrid);
    }

    async mapToImage() {
        const node = document.getElementById('game-map-container');
        if (node) {
            const canvas = await html2canvas(node, { logging: false });
            const dataUrl = canvas.toDataURL();
            this.gameMap.mapImage = dataUrl;
        }
    }

    goBackToAdmin(): void {
        this.returnService.goBackToAdmin();
    }

    async createGame() {
        if (await this.mapCommunicationService.createGame(this.gameMap)) this.goBackToAdmin();
    }

    mouseUp(): void {
        this.editionPageItemGroupService.dragCoordinatesOutOfMap();
        this.editionPageItemGroupService.itemContainerData.draggedItem = '';
        document.body.style.cursor = 'default';
    }
}
