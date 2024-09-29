import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { ItemService } from '@app/services/item/item.service';
import { MatTooltip } from '@angular/material/tooltip';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ItemContainerData } from '@app/classes/item-container-data';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ItemContainerComponent } from '@app/components/item-container/item/item-container.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameValidationService } from '@app/services/game-validation/game-validation.service';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { TileService } from '@app/services/tile/tile.service';
import { GameMapService } from '@app/services/game-map/game-map.service';
import * as htmlToImage from 'html-to-image';
import { TileType } from 'src/const/const-tile';
const HTTP_STATUS_NOT_FOUND = 404;

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    providers: [ ItemService, GameMapService],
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
    isNameInvalid: boolean = false;
    isDescriptionInvalid: boolean = false;
    availableItems: number = 0;
    tileType = TileType;
    selectedTile: TileType = TileType.Ground;
    gameMap: GameMap;
    errorMessage: string;

    constructor(
        private http: HttpClient,
        private router: Router,
        private tileService: TileService,
        private gameValidationService: GameValidationService,
        private itemContainerService: ItemContainerService,
    ) {}

    // ngOnInit(): void {
    //     const gameToEdit = history.state.gameMap;
    //     if (gameToEdit) {
    //         this.game = { ...gameToEdit };
    //         this.gameBase = { ...JSON.parse(JSON.stringify(this.game)) };
    //     }else {
    //         this.game = this.gameMapService.createGameMap(10, GameMode.Classic);
    //         this.gameBase = { ...JSON.parse(JSON.stringify(this.game)) };
    //     }

    
    ngOnInit(): void {
        this.gameMap = { ...history.state.gameMap };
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
        } else {
            this.tileService.changeTileType(this.gameMap.mapGrid[co.x][co.y], TileType.Ground);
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

    onCancel(): void {
        this.showConfirmBox = false;
    }
    onConfirmRestart(): void {
        this.showRestartBox = false;
        location.reload();
        this.itemContainerData.gameMap = this.gameMap;
        this.itemContainerService.resetItemContainer(this.gameMap.mapGrid);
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

    mouseUp(): void {
        this.itemContainerService.dragCoordinates();
        this.itemContainerService.itemContainerData.draggedItem = '';
        document.body.style.cursor = 'default';
    }
}
