import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { mockGame1, mockGame2 } from '@app/mocks/mock-games';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { of } from 'rxjs';
import { AdminPageComponent } from './admin-page.component';

describe('AdminPageComponent', () => {
    let component: AdminPageComponent;
    let fixture: ComponentFixture<AdminPageComponent>;
    let httpTestingController: HttpTestingController;
    let router: Router;
    let mapService: MapCommunicationService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MatDialogModule, BrowserAnimationsModule, AdminPageComponent],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), MatDialog, MapCommunicationService],
        }).compileComponents();

        mapService = TestBed.inject(MapCommunicationService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AdminPageComponent);
        component = fixture.componentInstance;
        router = TestBed.inject(Router);

        spyOn(mapService, 'fetchGameSummaries').and.callThrough();

        mapService.gamesSummary.set([mockGame1, mockGame2]);

        fixture.detectChanges();
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should create the component', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        expect(component).toBeTruthy();
    });

    it('should fetch game summaries on initialization', () => {
        expect(mapService.fetchGameSummaries).toHaveBeenCalled();

        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        const gamesValue = component.games();
        expect(gamesValue.length).toBe(2);
        expect(gamesValue[0].mapName).toBe('Game 1');
        expect(gamesValue[1].mapName).toBe('Game 2');
    });

    it('should toggle game visibility', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        component.toggleVisibility(mockGame1);
        expect(mockGame1.isVisible).toBe(false);

        const reqVis = httpTestingController.expectOne('http://localhost:3000/api/games/1/visibility');
        expect(reqVis.request.method).toBe('PATCH');
        reqVis.flush({});
    });

    it('should navigate back to the main menu when goBackToMenu is called', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        const routerSpy = spyOn(router, 'navigate');

        component.goBackToMenu();

        expect(routerSpy).toHaveBeenCalledWith(['/']);
    });

    it('should open a dialog and navigate to edition with the correct dialog result', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        const dialogRefMock = {
            afterClosed: () => of({ mapSize: '15', gameMode: 'Capture de drapeau' }),
        };

        const dialogSpy = spyOn(component.dialog, 'open').and.returnValue(dialogRefMock as MatDialogRef<unknown>);

        const routerSpy = spyOn(router, 'navigate');

        component.createNewGame();

        expect(dialogSpy).toHaveBeenCalled();

        expect(routerSpy).toHaveBeenCalledWith(['/edition'], {
            state: jasmine.objectContaining({
                gameMap: jasmine.objectContaining({
                    mapSize: 15,
                    gameMode: 'Capture de drapeau',
                    mapGrid: jasmine.any(Array),
                }),
            }),
        });

        httpTestingController.verify();
    });

    it('should navigate to /edition with the correct gameMap state in editGame method', async () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        const routerSpy = spyOn(router, 'navigate');
        spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGame1);

        await component.editGame(mockGame1);

        expect(routerSpy).toHaveBeenCalledWith(['/edition'], {
            state: { gameMap: mockGame1 },
        });
    });

    it('should show error when game ID is undefined in editGame method', async () => {
        // Mock the HTTP request for fetching game summaries
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        // Simulate a game without an ID
        const gameWithoutId = { ...mockGame1, _id: undefined };

        // Call the editGame method
        await component.editGame(gameWithoutId);

        // Assert that the errorMessage is set correctly
        expect(component.errorMessage).toBe("Game ID n'est pas définie.");
    });

    it('should handle case when fetchFullGame returns null in editGame method', async () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        spyOn(mapService, 'fetchFullGame').and.callFake(async () => {
            mapService.errorMessage = 'Le jeu a déjà été supprimé.';
            return null;
        });

        await component.editGame(mockGame1);

        expect(component.errorMessage).toBe('Le jeu a déjà été supprimé.');
    });

    it('should reset showConfirmDelete and gameToDelete in onCancelDelete method', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        component.showConfirmDelete = true;
        component.gameToDelete = mockGame1;

        component.onCancelDelete();

        expect(component.showConfirmDelete).toBe(false);
        expect(component.gameToDelete).toBeNull();
    });

    it('should set showConfirmDelete and gameToDelete in confirmDeleteGame method', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        component.confirmDeleteGame(mockGame1);

        expect(component.showConfirmDelete).toBe(true);
        expect(component.gameToDelete).toEqual(mockGame1);
    });

    it('should handle game deletion and error message properly', async () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        spyOn(mapService, 'delete').and.resolveTo('Le jeu a déjà été supprimé.');

        await component.onConfirmDelete(mockGame1);

        expect(component.errorMessage).toBe('Le jeu a déjà été supprimé.');
    });

    it('should clear the error message and hide the error box when onClearError is called', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);
        component.errorMessage = 'Some error message';

        component.onClearError();

        expect(component.errorMessage).toBeNull();
    });
});
