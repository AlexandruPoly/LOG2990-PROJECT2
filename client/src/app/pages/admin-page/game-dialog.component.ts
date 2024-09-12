import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-game-dialog',
    template: `
        <h1 mat-dialog-title>Création d'un Nouveau Jeu</h1>
        <div mat-dialog-content>
            <p>Veuillez entrer la taille de la carte et le mode de jeu</p>
            <mat-form-field>
                <input matInput placeholder="Taille de la Carte" [(ngModel)]="mapSize" />
            </mat-form-field>
            <mat-form-field>
                <input matInput placeholder="Mode de Jeu" [(ngModel)]="gameMode" />
            </mat-form-field>
        </div>
        <div mat-dialog-actions>
            <button mat-button (click)="onCancel()">Annuler</button>
            <button mat-button (click)="onConfirm()" cdkFocusInitial>Confirmer</button>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
})
export class GameDialogComponent {
    mapSize: string = '';
    gameMode: string = '';

    constructor(public dialogRef: MatDialogRef<GameDialogComponent>) {}

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        this.dialogRef.close({ mapSize: this.mapSize, gameMode: this.gameMode });
    }
}
