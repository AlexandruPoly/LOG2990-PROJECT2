import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss'],
})
export class AdminPageComponent implements OnInit {
  games: any[] = [];  // Array to store the fetched games

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // Fetch the games when the component is initialized
  ngOnInit(): void {
    console.log('AdminPageComponent initialized');
    this.fetchGames();
  }

  fetchGames(): void {
    this.http.get<any[]>('http://localhost:3000/api/games').subscribe(
      (data) => {
        console.log('Fetched games from API:', data);  // Log the fetched games to the console
        this.games = data;  // Assign the fetched data to the games array
      },
      (error) => {
        console.error('Error fetching games:', error);
      }
    );
  }
  

  // Navigation to the game creation page
  createNewGame(): void {
    this.router.navigate(['/edit-game']);
  }

  // Placeholder for importing games (currently does nothing)
  importGames(): void {
    console.log('Importing games...');
  }

  // Placeholder for exporting games (currently does nothing)
  exportGames(): void {
    console.log('Exporting games...');
  }

  // Placeholder function to edit the game
  editGame(game: any): void {
    console.log('Editing game:', game);
  }

  // Placeholder function to delete a game
  deleteGame(game: any): void {
    console.log('Deleting game:', game);
  }

  // Toggle game visibility between visible/invisible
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
