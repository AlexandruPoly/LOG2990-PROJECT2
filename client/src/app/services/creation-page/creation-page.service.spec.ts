import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { mockCharacter1 } from '@app/mocks/mock-character';
import { mockGame2, mockGameInvisible, mockGameValidNoId } from '@app/mocks/mock-games';
import { ErrorService } from '@app/services/error/error.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CreationPageService } from './creation-page.service';

describe('CreationPageService', () => {
    let service: CreationPageService;
    let mockDialog: jasmine.SpyObj<MatDialog>;
    let mockRouter: jasmine.SpyObj<Router>;
    let httpTestingController: HttpTestingController;
    let mapService: MapCommunicationService;
    let errorService: ErrorService;

    beforeEach(async () => {
        mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);

        const mockDialogRef = {
            afterClosed: () =>
                of({
                    character: mockCharacter1,
                }),
        } as MatDialogRef<unknown>;

        mockDialog.open.and.returnValue(mockDialogRef);

        await TestBed.configureTestingModule({
            imports: [MatDialogModule],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: Router, useValue: mockRouter },
                provideHttpClient(),
                provideHttpClientTesting(),
                MapCommunicationService,
                ErrorService,
            ],
        }).compileComponents();

        mapService = TestBed.inject(MapCommunicationService);
        errorService = TestBed.inject(ErrorService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    beforeEach(() => {
        service = TestBed.inject(CreationPageService);

        mapService.fetchGameSummaries();

        service.selectedMap.set(null);
        mapService.gamesSummary.set([mockGame2, mockGameValidNoId, mockGameInvisible]);

        const req = httpTestingController.expectOne(`${environment.serverUrl}/api/games/summary`);
        expect(req.request.method).toBe('GET');
        req.flush([mockGame2, mockGameValidNoId]);
    });

    it('should create the service', () => {
        expect(service).toBeTruthy();
    });

    it('should navigate after dialog is closed with valid result', async () => {
        spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGame2);

        service.selectedMap.set(mockGame2);

        await service.createCharacter();

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/loading'], { state: { character: mockCharacter1, gameMap: mockGame2 } });
    });

    it('should show error box when createCharacter is called with a non-existent map', async () => {
        spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGameValidNoId);
        spyOn(errorService, 'showError').and.callThrough();

        service.selectedMap.set(mockGameValidNoId);

        await service.createCharacter();

        expect(errorService.showError).toHaveBeenCalledWith("Cette carte n'est plus disponible. Veuillez en choisir une autre.");
        expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should show error box when createCharacter is called with an invisible map', async () => {
        spyOn(mapService, 'fetchFullGame').and.resolveTo(mockGameInvisible);
        spyOn(errorService, 'showError').and.callThrough();

        service.selectedMap.set(mockGameInvisible);

        await service.createCharacter();

        expect(errorService.showError).toHaveBeenCalledWith("Cette carte n'est plus disponible. Veuillez en choisir une autre.");
        expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should set selected map when onMapSelected is called', () => {
        service.onMapSelected(mockGame2);

        expect(mapService.selectedGame()).toEqual(mockGame2);
    });

    it('should show error when createCharacter is called with no selected map', async () => {
        service.selectedMap.set(null);
        spyOn(errorService, 'showError').and.callThrough();

        await service.createCharacter();

        expect(errorService.showError).toHaveBeenCalledWith('Veuillez sélectionner une carte.');
    });
});
