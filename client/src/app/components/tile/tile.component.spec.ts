import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';
import { TileType } from 'src/const/const-tile';
import { TileComponent } from './tile.component';

describe('TileComponent', () => {
    let component: TileComponent;
    let fixture: ComponentFixture<TileComponent>;

    beforeEach(() => {
        fixture = TestBed.createComponent(TileComponent);
        component = fixture.componentInstance;
        const tile: Tile = { tileCoord: { x: 1, y: 1 }, tileType: TileType.Ground, tileUrl: 'a' };
        component.tile = tile;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should emit rightClickOnTile event on right click', () => {
        spyOn(component.rightClickOnTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        const event = new MouseEvent('click', { button: 2 });
        component.onTileClick(event, coord);
        expect(component.rightClickOnTile.emit).toHaveBeenCalledWith(coord);
    });

    it('should emit leftClickOnTile event on left click', () => {
        spyOn(component.leftClickOnTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        const event = new MouseEvent('click', { button: 0 });
        component.onTileClick(event, coord);
        expect(component.leftClickOnTile.emit).toHaveBeenCalledWith(coord);
    });

    it('should emit enterTile event on tile enter', () => {
        spyOn(component.enterTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onTileEnter(coord);
        expect(component.enterTile.emit).toHaveBeenCalledWith(coord);
    });

    it('should emit mouseUpTile event on mouse up', () => {
        spyOn(component.mouseUpTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onTileMouseUp(coord);
        expect(component.mouseUpTile.emit).toHaveBeenCalledWith(coord);
    });
});
