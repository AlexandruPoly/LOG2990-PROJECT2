import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapComponent } from './game-map.component';

describe('GameMapComponent', () => {
    let component: GameMapComponent;
    let fixture: ComponentFixture<GameMapComponent>;
    let mockGame1: GameMap;
    beforeEach(() => {
        fixture = TestBed.createComponent(GameMapComponent);
        mockGame1 = {
            _id: '1',
            mapSize: 2,
            mapGrid: [[], []],
            mapName: 'Game 1',
            gameMode: 'Classic',
            mapImage: null,
            isVisible: true,
            mapComment: 'Allo',
            lastModified: '',
        };
        component = fixture.componentInstance;
        component.gameMap = mockGame1;

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set ifIsDown to false on mouse leave', () => {
        component.onMouseLeave();
        expect(component.ifIsDown).toBeFalse();
    });

    it('should prevent default context menu on right click', () => {
        const event = new MouseEvent('contextmenu');
        spyOn(event, 'preventDefault');
        component.contextMenu(event);
        expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should set isLeftClick and ifIsDown on left mouse down', () => {
        const event = new MouseEvent('mousedown', { button: 0 });
        component.onMouseDown(event);
        expect(component.isLeftClick).toBeTrue();
        expect(component.ifIsDown).toBeTrue();
    });

    it('should set isLeftClick to false and ifIsDown on right mouse down', () => {
        const event = new MouseEvent('mousedown', { button: 2 });
        component.onMouseDown(event);
        expect(component.isLeftClick).toBeFalse();
        expect(component.ifIsDown).toBeTrue();
    });

    it('should emit leftClickOntile event on left click', () => {
        spyOn(component.leftClickOnTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onLeftClick(coord);
        expect(component.leftClickOnTile.emit).toHaveBeenCalledWith(coord);
    });

    it('should emit rightClickOnTile event on right click', () => {
        spyOn(component.rightClickOnTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onRightClick(coord);
        expect(component.rightClickOnTile.emit).toHaveBeenCalledWith(coord);
    });

    it('should emit leftEnterOnTile event on tile enter with left click down', () => {
        spyOn(component.leftEnterOnTile, 'emit');
        component.isLeftClick = true;
        component.ifIsDown = true;
        const coord: Coordinate = { x: 1, y: 1 };
        component.tileEntered(coord);
        expect(component.leftEnterOnTile.emit).toHaveBeenCalledWith(coord);
    });

    it('should emit rightEnterOnTile event on tile enter with right click down', () => {
        spyOn(component.rightEnterOnTile, 'emit');
        component.isLeftClick = false;
        component.ifIsDown = true;
        const coord: Coordinate = { x: 1, y: 1 };
        component.tileEntered(coord);
        expect(component.rightEnterOnTile.emit).toHaveBeenCalledWith(coord);
    });
    it('should emit hoverOntile event on tile enter with no Click', () => {
        spyOn(component.mouseHoverOnTile, 'emit');
        component.isLeftClick = false;
        component.ifIsDown = false;
        const coord: Coordinate = { x: 1, y: 1 };
        component.tileEntered(coord);
        expect(component.mouseHoverOnTile.emit).toHaveBeenCalledWith(coord);
    });
    it('should emit onMouseUp event on mouse up on a tile', () => {
        spyOn(component.mouseUpOnTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onMouseUp(coord);
        expect(component.mouseUpOnTile.emit).toHaveBeenCalledWith(coord);
    });
    it('should emit mouseLeaveOnTile event on mouse leave', () => {
        spyOn(component.mouseLeaveOnTile, 'emit');
        component.tileLeft();
        expect(component.mouseLeaveOnTile.emit).toHaveBeenCalled();
    });
    it('should emit itemDrop event on item drop', () => {
        spyOn(component.itemDrop, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onItemDrop(coord);
        expect(component.itemDrop.emit).toHaveBeenCalledWith(coord);
    });
    it('should emit itemPickUp event on item pick up', () => {
        spyOn(component.itemPickUp, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onItemPickUp(coord);
        expect(component.itemPickUp.emit).toHaveBeenCalledWith(coord);
    });
});
