import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMode, MAP_BIG_SIZE, MAP_MEDIUM_SIZE, MAP_SMALL_SIZE, NbPlayers, NbTile } from 'src/const/const-game-map';

@Component({
    selector: 'app-create-game-dialog',
    templateUrl: 'create-game-dialog.component.html',
    styleUrls: ['create-game-dialog.component.scss'],
    standalone: true,
    imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, EightBitButtonComponent, CommonModule],
})
export class CreateGameDialogComponent {
    mapSize: number = MAP_SMALL_SIZE;
    gameMode: string = GameMode.Classic;
    nbPlayers: number = NbPlayers.SmallSizeMap;
    nbTile: string = NbTile.SmallSizeMap;

    constructor(public dialogRef: MatDialogRef<CreateGameDialogComponent>) {}

    onMapSizeChange() {
        switch (Number(this.mapSize)) {
            case MAP_SMALL_SIZE:
                this.nbPlayers = NbPlayers.SmallSizeMap;
                this.nbTile = NbTile.SmallSizeMap;
                break;
            case MAP_MEDIUM_SIZE:
                this.nbPlayers = NbPlayers.MediumSizeMap;
                this.nbTile = NbTile.MediumSizeMap;
                break;
            case MAP_BIG_SIZE:
                this.nbPlayers = NbPlayers.BigSizeMap;
                this.nbTile = NbTile.BigSizeMap;
                break;
            default:
                this.nbPlayers = NbPlayers.Default;
                this.nbTile = NbTile.Default;
                break;
        }
    }

    onGameModeSizeChange() {
        switch (this.gameMode) {
            case GameMode.Classic:
                this.gameMode = GameMode.Classic;
                break;
            case GameMode.CTF:
                this.gameMode = GameMode.CTF;
                break;
            default:
                this.gameMode = GameMode.Classic;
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
