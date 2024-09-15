import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';

import { CommonModule } from '@angular/common';
import { Tools } from '@app/shared/tool.enum';

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    imports: [SidebarComponent, PlayAreaComponent, ConfirmBoxComponent, CommonModule],
})
export class EditionPageComponent implements OnInit {
    showConfirmBox: boolean = false;
    selectedTool: Tools = Tools.Supprimer;
    game: any;
    newGame: boolean = true;
    Tools: typeof Tools = Tools;

    // newGame = {
    //     _id: '',
    //     name: '',
    //     mapSize: '',
    //     gameMode: '',
    //     lastModified: '',
    //     isVisible: true,
    //     imageUrl: '',
    //     description: '',
    // };

    constructor(
        private http: HttpClient,
        private router: Router,
    ) {}

    ngOnInit(): void {
        const navigation = this.router.getCurrentNavigation();
        if (navigation?.extras?.state) {
            this.game = navigation.extras.state['mapSize'];
            if (!this.game.name) {
                this.newGame = false;
            }
        }
    }

    toolsChanged(tool: Tools): void {
        this.selectedTool = tool;
    }

    onClickSave(): void {
        this.showConfirmBox = true;
    }

    onClickRestart(): void {
        // TODO
        console.log('Cancel');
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
}
