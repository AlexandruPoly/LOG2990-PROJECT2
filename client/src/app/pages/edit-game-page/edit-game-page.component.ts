import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AppMaterialModule } from '@app/modules/material.module';

@Component({
    selector: 'app-edit-game-page',
    templateUrl: './edit-game-page.component.html',
    styleUrls: ['./edit-game-page.component.scss'],
    standalone: true,
    imports: [FormsModule, AppMaterialModule],
})
export class EditGamePageComponent implements OnInit {
    newGame = {
        _id: '',
        name: '',
        mapSize: '',
        gameMode: '',
        lastModified: '',
        isVisible: true,
        imageUrl: '',
        description: '',
    };

    imagePreview: string | ArrayBuffer | null = null;

    constructor(
        private http: HttpClient,
        private router: Router,
    ) {}

    ngOnInit(): void {
        const gameToEdit = history.state.game;
        const mapSize = history.state.mapSize;
        const gameMode = history.state.gameMode;

        if (gameToEdit) {
            this.newGame = { ...gameToEdit };
            this.imagePreview = gameToEdit.imageUrl;
        } else {
            this.newGame.mapSize = mapSize || '';
            this.newGame.gameMode = gameMode || '';
        }
    }

    onFileSelected(event: any): void {
        const file: File = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                this.imagePreview = reader.result;
                this.newGame.imageUrl = reader.result as string;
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
                this.newGame.imageUrl = reader.result as string;
            };
            reader.readAsDataURL(file); // Convert image to base64 string
        }
    }

    onSubmit(): void {
        this.newGame.lastModified = new Date().toISOString().split('T')[0];

        if (this.newGame._id) {
            this.http.put(`http://localhost:3000/api/games/${this.newGame._id}`, this.newGame).subscribe(
                (response) => {
                    console.log('Game updated successfully', response);
                    this.router.navigate(['/admin']);
                },
                (error) => {
                    console.error('Error updating game', error);
                },
            );
        } else {
            const { _id, ...newGameWithoutId } = this.newGame; // Exclude _id from the object
            this.http.post('http://localhost:3000/api/games', newGameWithoutId).subscribe(
                (response) => {
                    console.log('Game added successfully', response);
                    this.router.navigate(['/admin']);
                },
                (error) => {
                    console.error('Error adding game', error);
                },
            );
            this.http.put(`http://localhost:3000/api/games/${this.newGame._id}`, this.newGame).subscribe(() => {
                this.router.navigate(['/admin']);
            });
        }
    }
}
