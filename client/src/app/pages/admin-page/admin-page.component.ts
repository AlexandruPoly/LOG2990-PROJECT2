import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class AdminPageComponent implements OnInit {
  games: any[] = [];  
  constructor(
    private http: HttpClient,
    private router: Router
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
      }
    );
  }

  createNewGame(): void {
    this.router.navigate(['/edit-game']);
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
    if (confirm(`Are you sure you want to delete the game "${game.name}"?`)) {
      this.http.delete(`http://localhost:3000/api/games/${game._id}`).subscribe(
        () => {
          console.log('Game deleted successfully');
          this.games = this.games.filter(g => g._id !== game._id);  // Remove from the list
        },
        (error) => {
          console.error('Error deleting game:', error);
        }
      );
    }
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
      }
    );
  }
}
