import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { GameMap } from '@app/interfaces/game-map';
import { CreationPageComponent } from '@app/pages/creation-page/creation-page.component';
import { of } from 'rxjs';

describe('CreationPageComponent', () => {
    let component: CreationPageComponent;
    let fixture: ComponentFixture<CreationPageComponent>;
    let mockDialog: jasmine.SpyObj<MatDialog>;
    let mockRouter: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [HttpClientTestingModule, MatDialogModule, CreationPageComponent],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: Router, useValue: mockRouter },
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

    it('should open dialog when chooseCharacter is called', () => {
        const mockDialogRef = {
            afterClosed: () => of({ playerName: 'testPlayer', selectedCharacter: {}, bonus: 0, d6Attribute: 1, d4Attribute: 1 }),
        } as MatDialogRef<any>;
        mockDialog.open.and.returnValue(mockDialogRef);

        component.chooseCharacter();

        expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should navigate after dialog is closed with valid result', () => {
        const mockDialogRef = {
            afterClosed: () =>
                of({
                    playerName: 'testPlayer',
                    selectedCharacter: 'Warrior',
                    bonus: 10,
                    d6Attribute: 4,
                    d4Attribute: 2,
                }),
        } as MatDialogRef<any>;
        mockDialog.open.and.returnValue(mockDialogRef);

        component.chooseCharacter();

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/game'], {
            state: {
                playerName: 'testPlayer',
                character: 'Warrior',
                bonus: 10,
                selectedGame: component.selectedmap,
                d6Attribute: 4,
                d4Attribute: 2,
            },
        });
    });

    it('should set selected map when onMapSelected is called', () => {
        const mockMap: GameMap = {
            _id: '1',
            mapName: 'Test Map',
            mapComment: 'A test map',
            mapGrid: [],
            mapSize: 0,
            gameMode: '',
            mapImage: null,
            spawnPointNumber: 0,
            objectNumber: 0,
            isVisible: false,
            spawnPointCoord: [],
            objectCoord: [],
            lastModified: '',
        };

        component.onMapSelected(mockMap);

        expect(component.selectedmap).toEqual(mockMap);
    });
});
