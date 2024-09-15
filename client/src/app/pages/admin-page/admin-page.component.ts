import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { EightBitButton } from '../../components/eight-bit-button/eight-bit-button.component';
import { GameDialogComponent } from '../../components/game-dialog/game-dialog.component';
import { StarsBackground } from '../../components/stars-background/stars-background.component';

@Component({
    selector: 'app-admin-page',
    templateUrl: './admin-page.component.html',
    styleUrls: ['./admin-page.component.scss'],
    standalone: true,
    imports: [CommonModule, MatTooltip, MatDialogModule, EightBitButton, StarsBackground],
})
export class AdminPageComponent implements OnInit {
    games: any[] = [];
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
    }
}
