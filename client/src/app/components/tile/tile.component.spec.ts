// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { By } from '@angular/platform-browser';
// import { Coordinate } from '@app/interfaces/coordinate';
// import { TileComponent } from './tile.component';

// describe('TileComponent', () => {
//     let component: TileComponent;
//     let fixture: ComponentFixture<TileComponent>;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             declarations: [TileComponent],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(TileComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should emit clickOnTile event with correct coordinate', () => {
//         const coord: Coordinate = { x: 1, y: 2 };
//         spyOn(component.clickOnTile, 'emit');

//         component.getCoord(coord);

//         expect(component.clickOnTile.emit).toHaveBeenCalledWith(coord);
//     });

//     // it('should have correct @Input properties', () => {
//     //     const tile: Tile = { id: 1, color: 'red' };
//     //     const tileDimension = '100px';

//     //     component.tile = tile;
//     //     component.tileDimension = tileDimension;

//     //     fixture.detectChanges();

//     //     expect(component.tile).toEqual(tile);
//     //     expect(component.tileDimension).toEqual(tileDimension);
//     // });

//     it('should render tile with correct dimension', () => {
//         const tileDimension = '100px';
//         component.tileDimension = tileDimension;

//         fixture.detectChanges();

//         const tileElement = fixture.debugElement.query(By.css('.tile'));
//         expect(tileElement.styles['width']).toBe(tileDimension);
//         expect(tileElement.styles['height']).toBe(tileDimension);
//     });

//     it('should call getCoord on tile click', () => {
//         const coord: Coordinate = { x: 1, y: 2 };
//         spyOn(component, 'getCoord');

//         const tileElement = fixture.debugElement.query(By.css('.tile'));
//         tileElement.triggerEventHandler('click', coord);

//         expect(component.getCoord).toHaveBeenCalledWith(coord);
//     });
// });
