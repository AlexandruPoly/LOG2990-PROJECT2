import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ItemComponent } from '@app/components/item/item.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';
import { Tile } from '@app/interfaces/tile';

@Component({
    selector: 'app-tile',
    standalone: true,
    templateUrl: './tile.component.html',
    styleUrls: ['./tile.component.scss'],
    imports: [CommonModule, ItemComponent],
})
export class TileComponent {
    @Input() droppedItem: Item | null = null;
    @Input() tile: Tile;
    @Output() rightClickOnTile = new EventEmitter<Coordinate>();
    @Output() leftClickOnTile = new EventEmitter<Coordinate>();
    @Output() enterTile = new EventEmitter<Coordinate>();
    @Output() mouseUpTile = new EventEmitter<Coordinate>();
    @Output() itemDrag = new EventEmitter<Coordinate>();

    onTileClick(event: MouseEvent, coord: Coordinate) {
        event.preventDefault();
        if (event.button === 2) {
            this.rightClickOnTile.emit(coord);
        } else if (event.button === 0) {
            this.leftClickOnTile.emit(coord);
        }
    }
    onTileEnter(coord: Coordinate) {
        this.enterTile.emit(coord);
    }
    onTileMouseUp(coord: Coordinate) {
        this.mouseUpTile.emit(coord);
    }

    // Drag and drop pour item
    onDragOver(event: DragEvent): void {
        event.preventDefault();
    }

    onDrop(coord: Coordinate): void {
        this.itemDrag.emit(coord);
    }
}
