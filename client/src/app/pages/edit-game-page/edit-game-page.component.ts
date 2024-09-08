import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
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
    isVisible: true
  };

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    const gameToEdit = history.state.game;
    if (gameToEdit) {
      this.newGame = { ...gameToEdit };
    } else {
      this.newGame._id = '';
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
        }
      );
    } else {
      const { _id, ...newGameWithoutId } = this.newGame;  // Exclude _id
  
      this.http.post('http://localhost:3000/api/games', newGameWithoutId).subscribe(
        (response) => {
          console.log('Game added successfully', response);
          this.router.navigate(['/admin']);
        },
        (error) => {
          console.error('Error adding game', error);
        }
      );
    }
  }  
}
