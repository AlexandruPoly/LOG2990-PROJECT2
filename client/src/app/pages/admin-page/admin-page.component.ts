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
    imports: [CommonModule, MatTooltip, MatDialogModule, StarsBackground, EightBitButton],
})
export class AdminPageComponent implements OnInit {
    games: any[] = [];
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
    }
}
