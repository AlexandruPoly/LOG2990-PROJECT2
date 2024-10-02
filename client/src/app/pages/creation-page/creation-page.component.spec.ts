import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { mockGame1 } from '@app/mocks/mock-games';
import { CreationPageComponent } from '@app/pages/creation-page/creation-page.component';
import { CharacterService } from '@app/services/character/character.service';
import { mockCharacter } from '@app/mocks/mock-character'; // Import the mock character

describe('CreationPageComponent', () => {
    let component: CreationPageComponent;
    let fixture: ComponentFixture<CreationPageComponent>;
    let mockDialog: jasmine.SpyObj<MatDialog>;
    let mockRouter: jasmine.SpyObj<Router>;
    let mockCharacterService: jasmine.SpyObj<CharacterService>;

    beforeEach(async () => {
        mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);
        mockCharacterService = jasmine.createSpyObj('CharacterService', ['createCharacter']);

        await TestBed.configureTestingModule({
            imports: [MatDialogModule, CreationPageComponent],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: Router, useValue: mockRouter },
                { provide: CharacterService, useValue: mockCharacterService },
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CreationPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should open dialog when createCharacter is called with a selected map', () => {
        const mockDialogRef = {
            afterClosed: () =>
                of({ playerName: 'testPlayer', selectedSkin: mockCharacter.skin, attributes: {}, d6Attribute: 'defense', d4Attribute: 'damage' }),
        } as MatDialogRef<unknown>;
        mockDialog.open.and.returnValue(mockDialogRef);
        component.selectedMap = mockGame1;

        component.createCharacter();

        expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should set error message when createCharacter is called without a selected map', () => {
        component.createCharacter();

        expect(component.showErrorBox).toBeTrue();
        expect(component.errorMessage).toBe('Veuillez choisir une carte avant de continuer');
    });

    it('should navigate after dialog is closed with valid result', () => {
        const mockDialogRef = {
            afterClosed: () =>
                of({
                    playerName: 'testPlayer',
                    selectedSkin: mockCharacter.skin,
                    attributes: { health: 12, speed: 2, damage: 2, defense: 2 },
                    d6Attribute: 'defense',
                    d4Attribute: 'damage',
                }),
        } as MatDialogRef<unknown>;
        mockDialog.open.and.returnValue(mockDialogRef);
        component.selectedMap = mockGame1;

        component.createCharacter();

        mockDialogRef.afterClosed().subscribe(); // Trigger the subscription

        expect(mockCharacterService.createCharacter).toHaveBeenCalledWith(
            'testPlayer',
            mockCharacter.skin,
            { health: 12, speed: 2, damage: 2, defense: 2 },
            'defense',
            'damage',
        );
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/loading'], {
            state: { character: component.character, gameMap: component.selectedMap },
        });
    });

    it('should set selected map when onMapSelected is called', () => {
        component.onMapSelected(mockGame1);

        expect(component.selectedMap).toEqual(mockGame1);
    });

    it('should clear error when onClearError is called', () => {
        component.showErrorBox = true;
        component.errorMessage = 'Some error';

        component.onClearError();

        expect(component.showErrorBox).toBeFalse();
        expect(component.errorMessage).toBe('');
    });

    it('should navigate back to the menu when goBackToMenu is called', () => {
        component.goBackToMenu();

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    });
});
