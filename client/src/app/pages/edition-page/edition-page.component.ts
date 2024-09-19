// import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ItemComponent } from '@app/components/item/item.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { ItemService } from '@app/services/item/item.service';
import { Tools } from '@app/shared/tool.enum';
import { GameMode } from 'src/const/const-game-map';
import { ItemType } from 'src/const/const-items';

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    providers: [ItemService],
    imports: [SidebarComponent, PlayAreaComponent, ConfirmBoxComponent, CommonModule, GameMapComponent, EightBitButtonComponent, ItemComponent],
})
export class EditionPageComponent implements OnInit {
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    availableItems: number = 0;
    selectedTool: Tools = Tools.Supprimer;
    game: GameMap = this.gameMapService.createGameMap(20, GameMode.Classic);
    gameBase: GameMap;
    Tools: typeof Tools = Tools;
    coordinate: { x: number; y: number };
    item1: Item = this.itemService.createItem(ItemType.item1);
    item2: Item = this.itemService.createItem(ItemType.item2);
    item3: Item = this.itemService.createItem(ItemType.item3);
    item4: Item = this.itemService.createItem(ItemType.item4);
    item5: Item = this.itemService.createItem(ItemType.item5);
    item6: Item = this.itemService.createItem(ItemType.item6);
    randItem: Item = this.itemService.createItem(ItemType.randItem);

    constructor(
        // private http: HttpClient,
        private router: Router,
        private gameMapService: GameMapService,
        private itemService: ItemService,
    ) {}

    ngOnInit(): void {
        const navigation = this.router.getCurrentNavigation();
        if (navigation?.extras?.state) {
            this.game = navigation.extras.state['game'];
            this.gameBase = this.game;
        }
        this.determineAvailableItems();
    }

    toolsChanged(tool: Tools): void {
        this.selectedTool = tool;
    }

    onClickSave(): void {
        this.showConfirmBox = true;
    }

    onClickRestart(): void {
        this.showRestartBox = true;
    }

    onConfirmSave(): void {
        // TODO
        console.log('Save confirmed');
        this.showConfirmBox = false;
        // this.newGame.lastModified = new Date().toISOString().split('T')[0];

        // if (this.newGame._id) {
        //     this.http.put(`http://localhost:3000/api/games/${this.newGame._id}`, this.newGame).subscribe(() => {
        //         this.router.navigate(['/admin']);
        //     });
        // } else {
        //     const { ...newGameWithoutId } = this.newGame; // Exclude _id from the object
        //     this.http.post('http://localhost:3000/api/games', newGameWithoutId).subscribe(() => {
        //         this.router.navigate(['/admin']);
        //     });
        // }
    }

    onCancelSave(): void {
        this.showConfirmBox = false;
    }

    onConfirmRestart(): void {
        this.showRestartBox = false;
        this.game = this.gameBase;
    }

    onCancelRestart(): void {
        this.showRestartBox = false;
    }

    determineAvailableItems(): void {
        console.log(`GAME`);
        switch (this.game.mapSize) {
            case 10:
                this.availableItems = 2;
                break;
            case 15:
                this.availableItems = 4;
                break;
            case 20:
                this.availableItems = 6;
                break;
        }
    }
}
