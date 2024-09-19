// import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { EditionPageService } from '@app/services/edition-page.service';

import { CommonModule } from '@angular/common';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapService } from '@app/services/game-map.service';
import { GameMode } from 'src/const/const-game-map';

import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';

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
    imports: [SidebarComponent, PlayAreaComponent, ConfirmBoxComponent, CommonModule, GameMapComponent, EightBitButtonComponent],
    providers: [EditionPageService],
})
export class EditionPageComponent implements OnInit {
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    selectedTool: Tools = Tools.Supprimer;
    game: GameMap = this.gameMapService.createGameMap(20, GameMode.Classic);
    gameBase: GameMap = JSON.parse(JSON.stringify(this.game));
    Tools: typeof Tools = Tools;

    constructor(
        // private http: HttpClient,
        private router: Router,
        private gameMapService: GameMapService,
        private editionPageService: EditionPageService,
    ) {}

    ngOnInit(): void {
        const navigation = this.router.getCurrentNavigation();
        if (navigation?.extras?.state) {
            this.game = navigation.extras.state['gameMap'];
            this.gameBase = this.game;
        }
    }

    toolsChanged(tool: Tools): void {
        this.selectedTool = tool;
    }

    onLeftClick(co: Coordinate): void {
        this.editionPageService.changeTileType(this.game.mapGrid[co.x][co.y], this.selectedTool);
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
        this.game = JSON.parse(JSON.stringify(this.gameBase));
    }

    onCancelRestart(): void {
        this.showRestartBox = false;
    }
}
