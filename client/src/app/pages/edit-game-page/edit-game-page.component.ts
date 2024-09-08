import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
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
export class EditGamePageComponent {
  newGame = {
    name: '',
    mapSize: '',
    gameMode: '',
    lastModified: '',
    isVisible: true
  };

  constructor(private http: HttpClient, private router: Router) {}

  onSubmit(): void {
    // Automatically set lastModified to current date
    this.newGame.lastModified = new Date().toISOString().split('T')[0];  // Set to today's date

    this.http.post('http://localhost:3000/api/games', this.newGame).subscribe(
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
