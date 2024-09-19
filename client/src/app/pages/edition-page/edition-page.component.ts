// import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { FormsModule } from '@angular/forms'; 
import { CommonModule } from '@angular/common';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapComponent } from '@app/components/map/game-map.component';

import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { EditionPageService } from '@app/services/edition-page.service';
import { HttpClient } from '@angular/common/http';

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
    imports: [SidebarComponent, PlayAreaComponent, ConfirmBoxComponent, CommonModule, GameMapComponent, EightBitButtonComponent,FormsModule],
      providers: [EditionPageService]
})
export class EditionPageComponent implements OnInit {
    showConfirmBox: boolean = false;
    showRestartBox: boolean = false;
    selectedTool: Tools = Tools.Supprimer;
    game: GameMap;
    gameBase: GameMap;
    Tools: typeof Tools = Tools;

    constructor(
        private http: HttpClient,
        private router: Router,
        private editionService: EditionPageService,
    ) {}

    ngOnInit(): void {
        const gameToEdit = history.state.gameMap;
        console.log(this.game);
        if (gameToEdit) {
            
            this.game={...gameToEdit};
            
            this.gameBase = this.game;
        }
    }

    toolsChanged(tool: Tools): void {
        this.selectedTool = tool;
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
        this.game = this.gameBase;
    }

    onCancelRestart(): void {
        this.showRestartBox = false;
    }
    mapToImage() {
        const node = document.getElementById('game-map-container');
        if (node) 
        this.editionService.mapToImage(node,this.game);
    }
}
