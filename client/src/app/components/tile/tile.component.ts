import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ItemComponent } from '@app/components/item/item.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';
import { Tile } from '@app/interfaces/tile';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';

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
    @Output() leaveTile = new EventEmitter<void>();
    @Output() mouseUpTile = new EventEmitter<Coordinate>();
    @Output() itemDragOver = new EventEmitter<Coordinate>();
    drag: boolean = false;
    constructor(private itemContainerService: ItemContainerService) {}

    onTileClick(event: MouseEvent, coord: Coordinate) {
        document.body.style.cursor = 'default';
        event.preventDefault();

        if (event.button === 2) {
            this.rightClickOnTile.emit(coord);
        } else if (event.button === 0) {
            this.leftClickOnTile.emit(coord);
            if (this.tile.itemType) {
                document.body.style.cursor = 'grabbing';
                this.itemContainerService.dragItemFromTile(this.tile.itemType, coord);
            }
        }
    }
    onMouseMove() {
        this.drag = true;
    }
    onTileMouseUp(coord: Coordinate) {
        this.mouseUpTile.emit(coord);
        if (this.drag) {
            this.itemContainerService.dragCoordinates(coord);
            this.drag = false;
        }
        document.body.style.cursor = 'default';
    }
    
    onTileEnter(coord: Coordinate) {
        this.enterTile.emit(coord);
    }

    onTileLeave() {
        this.enterTile.emit();
    }

    onDragOver(event: DragEvent): void {
        event.preventDefault();
    }

    onDrop(coord: Coordinate): void {
        this.itemContainerService.dragCoordinates(coord);
    }
}
