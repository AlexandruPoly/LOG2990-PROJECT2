// import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';

import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';

import { Coordinate } from '@app/interfaces/coordinate';
import { Tools } from '@app/interfaces/tool.enum';

import { GameMap } from '@app/interfaces/game-map';
// import { Item } from '@app/interfaces/item';
import { GameMapVerifService } from '@app/services/game-map/game-map-verif.service';
import { ItemService } from '@app/services/item/item.service';

import { FormsModule } from '@angular/forms';

import { HttpClient } from '@angular/common/http';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ItemContainerComponent } from '@app/components/item-container/item/item-container.component';
import { EditionPageService } from '@app/services/edition-page.service';
import { TileService } from '@app/services/tile/tile.service';

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    providers: [EditionPageService, ItemService],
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
    ],
})
export class EditionPageComponent implements OnInit {
    @ViewChild('itemCont') itemContainer!: ItemContainerComponent;
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    showErrorBox: boolean = false;
    isNameInvalid: boolean = false;
    isDescriptionInvalid: boolean = false;
    isSizeInvalid: boolean = false;
    isModeInvalid: boolean = false;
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
        private gameMapVerifService: GameMapVerifService,
        private tileService: TileService,
    ) {}

    ngOnInit(): void {
        const gameToEdit = history.state.gameMap;
        if (gameToEdit) {
            this.game = { ...gameToEdit };
            this.gameBase = JSON.parse(JSON.stringify(this.game));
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
        if (!this.gameMapVerifService.verifyEachDoorBetweenTwoWall(this.game.mapGrid)) {
            alert('Chaque porte doit être entre deux murs');
            return;
        }

        if (!this.gameMapVerifService.verifyAllTilesAreAccessible(this.game.mapGrid)) {
            alert('Toutes les cases ne sont pas accessibles');
            return;
        }

        if (!this.gameMapVerifService.verify50PercentAreGround(this.game.mapGrid)) {
            alert('Il doit y avoir 50% de sol');
            return;
        }

        this.mapToImage();
        this.showConfirmBox = true;
    }

    onClickRestart(): void {
        this.showRestartBox = true;
    }

    validateGameData(): boolean {
        let isValid = true;

        this.isNameInvalid = false;
        this.isDescriptionInvalid = false;
        this.isSizeInvalid = false;
        this.isModeInvalid = false;
        if (!this.game.mapName || this.game.mapName.trim() === '') {
            this.errorMessage = 'Un nom de jeu valide est requis.';
            this.isNameInvalid = true;
            isValid = false;
        }
        if (!this.game.mapComment || this.game.mapComment.trim() === '') {
            this.errorMessage = 'Une description de jeu valide est requise.';
            this.isDescriptionInvalid = true;
            isValid = false;
        }
        if (!this.game.mapSize || this.game.mapSize <= 0) {
            this.errorMessage = 'Une taille de jeu valide est requise.';
            this.isSizeInvalid = true;
            isValid = false;
        }
        if (!this.game.gameMode || this.game.gameMode.trim() === '') {
            this.errorMessage = 'Un mode de jeu valide est requis.';
            this.isModeInvalid = true;
            isValid = false;
        }
        if (this.itemContainer.numberSpawnPointToPlace !== 0) {
            this.errorMessage = "il reste des points d'apparition à placer";
            isValid = false;
        }
        return isValid;
    }

    async onConfirmSave() {
        this.showConfirmBox = false;

        if (!this.validateGameData()) {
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
                    this.errorMessage = error.message || 'Une erreur est survenue lors de la sauvegarde du jeu';
                    this.showErrorBox = true;
                },
            );
        } else if (this.game) {
            this.http.post('http://localhost:3000/api/games', this.game).subscribe(
                () => {
                    this.router.navigate(['/admin']);
                },
                (error) => {
                    this.errorMessage = error.message || 'Une erreur est survenue lors de la sauvegarde du jeu';
                    this.showErrorBox = true;
                },
            );
        } else {
            this.errorMessage = 'Une erreur est survenue lors de la sauvegarde du jeu';
            this.showErrorBox = true;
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
        this.game = JSON.parse(JSON.stringify(this.gameBase));
    }
    onCancelRestart(): void {
        this.showRestartBox = false;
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
}
