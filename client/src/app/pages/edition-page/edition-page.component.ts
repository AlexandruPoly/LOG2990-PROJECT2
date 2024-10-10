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
import { GameValidationService } from '@app/services/game-validation/game-validation.service';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { ItemService } from '@app/services/item/item.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { TileService } from '@app/services/tile/tile.service';
import html2canvas from 'html2canvas';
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
        ItemContainerComponent,
        StarsBackgroundComponent,
        ReturnButtonComponent,
        MatTooltip,
    ],
})
export class EditionPageComponent implements OnInit {
    itemContainerData: ItemContainerData = new ItemContainerData(new ItemService());
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    showErrorBox: boolean = false;
    isNameValid: boolean = true;
    isDescriptionValid: boolean = true;
    availableItems: number = 0;
    tileType = TileType;
    selectedTile: TileType = TileType.Ground;
    gameMap: GameMap;
    errorMessage: string;
    itemGotDeleted: boolean = false;

    constructor(
        private router: Router,
        private tileService: TileService,
        private gameValidationService: GameValidationService,
        private itemContainerService: ItemContainerService,
        private mapCommunicationService: MapCommunicationService,
    ) {}

    ngOnInit(): void {
        this.gameMap = JSON.parse(JSON.stringify(history.state.gameMap));
        this.itemContainerData.gameMap = this.gameMap;
        this.itemContainerService.itemContainerData = this.itemContainerData;
        this.itemContainerService.initiateContainerValue(this.itemContainerData.gameMap.mapGrid);
    }
    tileChanged(tileType: TileType): void {
        if (this.selectedTile === tileType) {
            this.selectedTile = TileType.Ground;
            this.itemContainerService.itemContainerData.isTileSelected = false;
        } else {
            this.selectedTile = tileType;
            this.itemContainerService.itemContainerData.isTileSelected = true;
        }
    }

    changeTileType(co: Coordinate): void {
        if (
            (this.selectedTile === this.tileType.ClosedDoor || this.selectedTile === this.tileType.Wall) &&
            this.gameMap.mapGrid[co.x][co.y].itemType
        ) {
            const itemType = this.gameMap.mapGrid[co.x][co.y].itemType;
            if (itemType) {
                this.itemContainerService.increaseNbItemPlacable(itemType);
                this.itemContainerService.removeItemFromTile(co);
            }
        }
        if (!(this.selectedTile === TileType.Ground)) {
            this.tileService.changeTileType(this.gameMap.mapGrid[co.x][co.y], this.selectedTile);
        }
    }
    deleteTileOnClick(co: Coordinate): void {
        if (this.gameMap.mapGrid[co.x][co.y].itemType) {
            this.itemContainerService.deleteItemFromTile(co);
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

        this.isNameValid = validationResult.fields.isNameValid;
        this.isDescriptionValid = validationResult.fields.isDescriptionValid;

        if (!validationResult.isValid) {
            this.errorMessage = validationResult.errorMessage;
            this.showErrorBox = true;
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
        await this.mapCommunicationService.updateGame(this.gameMap);
        // if (this.mapCommunicationService.errorMessage) {
        //     this.errorMessage = this.mapCommunicationService.errorMessage;
            
        //     this.showErrorBox = true;
        // } else {
            this.router.navigate(['/admin']);
        // }
    }

    // onClearError(): void {
    //     this.errorMessage = '';
    //     this.showErrorBox = false;
    // }

    onCancel(): void {
        this.showConfirmBox = false;
        this.showRestartBox = false;
    }
    onConfirmRestart(): void {
        this.showRestartBox = false;
        this.gameMap = JSON.parse(JSON.stringify(history.state.gameMap));
        this.itemContainerData.gameMap = this.gameMap;
        this.itemContainerService.resetItemContainer(this.gameMap.mapGrid);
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
        this.router.navigate(['/admin']);
    }

    async createGame() {
        await this.mapCommunicationService.createGame(this.gameMap);
        // if (this.mapCommunicationService.errorMessage) {
        //     this.errorMessage = this.mapCommunicationService.errorMessage;
        //     this.showErrorBox = true;
        // } else {
        this.router.navigate(['/admin']);
        // }
    }

    mouseUp(): void {
        this.itemContainerService.dragCoordinatesOutOfMap();
        this.itemContainerService.itemContainerData.draggedItem = '';
        document.body.style.cursor = 'default';
    }
}
