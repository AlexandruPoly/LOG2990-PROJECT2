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

const HTTP_STATUS_NOT_FOUND = 404;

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

        spyOn(mapService, 'fetchGames').and.callThrough();

        mapService.maps.set([mockGame1, mockGame2]);

        fixture.detectChanges();
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should create the component', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        expect(component).toBeTruthy();
    });

    it('should fetch games on initialization', () => {
        expect(mapService.fetchGames).toHaveBeenCalled();

        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        const gamesValue = component.games();
        expect(gamesValue.length).toBe(2);
        expect(gamesValue[0].mapName).toBe('Game 1');
        expect(gamesValue[1].mapName).toBe('Game 2');
    });

    it('should confirm and delete a game', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        component.confirmDeleteGame(mockGame1);
        expect(component.showConfirmDelete).toBe(true);
        expect(component.gameToDelete).toEqual(mockGame1);

        component.onConfirmDelete(mockGame1);

        const deleteReq = httpTestingController.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
        expect(deleteReq.request.method).toBe('DELETE');
        deleteReq.flush({});

        mapService.maps.set([mockGame2]);

        const gamesValue = component.games();
        expect(gamesValue.length).toBe(1);
        expect(gamesValue[0]._id).toBe('2');

        expect(component.showConfirmDelete).toBe(false);
        expect(component.gameToDelete).toBeNull();
    });

    it('should toggle game visibility', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        component.toggleVisibility(mockGame1);
        expect(mockGame1.isVisible).toBe(false);

        const reqVis = httpTestingController.expectOne('http://localhost:3000/api/games/1');
        expect(reqVis.request.method).toBe('PUT');
        reqVis.flush({});
    });

    it('should navigate back to the main menu when goBackToMenu is called', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        const routerSpy = spyOn(router, 'navigate');

        component.goBackToMenu();

        expect(routerSpy).toHaveBeenCalledWith(['/']);
    });

    it('should open a dialog and navigate to edition with the correct dialog result', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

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

    it('should navigate to /edition with the correct gameMap state in editGame method', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        const routerSpy = spyOn(router, 'navigate');

        component.editGame(mockGame1);

        expect(routerSpy).toHaveBeenCalledWith(['/edition'], {
            state: { gameMap: mockGame1 },
        });
    });

    it('should reset showConfirmDelete and gameToDelete in onCancelDelete method', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        component.showConfirmDelete = true;
        component.gameToDelete = mockGame1;

        component.onCancelDelete();

        expect(component.showConfirmDelete).toBe(false);
        expect(component.gameToDelete).toBeNull();
    });

    it('should handle general error during game deletion', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        component.confirmDeleteGame(mockGame1);
        expect(component.showConfirmDelete).toBe(true);
        expect(component.gameToDelete).toEqual(mockGame1);

        component.onConfirmDelete(mockGame1);

        const deleteReq = httpTestingController.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
        expect(deleteReq.request.method).toBe('DELETE');
        deleteReq.flush({}, { status: 500, statusText: 'Internal Server Error' }); // Simulate server error

        expect(component.errorMessage).toBe('Une erreur est survenue lors de la suppression du jeu.');
        expect(component.showErrorBox).toBe(true);
        expect(component.showConfirmDelete).toBe(false);
        expect(component.gameToDelete).toBeNull();

        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(getReq.request.method).toBe('GET');
        getReq.flush([mockGame2]);
    });

    it('should handle 404 error by fetching games when deleting a game', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);

        component.confirmDeleteGame(mockGame1);
        expect(component.showConfirmDelete).toBe(true);
        expect(component.gameToDelete).toEqual(mockGame1);

        component.onConfirmDelete(mockGame1);

        const deleteReq = httpTestingController.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
        expect(deleteReq.request.method).toBe('DELETE');
        deleteReq.flush({}, { status: HTTP_STATUS_NOT_FOUND, statusText: 'Not Found' });

        expect(component.errorMessage).toBe('Le jeu a déjà été supprimé.');
        expect(component.showErrorBox).toBe(true);
        expect(component.showConfirmDelete).toBe(false);
        expect(component.gameToDelete).toBeNull();

        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(getReq.request.method).toBe('GET');
        getReq.flush([mockGame2]);
    });

    it('should clear the error message and hide the error box when onClearError is called', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});
        component.errorMessage = 'Some error message';
        component.showErrorBox = true;

        component.onClearError();

        expect(component.errorMessage).toBe('');
        expect(component.showErrorBox).toBe(false);
    });
});
