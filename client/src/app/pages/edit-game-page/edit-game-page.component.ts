import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GameMap } from '@app/interfaces/game-map';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameMapService } from '@app/services/game-map/game-map.service';

@Component({
    selector: 'app-edit-game-page',
    templateUrl: './edit-game-page.component.html',
    styleUrls: ['./edit-game-page.component.scss'],
    standalone: true,
    imports: [FormsModule, AppMaterialModule],
})
export class EditGamePageComponent implements OnInit {
    gameMap: GameMap;

    imagePreview: string | ArrayBuffer | null = null;

    constructor(
        private http: HttpClient,
        private router: Router,
        private mapService: GameMapService,
    ) {}

    ngOnInit(): void {
        const gameToEdit = history.state.gameMap;
        const mapSize = Number(history.state.mapSize);
        const gameMode = history.state.gameMode;

        if (gameToEdit) {
            this.gameMap = { ...gameToEdit };
            this.imagePreview = gameToEdit.imageUrl;
        } else {
            this.gameMap = this.mapService.createGameMap(mapSize, gameMode);
        }
    }

    onFileSelected(event: Event): void {
        const target = event.target as HTMLInputElement;
        const file: File | null = target.files ? target.files[0] : null;

        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                this.gameMap.mapName = reader.result as string;
            };
            reader.readAsDataURL(file);
        }
    }

    onDragOver(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
    }

    onDrop(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();

        const file = event.dataTransfer?.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                this.imagePreview = reader.result;
                this.gameMap.mapName = reader.result as string;
            };
            reader.readAsDataURL(file);
        }
    }

    onSubmit(): void {
        this.gameMap.lastModified = new Date().toISOString().split('T')[0];

        if (this.gameMap._id) {
            this.http.put(`http://localhost:3000/api/games/${this.gameMap._id}`, this.gameMap).subscribe(() => {
                this.router.navigate(['/admin']);
            });
        } else {
            this.http.post('http://localhost:3000/api/games', this.gameMap).subscribe(() => {
                this.router.navigate(['/admin']);
            });
        }
    }
}
