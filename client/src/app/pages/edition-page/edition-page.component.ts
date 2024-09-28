import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { ItemService } from '@app/services/item/item.service';

import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ItemContainerData } from '@app/classes/item-container-data';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ItemContainerComponent } from '@app/components/item-container/item/item-container.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { DragService } from '@app/services/drag/drag.service';
import { GameValidationService } from '@app/services/game-validation/game-validation.service';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { TileService } from '@app/services/tile/tile.service';
import * as htmlToImage from 'html-to-image';
import { TileType } from 'src/const/const-tile';
const HTTP_STATUS_NOT_FOUND = 404;

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    imports: [
        SidebarComponent,
        PlayAreaComponent,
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
    ],
})
export class EditionPageComponent implements OnInit {
    itemContainerData: ItemContainerData;
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    showErrorBox: boolean = false;
    isNameInvalid: boolean = false;
    isDescriptionInvalid: boolean = false;
    availableItems: number = 0;
    tileType = TileType;
    selectedTile: TileType = TileType.Ground;
    gameMap: GameMap;
    gameBase: GameMap;
    errorMessage: string;

    constructor(
        private http: HttpClient,
        private router: Router,
        private dragService: DragService,
        private tileService: TileService,
        private gameValidationService: GameValidationService,
        private itemContainerService: ItemContainerService,
        private itemService: ItemService,
    ) {
        this.itemContainerData = new ItemContainerData(this.itemService);
    }

    ngOnInit(): void {
        const gameToEdit = history.state.gameMap;
        if (gameToEdit) {
            this.gameMap = { ...history.state.gameMap };
            this.gameBase = JSON.parse(JSON.stringify(this.gameMap));
        }
        this.dragService.setGameMap(this.gameMap);
        this.itemContainerData.gameMap = this.gameMap;
        this.itemContainerService.itemContainerData = this.itemContainerData;
        this.itemContainerService.initiateContainerValue(this.itemContainerData.gameMap.mapGrid);
    }
    tileChanged(tileType: TileType): void {
        this.selectedTile = tileType;
    }

    changeTileType(co: Coordinate): void {
        if (
            (this.selectedTile === this.tileType.ClosedDoor || this.selectedTile === this.tileType.Wall) &&
            this.gameMap.mapGrid[co.x][co.y].itemType
        ) {
            const itemType = this.gameMap.mapGrid[co.x][co.y].itemType;
            if (itemType) {
                this.itemContainerService.increaseNbItemPlacable(itemType, this.gameMap.mapGrid[co.x][co.y]);
            }
        }
        this.tileService.changeTileType(this.gameMap.mapGrid[co.x][co.y], this.selectedTile);
    }
    deleteTileOnClick(co: Coordinate): void {
        if (!this.gameMap.mapGrid[co.x][co.y].itemType) {
            this.tileService.changeTileType(this.gameMap.mapGrid[co.x][co.y], TileType.Ground);
        } else {
            const itemType = this.gameMap.mapGrid[co.x][co.y].itemType;
            if (itemType) {
                this.itemContainerService.increaseNbItemPlacable(itemType, this.gameMap.mapGrid[co.x][co.y]);
            }
            this.dragService.removeItemFromTile(co);
        }
    }
    deleteTileOnEnter(co: Coordinate): void {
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

        this.isNameInvalid = validationResult.fields.isNameInvalid;
        this.isDescriptionInvalid = validationResult.fields.isDescriptionInvalid;

        if (!validationResult.isValid) {
            this.errorMessage = validationResult.errorMessage;
            this.showErrorBox = true;
            return;
        }

        this.gameMap.lastModified = new Date().toISOString().split('T')[0];
        await this.mapToImage();

        if (this.gameMap && this.gameMap._id) {
            this.http.put(`http://localhost:3000/api/games/${this.gameMap._id}`, this.gameMap).subscribe(
                () => {
                    this.router.navigate(['/admin']);
                },
                (error) => {
                    if (error.status === HTTP_STATUS_NOT_FOUND) {
                        this.createGame();
                    } else {
                        this.errorMessage = error.message || 'Une erreur est survenue lors de la sauvegarde du jeu';
                        this.showErrorBox = true;
                    }
                },
            );
        } else {
            this.createGame();
        }
    }

    onClearError(): void {
        this.errorMessage = '';
        this.showErrorBox = false;
    }

    onCancelSave(): void {
        this.showConfirmBox = false;
    }
    onConfirmRestart(): void {
        this.showRestartBox = false;
        const copyBaseGame = JSON.parse(JSON.stringify(this.gameBase));
        this.gameMap = copyBaseGame;
        this.itemContainerData.gameMap = copyBaseGame;
        this.itemContainerService.resetItemContainer(this.gameMap.mapGrid);
    }
    onCancelRestart(): void {
        this.showRestartBox = false;
    }
    async mapToImage() {
        const node = document.getElementById('game-map-container');
        if (node) {
            await htmlToImage
                .toPng(node, { fontEmbedCSS: 'false' })
                .then((dataUrl) => {
                    this.gameMap.mapImage = dataUrl;
                })
                .catch((error) => {
                    error("Erreur lors de la capture de l'image:", error);
                });
        }
    }
    goBackToAdmin(): void {
        this.router.navigate(['/admin']);
    }

    createGame() {
        this.http.post('http://localhost:3000/api/games', this.gameMap).subscribe(
            () => {
                this.router.navigate(['/admin']);
            },
            (error) => {
                this.errorMessage = error.message || 'Une erreur est survenue lors de la création du jeu';
                this.showErrorBox = true;
            },
        );
    }
    addItemToMap(coord: Coordinate) {
        this.itemContainerService.addItemToMap(coord);
    }
}
