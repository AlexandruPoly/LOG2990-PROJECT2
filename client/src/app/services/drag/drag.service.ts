import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map'; // Adjust the import path as necessary

@Injectable({
    providedIn: 'root',
})
export class DragService {
    gameMap: GameMap = {
        mapName: '',
        mapGrid: [],
        mapSize: 0,
        gameMode: '',
        mapImage: null,
        isVisible: false,
        mapComment: '',
        lastModified: '',
    };
    itemDragged: string = '';

    setGameMap(GameMap: GameMap): void {
        this.gameMap = GameMap;
    }

    addItemToTile(coord: Coordinate) {
        this.gameMap.mapGrid[coord.x][coord.y].itemType = this.itemDragged;
    }

    removeItemFromTile(coord: Coordinate) {
        this.gameMap.mapGrid[coord.x][coord.y].itemType = undefined;
    }

    dragCoordinates(coord: Coordinate) {
        this.addItemToTile(coord);
        this.itemDragged = '';
    }

    dragItem(itemType: string, coord: Coordinate) {
        this.itemDragged = itemType;
        this.removeItemFromTile(coord);
    }
}
