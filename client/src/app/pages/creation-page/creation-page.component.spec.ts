// import { HttpClientModule } from '@angular/common/http'; // Import the module, not HttpClient directly
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { Router } from '@angular/router';
// import { mockGame1 } from '@app/mocks/mock-games';
// import { CreationPageComponent } from '@app/pages/creation-page/creation-page.component';

// describe('CreationPageComponent', () => {
//     let component: CreationPageComponent;
//     let fixture: ComponentFixture<CreationPageComponent>;
//     let mockDialog: jasmine.SpyObj<MatDialog>;
//     let mockRouter: jasmine.SpyObj<Router>;

//     beforeEach(async () => {
//         mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
//         mockRouter = jasmine.createSpyObj('Router', ['navigate']);

//         await TestBed.configureTestingModule({
//             imports: [MatDialogModule, CreationPageComponent, HttpClientModule],
//             providers: [
//                 { provide: MatDialog, useValue: mockDialog },
//                 { provide: Router, useValue: mockRouter },
//             ],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(CreationPageComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });

//     /*
//     it('should open dialog when createCharacter is called', () => {
//         const mockDialogRef = {
//             afterClosed: () => of({ playerName: 'testPlayer', selectedCharacter: {}, bonus: 0, d6Attribute: 1, d4Attribute: 1 }),
//         } as MatDialogRef<unknown>;
//         mockDialog.open.and.returnValue(mockDialogRef);
//         component.selectedmap = mockGame1;

//         component.createCharacter();

//         expect(mockDialog.open).toHaveBeenCalled();
//     });

//     it('should navigate after dialog is closed with valid result', () => {
//         const mockDialogRef = {
//             afterClosed: () =>
//                 of({
//                     playerName: 'testPlayer',
//                     selectedSkin: 'Skin 1',
//                     attributes: { health: 12, speed: 2, damage: 2, defense: 2 },
//                     d6Attribute: 4,
//                     d4Attribute: 2,
//                 }),
//         } as MatDialogRef<unknown>;
//         mockDialog.open.and.returnValue(mockDialogRef);
//         component.selectedmap = mockGame1;

//         component.createCharacter();

//         mockDialogRef.afterClosed().subscribe(); // Trigger the subscription

//         expect(mockRouter.navigate).toHaveBeenCalledWith(['/loading'], {
//             state: {
//                 playerName: 'testPlayer',
//                 character: 'Skin 1',
//                 attributes: { health: 12, speed: 2, damage: 2, defense: 2 },
//                 selectedGame: component.selectedmap,
//                 d6Attribute: 4,
//                 d4Attribute: 2,
//             },
//         });
//     });*/

//     it('should set selected map when onMapSelected is called', () => {
//         component.onMapSelected(mockGame1);

//         expect(component.selectedmap).toEqual(mockGame1);
//     });
// });
