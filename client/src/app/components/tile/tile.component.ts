import { Component, Input, OnInit } from '@angular/core';
import { CLOSED_DOOR_URL, GROUND_URL, ICE_URL, OPENED_DOOR_URL, TileType, WALL_URL, WATER_URL } from 'src/const/const-tile';

@Component({
    selector: 'tile',
    standalone: true,
    templateUrl: './tile.component.html',
    styleUrls: ['./tile.component.scss'],
})
export class Tile implements OnInit {
    @Input() type: TileType;
    tileUrl: string;
    ngOnInit() {
        this.changeTile(this.type);
    }
    click() {
        this.changeTile(TileType.Ice);
    }
    changeTile(tileType: TileType) {
        switch (tileType) {
            case TileType.Ice:
                this.tileUrl = ICE_URL;
                break;
            case TileType.Ground:
                this.tileUrl = GROUND_URL;
                break;
            case TileType.Wall:
                this.tileUrl = WALL_URL;
                break;
            case TileType.ClosedDoor:
                if (this.type === TileType.ClosedDoor) {
                    this.type = TileType.OpenedDoor;
                    this.tileUrl = OPENED_DOOR_URL;
                    return;
                }
                this.tileUrl = CLOSED_DOOR_URL;
                break;
            case TileType.OpenedDoor:
                this.tileUrl = OPENED_DOOR_URL;
                break;
            case TileType.Water:
                this.tileUrl = WATER_URL;
                break;
        }
        this.type = tileType;
    }
}
