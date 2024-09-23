// import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';

import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';

// import { Tools } from '@app/shared/tool.enum';

import { Coordinate } from '@app/interfaces/coordinate';

import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';

import { FormsModule } from '@angular/forms';
import { ItemType } from 'src/const/const-items';

import { HttpClient } from '@angular/common/http';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { EditionPageService } from '@app/services/edition-page.service';
import { TileService } from '@app/services/tile/tile.service';

export enum Tools {
    Eau = 'Eau',
    Glace = 'Glace',
    Porte = 'Porte',
    Mur = 'Mur',
    Supprimer = 'Supprimer',
    Objet = 'Objet',
    Joueur = 'Joueur',
}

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
    ],
})
export class EditionPageComponent implements OnInit {
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    availableItems: Item[] = [];
    selectedTool: Tools = Tools.Supprimer;
    game: GameMap;
    gameBase: GameMap;
    tools: typeof Tools = Tools;
    coordinate: { x: number; y: number };
    item1: Item = this.itemService.createItem(ItemType.Item1, 1);
    item2: Item = this.itemService.createItem(ItemType.Item2, 1);
    item3: Item = this.itemService.createItem(ItemType.Item3, 1);
    item4: Item = this.itemService.createItem(ItemType.Item4, 1);
    item5: Item = this.itemService.createItem(ItemType.Item5, 1);
    item6: Item = this.itemService.createItem(ItemType.Item6, 1);
    randItem: Item = this.itemService.createItem(ItemType.RandItem, 1);
    spawnItem: Item = this.itemService.createItem(ItemType.SpawnItem, 1);
    itemList: Item[] = [this.item1, this.item2, this.item3, this.item4, this.item5, this.item6, this.randItem, this.spawnItem];
    draggedItem: Item | null = null;
    number: unknown;

    constructor(
        private http: HttpClient,
        private router: Router,
        private editionPageService: EditionPageService,
        private itemService: ItemService,
        private tileService: TileService,
    ) {}

    ngOnInit(): void {
        const gameToEdit = history.state.gameMap;
        if (gameToEdit) {
            this.game = { ...gameToEdit };

            this.gameBase = JSON.parse(JSON.stringify(this.game));
        }

        this.randItem.nbPlacable = Number(this.game.randomObjectNumber);
        this.spawnItem.nbPlacable = Number(this.game.spawnPointNumber);

        this.checkItemsOnMap();
    }

    toolsChanged(tool: Tools): void {
        this.selectedTool = tool;
    }

    changeTileType(co: Coordinate): void {
        this.editionPageService.changeTileType(this.game.mapGrid[co.x][co.y], this.selectedTool);
    }
    deleteTileOnClick(co: Coordinate): void {
        if (!this.game.mapGrid[co.x][co.y].item) {
            this.editionPageService.changeTileType(this.game.mapGrid[co.x][co.y], Tools.Supprimer);
        } else {
            const item = this.game.mapGrid[co.x][co.y].item;
            if (item) {
                this.increaseNbItemPlacable(item);
            }
            this.tileService.removeItemFromTile(this.game.mapGrid[co.x][co.y]);
            this.checkNbItemPlacableValues();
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

    onConfirmSave(): void {
        // TODO

        this.showConfirmBox = false;
        this.game.lastModified = new Date().toISOString().split('T')[0];

        if (this.game._id) {
            this.http.put(`http://localhost:3000/api/games/${this.game._id}`, this.game).subscribe(() => {
                this.router.navigate(['/admin']);
            });
        } else {
            this.http.post('http://localhost:3000/api/games', this.game).subscribe(() => {
                this.router.navigate(['/admin']);
            });
        }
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
    mapToImage() {
        const node = document.getElementById('game-map-container');
        if (node) this.editionPageService.mapToImage(node, this.game);
    }

    // Methodes pour le drag and drop des items
    onDragStart(item: Item): void {
        this.draggedItem = item;
    }

    // Methodes pour le drag and drop des items
    onDragEnd(): void {
        this.draggedItem = null;
    }

    // Methodes pour le drag and drop des items
    onItemDrop(coord: Coordinate): void {
        if (this.draggedItem) {
            this.tileService.addItemToTile(this.game.mapGrid[coord.x][coord.y], this.draggedItem);
        }
        this.checkNbItemPlacableValues();
    }
    // Compteurs pour les items placables
    checkNbItemPlacableValues(): void {
        this.itemList.forEach((item) => {
            item.isActive = item.nbPlacable !== 0;
        });
    }
    // Generateur de label pour les items aleatoire et points d'apparition
    getLabelItem(item: Item): string {
        const ret = Number(this.game.spawnPointNumber) - (Number(this.game.spawnPointNumber) - Number(item.nbPlacable));
        if (ret === 0) {
            return '';
        } else {
            return ret.toString();
        }
    }

    // Verifie les items deja presents sur la carte au chargement
    checkItemsOnMap() {
        for (const row of this.game.mapGrid) {
            for (const tile of row) {
                if (tile.item) {
                    switch (tile.item.itemType) {
                        case ItemType.Item1:
                            this.itemService.decreaseItemPlacable(this.item1);
                            break;
                        case ItemType.Item2:
                            this.itemService.decreaseItemPlacable(this.item2);
                            break;
                        case ItemType.Item3:
                            this.itemService.decreaseItemPlacable(this.item3);
                            break;
                        case ItemType.Item4:
                            this.itemService.decreaseItemPlacable(this.item4);
                            break;
                        case ItemType.Item5:
                            this.itemService.decreaseItemPlacable(this.item5);
                            break;
                        case ItemType.Item6:
                            this.itemService.decreaseItemPlacable(this.item6);
                            break;
                        case ItemType.RandItem:
                            this.itemService.decreaseItemPlacable(this.randItem);
                            break;
                        case ItemType.SpawnItem:
                            this.itemService.decreaseItemPlacable(this.spawnItem);
                            break;
                    }
                }
            }
        }
        this.checkNbItemPlacableValues();
    }
    //  Augmente le nombre d'items placables lors d'un effacement
    increaseNbItemPlacable(item: Item) {
        switch (item.itemType) {
            case ItemType.Item1:
                this.itemService.increaseItemPlacable(this.item1);
                break;
            case ItemType.Item2:
                this.itemService.increaseItemPlacable(this.item2);
                break;
            case ItemType.Item3:
                this.itemService.increaseItemPlacable(this.item3);
                break;
            case ItemType.Item4:
                this.itemService.increaseItemPlacable(this.item4);
                break;
            case ItemType.Item5:
                this.itemService.increaseItemPlacable(this.item5);
                break;
            case ItemType.Item6:
                this.itemService.increaseItemPlacable(this.item6);
                break;
            case ItemType.RandItem:
                this.itemService.increaseItemPlacable(this.randItem);
                break;
            case ItemType.SpawnItem:
                this.itemService.increaseItemPlacable(this.spawnItem);
                break;
        }
    }
}
