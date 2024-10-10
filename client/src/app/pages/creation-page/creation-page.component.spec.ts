// import { provideHttpClient } from '@angular/common/http';
// import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
// import { Router } from '@angular/router';
// import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
// import { mockGame2, mockGameValidNoId, mockGameInvisible } from '@app/mocks/mock-games';
// import { CreationPageComponent } from '@app/pages/creation-page/creation-page.component';
// import { of } from 'rxjs';
// import { CharacterService } from '@app/services/character/character.service';
// import { mockCharacter } from '@app/mocks/mock-character';

// describe('CreationPageComponent', () => {
//     let component: CreationPageComponent;
//     let fixture: ComponentFixture<CreationPageComponent>;
//     let mockDialog: jasmine.SpyObj<MatDialog>;
//     let mockRouter: jasmine.SpyObj<Router>;
//     let httpTestingController: HttpTestingController;
//     let mapService: MapCommunicationService;
//     let characterService: CharacterService;

//     beforeEach(async () => {
//         mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
//         mockRouter = jasmine.createSpyObj('Router', ['navigate']);

//         const mockDialogRef = {
//             afterClosed: () =>
//                 of({
//                     playerName: mockCharacter.name,
//                     selectedSkin: mockCharacter.skin,
//                     attributes: {
//                         health: mockCharacter.health,
//                         speed: mockCharacter.speed,
//                         damage: mockCharacter.damage,
//                         defense: mockCharacter.defense,
//                     },
//                     d6Attribute: mockCharacter.d6Attribute,
//                     d4Attribute: mockCharacter.d4Attribute,
//                 }),
//         } as MatDialogRef<unknown>;

//         mockDialog.open.and.returnValue(mockDialogRef);

//         await TestBed.configureTestingModule({
//             imports: [MatDialogModule, CreationPageComponent],
//             providers: [
//                 { provide: MatDialog, useValue: mockDialog },
//                 { provide: Router, useValue: mockRouter },
//                 provideHttpClient(),
//                 provideHttpClientTesting(),
//                 MapCommunicationService,
//                 CharacterService,
//             ],
//         }).compileComponents();

//         mapService = TestBed.inject(MapCommunicationService);
//         characterService = TestBed.inject(CharacterService);
//         httpTestingController = TestBed.inject(HttpTestingController);
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(CreationPageComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();

//         component.selectedMap.set(null);
//         mapService.gamesSummary.set([mockGame2, mockGameValidNoId, mockGameInvisible]);

//         const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
//         expect(req.request.method).toBe('GET');
//         req.flush([mockGame2, mockGameValidNoId]);
//     });

//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should navigate after dialog is closed with valid result', async () => {
//         spyOn(characterService, 'createCharacter').and.returnValue(mockCharacter);
//         spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGame2);

//         component.selectedMap.set(mockGame2);

//         await component.createCharacter();

//         expect(mockRouter.navigate).toHaveBeenCalledWith(['/loading'], { state: { character: mockCharacter, gameMap: mockGame2 } });
//     });

//     it('should show error box when createCharacter is called with a non-existent map', async () => {
//         spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGameValidNoId);

//         component.selectedMap.set(mockGameValidNoId);

//         await component.createCharacter();

//         expect(component.showErrorBox).toBeTrue();
//         expect(mockRouter.navigate).not.toHaveBeenCalled();
//     });

//     it('should show error box when createCharacter is called with an invisible map', async () => {
//         spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGameInvisible);

//         component.selectedMap.set(mockGameInvisible);

//         await component.createCharacter();

//         expect(component.showErrorBox).toBeTrue();
//         expect(mockRouter.navigate).not.toHaveBeenCalled();
//     });

//     it('should clear error box when onClearError is called', () => {
//         component.showErrorBox = true;

//         component.onClearError();

//         expect(component.showErrorBox).toBeFalse();
//     });

//     it('should navigate to main menu when goBackToMenu is called', () => {
//         component.goBackToMenu();

//         expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
//     });

//     it('should set selected map when onMapSelected is called', () => {
//         component.onMapSelected(mockGame2);

//         expect(mapService.selectedGame()).toEqual(mockGame2);
//     });
// });
