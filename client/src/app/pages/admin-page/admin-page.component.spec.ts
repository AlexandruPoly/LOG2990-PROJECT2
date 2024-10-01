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

        const req = httpTestingController.expectOne('http://localhost:3000/api/games/summary');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should toggle game visibility', () => {
        component.toggleVisibility(mockGame1);
        expect(mockGame1.isVisible).toBe(false);

        const reqVis = httpTestingController.expectOne('http://localhost:3000/api/games/1/visibility');
        expect(reqVis.request.method).toBe('PATCH');
        reqVis.flush({});
    });

    it('should navigate back to the main menu when goBackToMenu is called', () => {
        const routerSpy = spyOn(router, 'navigate');

        component.goBackToMenu();

        expect(routerSpy).toHaveBeenCalledWith(['/']);
    });

    it('should update errorMessage when onReceiveError is called with a message', () => {
        const errorMsg = 'This is an error!';
        component.onReceiveError(errorMsg);

        expect(component.errorMessage).toBe(errorMsg);
    });

    it('should return false when hasErrorMessage and errorMessage is null or undefined', () => {
        mapService.errorMessage = null;

        const result = component.hasErrorMessage();

        expect(result).toBeFalse();
    });

    it('should open a dialog and navigate to edition with the correct dialog result', () => {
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

    it('should reset showConfirmDelete in onCancelDelete method', () => {
        component.showConfirmDelete.set('1');

        component.onCancelDelete();

        expect(component.showConfirmDelete()).toBeNull();
    });

    it('should set showConfirmDelete in confirmDelete method', () => {
        mapService.confirmDeleteMapID.set('1');
        component.onConfirm();

        expect(component.showConfirmDelete()).toBeNull();
    });

    it('should handle game deletion and error message properly', async () => {
        spyOn(mapService, 'delete').and.resolveTo('Le jeu a déjà été supprimé.');
        mapService.errorMessage = await mapService.delete(mockGame1);

        expect(mapService.errorMessage).toBe('Le jeu a déjà été supprimé.');
    });

    it('should clear the error message when onClearError is called', () => {
        mapService.errorMessage = 'Some error message';

        component.onClearError();

        expect(component.errorMessage).toBeNull();
    });
    it('should return the correct error message when getErrorMessage is called', () => {
        const errorMsg = 'This is an error!';
        mapService.errorMessage = errorMsg;

        const result = component.getErrorMessage();

        expect(result).toBe(errorMsg);
    });
});
