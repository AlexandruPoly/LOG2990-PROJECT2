// import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';

import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';

import { Coordinate } from '@app/interfaces/coordinate';
import { Tools } from '@app/interfaces/tool.enum';

import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { GameMapVerifService } from '@app/services/game-map/game-map-verif.service';
import { ItemService } from '@app/services/item/item.service';

import { FormsModule } from '@angular/forms';
import { ItemType } from 'src/const/const-items';

import { HttpClient } from '@angular/common/http';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { EditionPageService } from '@app/services/edition-page.service';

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
    availableItems: number = 0;
    selectedTool: Tools = Tools.Supprimer;
    game: GameMap;
    gameBase: GameMap;
    tools: typeof Tools = Tools;
    coordinate: { x: number; y: number };
    item1: Item = this.itemService.createItem(ItemType.Item1);
    item2: Item = this.itemService.createItem(ItemType.Item2);
    item3: Item = this.itemService.createItem(ItemType.Item3);
    item4: Item = this.itemService.createItem(ItemType.Item4);
    item5: Item = this.itemService.createItem(ItemType.Item5);
    item6: Item = this.itemService.createItem(ItemType.Item6);
    randItem: Item = this.itemService.createItem(ItemType.RandItem);

    constructor(
        private http: HttpClient,
        private router: Router,
        private editionPageService: EditionPageService,
        private itemService: ItemService,
        private gameMapVerifService: GameMapVerifService,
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

    onLeftClick(co: Coordinate): void {
        this.editionPageService.changeTileType(this.game.mapGrid[co.x][co.y], this.selectedTool);
    }
    onRightClick(co: Coordinate): void {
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
}
