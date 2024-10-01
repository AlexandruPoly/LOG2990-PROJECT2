import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { mockGame2 } from '@app/mocks/mock-games';
import { CreationPageComponent } from '@app/pages/creation-page/creation-page.component';
import { of } from 'rxjs';
import { CharacterService } from '@app/services/character/character.service';
import { Character } from '@app/interfaces/character';

describe('CreationPageComponent', () => {
    let component: CreationPageComponent;
    let fixture: ComponentFixture<CreationPageComponent>;
    let mockDialog: jasmine.SpyObj<MatDialog>;
    let mockRouter: jasmine.SpyObj<Router>;
    let httpTestingController: HttpTestingController;
    let mapService: MapCommunicationService;
    let characterService: CharacterService;

    beforeEach(async () => {
        mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [MatDialogModule, CreationPageComponent],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: Router, useValue: mockRouter },
                provideHttpClient(),
                provideHttpClientTesting(),
                MapCommunicationService,
                CharacterService,
            ],
        }).compileComponents();


        mapService = TestBed.inject(MapCommunicationService);
        characterService = TestBed.inject(CharacterService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CreationPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        mapService.gamesSummary.set([mockGame2]);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should open dialog when createCharacter is called', async () => {
        const mockDialogRef = {
            afterClosed: () => of({ playerName: 'testPlayer', selectedCharacter: {}, bonus: 0, d6Attribute: 1, d4Attribute: 1 }),
        } as MatDialogRef<unknown>;
        mockDialog.open.and.returnValue(mockDialogRef);
        component.selectedMap.set(mockGame2);

        await component.createCharacter();

        expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should navigate after dialog is closed with valid result', async () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame2]);

        const mockCharacter = {
            name: 'name',
            id: '123',
            skin: { name: 'skin', skinUrl: 'url' }, // Mock `Skin` object
            health: 6,
            speed: 4,
            damage: 4,
            defense: 4,
            d6Attribute: 'defense',
            d4Attribute: 'damage',
        } as Character;

        const mockDialogRef = {
            afterClosed: () =>
                of({
                    playerName: mockCharacter.name,
                    selectedSkin: mockCharacter.skin,
                    attributes: { health: mockCharacter.health, speed: mockCharacter.speed, damage: mockCharacter.damage, defense: mockCharacter.defense },
                    d6Attribute: mockCharacter.d6Attribute,
                    d4Attribute: mockCharacter.d4Attribute,
                }),
        } as MatDialogRef<unknown>;
        
        mockDialog.open.and.returnValue(mockDialogRef);

        spyOn(characterService, 'createCharacter').and.returnValue(mockCharacter);
        
        spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGame2);

        component.selectedMap.set(mockGame2);

        await component.createCharacter();

        mockDialogRef.afterClosed().subscribe(); 

        expect(mockRouter.navigate).toHaveBeenCalledWith(
            ['/loading'],
            { state: { character: mockCharacter, gameMap: mockGame2 } },
        );
    });

    it('should not open dialog if player has not selected a map', () => {
        component.selectedMap.set(null);

        component.createCharacter();

        expect(mockDialog.open).not.toHaveBeenCalled();
    });

    it('should navigate to main menu when goBackToMenu is called', () => {
        component.goBackToMenu();

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    });
});
