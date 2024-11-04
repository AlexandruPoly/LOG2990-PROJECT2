import { NgFor } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ItemComponent } from '@app/components/item/item.component';
import { GameDrawingComponent } from '@app/components/map-drawing/game-drawing.component';
import { TileComponent } from '@app/components/tile/tile.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { ItemService } from '@app/services/item/item.service';
import { FULL_MAP_DIMENSION } from 'src/const/const-game-map';

@Component({
    selector: 'app-game-map',
    standalone: true,
    templateUrl: './game-map.component.html',
    styleUrls: ['./game-map.component.scss'],
    imports: [TileComponent, ItemComponent, NgFor, GameDrawingComponent],
    providers: [ItemService],
})
export class GameMapComponent implements OnInit {
    @Input() gameMap: GameMap;
    @Output() leftClickOnTile = new EventEmitter<Coordinate>();
    @Output() rightClickOnTile = new EventEmitter<Coordinate>();
    @Output() leftEnterOnTile = new EventEmitter<Coordinate>();
    @Output() rightEnterOnTile = new EventEmitter<Coordinate>();
    @Output() mouseUpOnTile = new EventEmitter<Coordinate>();
    @Output() mouseHoverOnTile = new EventEmitter<Coordinate>();
    @Output() mouseLeaveOnTile = new EventEmitter<void>();
    @Output() itemDrop = new EventEmitter<Coordinate>();
    @Output() itemPickUp = new EventEmitter<Coordinate>();
    tileDimension: string;
    ifIsDown: boolean = false;
    isLeftClick: boolean = true;

    ngOnInit(): void {
        this.tileDimension = `${FULL_MAP_DIMENSION / this.gameMap.mapSize}%`;
    }

    onMouseUp(coord: Coordinate) {
        this.ifIsDown = false;
        this.mouseUpOnTile.emit(coord);
    }
    onMouseLeave() {
        this.ifIsDown = false;
    }
    contextMenu(event: MouseEvent) {
        event.preventDefault();
    }
    onMouseDown(event: MouseEvent) {
        if (event.button === 0) {
            this.isLeftClick = true;
            this.ifIsDown = true;
        } else if (event.button === 2) {
            this.isLeftClick = false;
            this.ifIsDown = true;
        }
    }
    onLeftClick(coord: Coordinate) {
        this.leftClickOnTile.emit(coord);
    }
    onRightClick(coord: Coordinate) {
        this.rightClickOnTile.emit(coord);
    }
    tileEntered(coord: Coordinate) {
        if (this.isLeftClick && this.ifIsDown) {
            this.leftEnterOnTile.emit(coord);
        } else if (this.ifIsDown) {
            this.rightEnterOnTile.emit(coord);
        } else {
            this.mouseHoverOnTile.emit(coord);
        }
    }
    onItemDrop(coord: Coordinate) {
        this.itemDrop.emit(coord);
    }
    onItemPickUp(coord: Coordinate) {
        this.itemPickUp.emit(coord);
    }
    tileLeft() {
        this.mouseLeaveOnTile.emit();
    }
}
