import { NgFor } from '@angular/common';
import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { ItemComponent } from '@app/components/item/item.component';
import { TileComponent } from '@app/components/tile/tile.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';
import { FULL_MAP_DIMENSION } from 'src/const/const-game-map';
import { ItemType } from 'src/const/const-items';
/* ES5 */

@Component({
    selector: 'app-game-map',
    standalone: true,
    templateUrl: './game-map.component.html',
    styleUrls: ['./game-map.component.scss'],
    imports: [TileComponent, ItemComponent, NgFor],
    providers: [ItemService],
})
export class GameMapComponent implements OnInit {
    constructor(@Inject(ItemService) private itemService: ItemService) {
        // Use itemService
    }

    @Input() gameMap: GameMap;
    @Output() leftClickOntile = new EventEmitter<Coordinate>();
    @Output() rightClickOnTile = new EventEmitter<Coordinate>();
    @Output() leftEnterOnTile = new EventEmitter<Coordinate>();
    @Output() rightEnterOnTile = new EventEmitter<Coordinate>();
    @Output() mouseUpOnTile = new EventEmitter<Coordinate>();
    @Output() itemDropped = new EventEmitter<Coordinate>();
    @Output() itemDragStart = new EventEmitter<String>();
    tileDimension: string;
    ifIsDown: boolean = false;
    isLeftClick: boolean = true;

    item1: Item = this.itemService.createItem(ItemType.Item1);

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
        this.leftClickOntile.emit(coord);
    }
    onRightClick(coord: Coordinate) {
        this.rightClickOnTile.emit(coord);
    }
    tileEntered(coord: Coordinate) {
        if (this.isLeftClick && this.ifIsDown) {
            this.leftEnterOnTile.emit(coord);
        } else if (this.ifIsDown) {
            this.rightEnterOnTile.emit(coord);
        }
    }

    onItemDrop(coord: Coordinate): void {
        this.itemDropped.emit(coord);
    }

    onItemDragStart(item: String): void {
        this.itemDragStart.emit(item);
        console.log('drag item');
    }

    onItemDragEnd(coord: Coordinate): void {
        this.itemDropped.emit(coord);
        console.log('drop item');
    }
}
