import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';

@Component({
    selector: 'app-tile',
    standalone: true,
    templateUrl: './tile.component.html',
    styleUrls: ['./tile.component.scss'],
})
export class TileComponent {
    @Input() tile: Tile;
    @Output() changeTile = new EventEmitter<Coordinate>();
    @Output() deleteTile = new EventEmitter<Coordinate>();
    @Output() enterTile = new EventEmitter<Coordinate>();
    changeTileClick(event: MouseEvent, coord: Coordinate) {
        event.preventDefault();
        if(event.button===0){
            console.log("click Gauche");
            this.changeTile.emit(coord);
        }else if(event.button===2){
            event.preventDefault();
            console.log("click droit");
            this.deleteTile.emit(coord);
        }
        
    }
    
    changeTileEnter(coord: Coordinate) {
        this.enterTile.emit(coord);
    }        
}
