import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { GameDialogComponent } from './game-dialog.component';

@Component({
    selector: 'app-admin-page',
    templateUrl: './admin-page.component.html',
    styleUrls: ['./admin-page.component.scss'],
    standalone: true,
    imports: [CommonModule, MatTooltip, MatDialogModule],
})
export class AdminPageComponent implements OnInit {
    games: any[] = [];
<<<<<<< HEAD
    constructor(
        private http: HttpClient,
        private router: Router,
        public dialog: MatDialog,
    ) {}

    ngOnInit(): void {
        console.log('AdminPageComponent initialized');
        this.fetchGames();
    }

    fetchGames(): void {
        this.http.get<any[]>('http://localhost:3000/api/games').subscribe(
            (data) => {
                this.games = data;
            },
            (error) => {
                console.error('Error fetching games:', error);
            },
        );
    }

    createNewGame(): void {
        const dialogRef = this.dialog.open(GameDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.router.navigate(['/edit-game'], { state: { mapSize: result.mapSize, gameMode: result.gameMode } });
            }
        });
    }

    importGames(): void {
        console.log('Importing games...');
    }

    exportGames(): void {
        console.log('Exporting games...');
    }

    editGame(game: any): void {
        console.log('Editing game:', game);
        this.router.navigate(['/edit-game'], { state: { game } });
    }

    deleteGame(game: any): void {
        this.http.delete(`http://localhost:3000/api/games/${game._id}`).subscribe(
            () => {
                console.log('Game deleted successfully');
                this.games = this.games.filter((g) => g._id !== game._id); // Remove from the list
            },
            (error) => {
                console.error('Error deleting game:', error);
            },
        );
    }

    toggleVisibility(game: any): void {
        game.isVisible = !game.isVisible;

        // Update the game visibility in the backend
        this.http.put(`http://localhost:3000/api/games/${game._id}`, game).subscribe(
            (response) => {
                console.log('Game visibility updated:', response);
            },
            (error) => {
                console.error('Error updating game visibility:', error);
            },
        );
=======
    errorMessage: string | null = null;

    constructor(
        private http: HttpClient,
        private router: Router,
        public dialog: MatDialog,
    ) {}

    ngOnInit(): void {
        this.fetchGames();
    }

    fetchGames(): void {
        this.http.get<unknown[]>('http://localhost:3000/api/games').subscribe(
            (data) => {
                this.games = data;
                this.errorMessage = null;
            },
            () => {
                this.errorMessage = 'Failed to load games. Please try again later.';
            },
        );
    }

    createNewGame(): void {
        const dialogRef = this.dialog.open(GameDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.router.navigate(['/edit-game'], { state: { mapSize: result.mapSize, gameMode: result.gameMode } });
            }
        });
    }

    importGames(): void {
      //TODO
    }

    exportGames(): void {
      //TODO
    }

    editGame(game: any): void {
        this.router.navigate(['/edit-game'], { state: { game } });
    }

    deleteGame(game: any): void {
        this.http.delete(`http://localhost:3000/api/games/${game._id}`).subscribe(() => {
            this.games = this.games.filter((g) => g._id !== game._id); // Remove from the list
        });
    }

    toggleVisibility(game: any): void {
        game.isVisible = !game.isVisible;

        // Update the game visibility in the backend
        this.http.put(`http://localhost:3000/api/games/${game._id}`, game).subscribe();
>>>>>>> 52d97d984d05ee32d923e27a47b600e861477fe0
    }
}
