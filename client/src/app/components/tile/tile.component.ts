import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ItemComponent } from '@app/components/item/item.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';
import { Tile } from '@app/interfaces/tile';
import { DragService } from '@app/services/drag/drag.service';

@Component({
    selector: 'app-tile',
    standalone: true,
    templateUrl: './tile.component.html',
    styleUrls: ['./tile.component.scss'],
    imports: [CommonModule, ItemComponent],
})
export class TileComponent {
    constructor(private dragService: DragService) {}

    @Input() droppedItem: Item | null = null;
    @Input() tile: Tile;
    @Output() rightClickOnTile = new EventEmitter<Coordinate>();
    @Output() leftClickOnTile = new EventEmitter<Coordinate>();
    @Output() enterTile = new EventEmitter<Coordinate>();
    @Output() mouseUpTile = new EventEmitter<Coordinate>();
    @Output() itemDragOver = new EventEmitter<Coordinate>();

    drag: boolean = false;

    onTileClick(event: MouseEvent, coord: Coordinate) {
        document.body.style.cursor = 'default';
        event.preventDefault();
        if (event.button === 2) {
            this.rightClickOnTile.emit(coord);
        } else if (event.button === 0) {
            this.leftClickOnTile.emit(coord);
            if (this.tile.itemType) {
                document.body.style.cursor = 'grabbing';
                this.dragService.dragItem(this.tile.itemType, coord);
            }
        }
    }
    onMouseMove(event: MouseEvent) {
        this.drag = true;
    }
    onTileMouseUp(coord: Coordinate) {
        if (this.drag) {
            this.dragService.dragCoordinates(coord);
        } else {
            this.mouseUpTile.emit(coord);
        }
        document.body.style.cursor = 'default';
    }
    onTileEnter(coord: Coordinate) {
        this.enterTile.emit(coord);
    }

    // Drag and drop pour item
    onDragOver(event: DragEvent): void {
        event.preventDefault();
    }

    onDrop(coord: Coordinate): void {
        this.dragService.dragCoordinates(coord);
    }
}
