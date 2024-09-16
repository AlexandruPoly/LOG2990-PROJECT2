import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { MAP_BIG_SIZE, MAP_MEDIUM_SIZE, MAP_SMALL_SIZE } from 'src/const/const-game-map';

@Component({
    selector: 'app-game-dialog',
    templateUrl: 'game-dialog.component.html',
    styleUrls: ['game-dialog.component.scss'],
    standalone: true,
    imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, EightBitButtonComponent, CommonModule],
})
export class GameDialogComponent {
    mapSize: number = 0;
    gameMode: string = '';
    nbPlayers: number = 0;
    nbTile: string = '0';

    constructor(public dialogRef: MatDialogRef<GameDialogComponent>) {}

    onMapSizeChange() {
        switch (Number(this.mapSize)) {
            case MAP_SMALL_SIZE:
                this.nbPlayers = 2;
                this.nbTile = '100 (10x10)';
                break;
            case MAP_MEDIUM_SIZE:
                this.nbPlayers = 4;
                this.nbTile = '100 (10x10)';
                break;
            case MAP_BIG_SIZE:
                this.nbPlayers = 6;
                this.nbTile = '400 (20x20)';
                break;
            default:
                this.nbPlayers = 0;
                this.nbTile = '0';
                break;
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        this.dialogRef.close({ mapSize: this.mapSize, gameMode: this.gameMode });
    }
}
