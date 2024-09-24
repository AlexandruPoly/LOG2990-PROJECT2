// import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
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

import { HttpClient } from '@angular/common/http';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ItemContainerComponent } from '@app/components/item-container/item/item-container.component';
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
        ItemContainerComponent,
    ],
})
export class EditionPageComponent implements OnInit {
    @ViewChild('itemCont') itemContainer!: ItemContainerComponent;
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    availableItems: Item[] = [];
    selectedTool: Tools = Tools.Supprimer;
    game: GameMap;
    gameBase: GameMap;
    tools: typeof Tools = Tools;
    constructor(
        private http: HttpClient,
        private router: Router,
        private editionPageService: EditionPageService,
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
        this.showConfirmBox = true;
    }

    onClickRestart(): void {
        this.showRestartBox = true;
    }

    async onConfirmSave() {
        // TODO

        this.showConfirmBox = false;
        this.game.lastModified = new Date().toISOString().split('T')[0];
        await this.mapToImage();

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
    async mapToImage() {
        const node = document.getElementById('game-map-container');
        if (node) {
            await this.editionPageService.mapToImage(node, this.game);
        }
    }
}
