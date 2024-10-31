import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';
import { EditionPageItemGroupService } from '@app/services/edition-page-item-group/edition-page-item-group.service';
import { TileType } from 'src/const/const-tile';
import { TileComponent } from './tile.component';
describe('TileComponent', () => {
    let component: TileComponent;
    let fixture: ComponentFixture<TileComponent>;
    let itemContainerSpy: jasmine.SpyObj<EditionPageItemGroupService>;
    beforeEach(() => {
        itemContainerSpy = jasmine.createSpyObj('ItemContainerService', ['dragCoordinates', 'dragItemFromTile']);
        TestBed.configureTestingModule({
            imports: [TileComponent],
            providers: [{ provide: EditionPageItemGroupService, useValue: itemContainerSpy }],
        }).compileComponents();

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
    it('should set drag to true on mouse move', () => {
        component.onMouseMove();
        expect(component.drag).toBeTrue();
    });
    it('should emit leftClickOnTile event on left click', () => {
        spyOn(component.leftClickOnTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        const event = new MouseEvent('click', { button: 0 });
        component.onTileClick(event, coord);
        expect(component.leftClickOnTile.emit).toHaveBeenCalledWith(coord);
    });
    it('should call dragItemFromTile on left click', () => {
        spyOn(component.leftClickOnTile, 'emit');
        const coord: Coordinate = { x: 1, y: 1 };
        const event = new MouseEvent('click', { button: 0 });
        component.tile.itemType = 'a';
        component.onTileClick(event, coord);
        expect(itemContainerSpy.dragItemFromTile).toHaveBeenCalledWith('a', coord);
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
    it('should call dragCoordinates if drag is true', () => {
        const coord: Coordinate = { x: 1, y: 1 };
        component.drag = true;
        component.onTileMouseUp(coord);
        expect(itemContainerSpy.dragCoordinates).toHaveBeenCalledWith(coord);
    });

    it('should call dragCoordinates event on mouse drop', () => {
        const coord: Coordinate = { x: 1, y: 1 };
        component.onDrop(coord);
        expect(itemContainerSpy.dragCoordinates).toHaveBeenCalledWith(coord);
    });

    it('should call onDrop when drop event occurs', () => {
        spyOn(component, 'onDrop');
        const coord: Coordinate = { x: 1, y: 1 };
        component.onDrop(coord);
        expect(component.onDrop).toHaveBeenCalledWith(coord);
    });
    it('should call onDrag when Drag event occurs', () => {
        const event = new DragEvent('dragover');
        spyOn(event, 'preventDefault');
        component.onDragOver(event);
        expect(event.preventDefault).toHaveBeenCalled();
    });
});
