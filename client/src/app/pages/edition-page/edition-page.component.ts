// import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';

import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';

import { Coordinate } from '@app/interfaces/coordinate';
import { Tools } from '@app/interfaces/tool.enum';

import { GameMap } from '@app/interfaces/game-map';
// import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';

import { MatTooltip } from '@angular/material/tooltip';

import { FormsModule } from '@angular/forms';
import { GameValidationService } from '@app/services/game-validation/game-validation.service';

import { HttpClient } from '@angular/common/http';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ItemContainerComponent } from '@app/components/item-container/item/item-container.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { EditionPageService } from '@app/services/edition-page.service';
import { TileService } from '@app/services/tile/tile.service';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { GameMode } from 'src/const/const-game-map';
const HTTP_STATUS_NOT_FOUND = 404;

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    providers: [EditionPageService, ItemService, GameMapService],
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
    @ViewChild('itemCont') itemContainer!: ItemContainerComponent;
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    showErrorBox: boolean = false;
    isNameInvalid: boolean = false;
    isDescriptionInvalid: boolean = false;
    availableItems: number = 0;
    selectedTool: Tools = Tools.Supprimer;
    game: GameMap;
    gameBase: GameMap;
    tools: typeof Tools = Tools;
    errorMessage: string;

    constructor(
        private http: HttpClient,
        private router: Router,
        private editionPageService: EditionPageService,
        // private itemService: ItemService,
        private tileService: TileService,
        private gameValidationService: GameValidationService,
        private gameMapService: GameMapService,
    ) {}

    ngOnInit(): void {
        const gameToEdit = history.state.gameMap;
        if (gameToEdit) {
            this.game = { ...gameToEdit };
            this.gameBase = { ...JSON.parse(JSON.stringify(this.game)) };
        }else {
            this.game = this.gameMapService.createGameMap(10, GameMode.Classic);
            this.gameBase = { ...JSON.parse(JSON.stringify(this.game)) };
        }
    }
    toolsChanged(tool: Tools): void {
        this.selectedTool = tool;
    }

    changeTileType(co: Coordinate): void {
        this.editionPageService.changeTileType(this.game.mapGrid[co.x][co.y], this.selectedTool);
    }

    deleteTileOnClick(co: Coordinate): void {
        if (!this.game.mapGrid[co.x][co.y].itemType) {
            this.editionPageService.changeTileType(this.game.mapGrid[co.x][co.y], Tools.Supprimer);
        } else {
            const itemType = this.game.mapGrid[co.x][co.y].itemType;
            if (itemType) {
                this.itemContainer.increaseNbItemPlacable(itemType);
            }
            this.tileService.removeItemFromTile(this.game.mapGrid[co.x][co.y]);
        }
    }

    deleteTileOnEnter(co: Coordinate): void {
        this.editionPageService.changeTileType(this.game.mapGrid[co.x][co.y], Tools.Supprimer);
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

        const validationResult = this.gameValidationService.validateGameData(this.game, this.itemContainer.numberSpawnPointToPlace);

        this.isNameInvalid = validationResult.fields.isNameInvalid;
        this.isDescriptionInvalid = validationResult.fields.isDescriptionInvalid;

        if (!validationResult.isValid) {
            this.errorMessage = validationResult.errorMessage;
            this.showErrorBox = true;
            return;
        }

        this.game.lastModified = new Date().toISOString().split('T')[0];
        await this.mapToImage();

        if (this.game && this.game._id) {
            this.http.put(`http://localhost:3000/api/games/${this.game._id}`, this.game).subscribe(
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
        this.game = JSON.parse(JSON.stringify(this.gameBase));
    }

    async mapToImage() {
        const node = document.getElementById('game-map-container');
        if (node) {
            await this.editionPageService.mapToImage(node, this.game);
        }
    }
    goBackToAdmin(): void {
        this.router.navigate(['/admin']);
    }

    createGame() {
        this.http.post('http://localhost:3000/api/games', this.game).subscribe(
            () => {
                this.router.navigate(['/admin']);
            },
            (error) => {
                this.errorMessage = error.message || 'Une erreur est survenue lors de la création du jeu';
                this.showErrorBox = true;
            },
        );
    }
}
