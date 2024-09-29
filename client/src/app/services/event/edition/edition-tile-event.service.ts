import { Injectable } from '@angular/core';
// import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})
export class EditionEventService {
    selectedTile: TileType = TileType.Ground;
    gameMap: GameMap;
    // changeSelectedTile(tileType: TileType) {
    //     this.selectedTile = tileType;
    // }
    // emitRightClick(coord: Coordinate) {
    //     console.log(coord);
    // }

    // changeTile(coord: Coordinate) {
    //     console.log(coord);
    // }

    // emitEnterTile(coord: Coordinate) {
    //     console.log(coord);
    // }

    // emitMouseUpTile(coord: Coordinate) {
    //     console.log(coord);
    // }

    // emitItemDrag(coord: Coordinate) {
    //     console.log(coord);
    // }
}
