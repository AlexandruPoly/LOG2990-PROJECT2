import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';

@Component({
    selector: 'app-game-dialog',
    template: `
        <h1 mat-dialog-title>Création de personnage</h1>
        <div mat-dialog-content>
            <p>Veuillez choisir un personnage</p>
            <mat-form-field>
                <mat-label>Personnages</mat-label>
                <mat-select>
                    <mat-option style="background-image:character1.png;"></mat-option>
                    <mat-option style="background-image:character2.png;"></mat-option>
                    <mat-option style="background-image:character3.png;"></mat-option>
                </mat-select>
            </mat-form-field>
            <p>Veuillez ajouter un bonus de 2 aux attributs <i>vie</i> ou <i>rapidité</i></p>
            <p>Vie</p>
            <p>Rapidité</p>
            <p>Défense</p>
            <p>Attaque</p>
            <mat-form-field>
                <mat-label>Attributs</mat-label>
                <mat-select>
                    <mat-option value="one">Vie</mat-option>
                    <mat-option value="two">Rapidité</mat-option>
                </mat-select>
            </mat-form-field>
            <p>Veuillez choisir quel attribut auquel ajouter D4 ou D6</p>
            <mat-form-field>
                <mat-label>Attributs</mat-label>
                <mat-select>
                    <mat-option value="one">Défense</mat-option>
                    <mat-option value="two">Attque</mat-option>
                </mat-select>
            </mat-form-field>
        </div>
        <div mat-dialog-actions>
            <button mat-button (click)="onCancel()">Annuler</button>
            <button mat-button (click)="onConfirm()" cdkFocusInitial>Confirmer</button>
        </div>
    `,
    standalone: true,
    imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule],
})
export class GameDialogComponent {
    images = [
        { src: 'character1.png', name: 'Perso1' },
        { src: 'character2.png', name: 'Perso2' },
        { src: 'character3.png', name: 'Perso3' },
    ];

    character: string = '';
    bonus: string = '';

    selectedImage = null;

    constructor(public dialogRef: MatDialogRef<GameDialogComponent>) {}

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        this.dialogRef.close({ character: this.character, bonus: this.bonus });
    }
}
