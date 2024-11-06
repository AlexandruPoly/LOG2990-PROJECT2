import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { MOCK_GAME_1, MOCK_GAME_2 } from '@app/mocks/mock-games';
import { MOCK_TILE } from '@app/mocks/mock-tiles';
import { ErrorService } from '@app/services/error/error.service';
import { environment } from 'src/environments/environment';
import { MapCommunicationService } from './map-communication.service';

describe('MapCommunicationService', () => {
    let service: MapCommunicationService;
    let httpMock: HttpTestingController;
    let errorServiceSpy: jasmine.SpyObj<ErrorService>;

    const mockSummaryResponse: GameMapSummary[] = [MOCK_GAME_1, MOCK_GAME_2];
    const mockFullGameResponse: GameMap = { ...MOCK_GAME_1, mapGrid: [[MOCK_TILE]] };

    beforeEach(() => {
        const errorServiceMock = jasmine.createSpyObj('ErrorService', ['showError']);

        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                MapCommunicationService,
                { provide: ErrorService, useValue: errorServiceMock },
            ],
        });

        service = TestBed.inject(MapCommunicationService);
        httpMock = TestBed.inject(HttpTestingController);
        errorServiceSpy = TestBed.inject(ErrorService) as jasmine.SpyObj<ErrorService>;
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should call confirmAction and update confirmationSource with confirmDeleteMapID value', () => {
        const mockDeleteMapId = MOCK_GAME_1._id;
        service.confirmDeleteMapID.set(mockDeleteMapId);

        spyOn(service.confirmationSource, 'next');

        service.confirmAction();

        expect(service.confirmationSource.next).toHaveBeenCalledWith(mockDeleteMapId);
    });

    it('should reset confirmation by calling resetConfirmation and setting confirmationSource to null', () => {
        spyOn(service.confirmationSource, 'next');

        service.resetConfirmation();

        expect(service.confirmationSource.next).toHaveBeenCalledWith(undefined);
    });

    describe('fetchGameSummaries', () => {
        it('should fetch game summaries and update gamesSummary signal', () => {
            service.fetchGameSummaries();

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/summary`);
            expect(req.request.method).toBe('GET');
            req.flush(mockSummaryResponse);

            expect(service.gamesSummary()).toEqual(mockSummaryResponse);
        });

        it('should handle error during fetching game summaries', () => {
            service.fetchGameSummaries();

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/summary`);
            expect(req.request.method).toBe('GET');
            req.flush({ message: 'Failed to fetch' }, { status: 500, statusText: 'Server Error' });

            expect(service.gamesSummary().length).toBe(0);
            expect(errorServiceSpy.showError).toHaveBeenCalledWith(
                `Erreur de téléchargements: Http failure response for ${environment.serverUrl}/api/games/summary: 500 Server Error`,
            );
        });
    });

    describe('fetchFullGame', () => {
        it('should fetch full game by ID and update fullGame signal', async () => {
            const fetchFullGamePromise = service.fetchFullGame('1');

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/1`);
            expect(req.request.method).toBe('GET');
            req.flush(mockFullGameResponse);

            const result = await fetchFullGamePromise;
            expect(result).toEqual(mockFullGameResponse);
            expect(service.fullGame).toEqual(mockFullGameResponse);
        });

        it('should handle 404 error when fetching full game', async () => {
            const fetchFullGamePromise = service.fetchFullGame('1');

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/1`);
            expect(req.request.method).toBe('GET');
            req.flush({}, { status: 404, statusText: 'Not Found' });

            const result = await fetchFullGamePromise;
            expect(result).toBeNull();
            expect(service.fullGame).toBeNull();
            expect(errorServiceSpy.showError).toHaveBeenCalledWith('Le jeu a déjà été supprimé.');

            const summaryReq = httpMock.expectOne(`${environment.serverUrl}/api/games/summary`);
            expect(summaryReq.request.method).toBe('GET');
        });

        it('should handle other errors during fetching full game', async () => {
            const fetchFullGamePromise = service.fetchFullGame('1');

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/1`);
            expect(req.request.method).toBe('GET');
            req.flush({}, { status: 500, statusText: 'Server Error' });

            const result = await fetchFullGamePromise;
            expect(result).toBeNull();
            expect(service.fullGame).toBeNull();
            expect(errorServiceSpy.showError).toHaveBeenCalledWith('Une erreur est survenue lors du chargement du jeu.');

            const summaryReq = httpMock.expectOne(`${environment.serverUrl}/api/games/summary`);
            expect(summaryReq.request.method).toBe('GET');
        });
        it('should return null when no gameID found', async () => {
            const fetchFullGamePromise = service.fetchFullGame('');
            const result = await fetchFullGamePromise;
            expect(result).toBeNull();
        });
    });

    describe('toggleVisibility', () => {
        it('should toggle the visibility of a game and send a patch request', () => {
            const gameToToggle = { ...MOCK_GAME_1, isVisible: true };

            service.toggleVisibility(gameToToggle);

            expect(gameToToggle.isVisible).toBe(false);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${gameToToggle._id}/visibility`);
            expect(req.request.method).toBe('PATCH');
            expect(req.request.body).toEqual({ isVisible: false });
            req.flush({});
        });
    });

    describe('delete', () => {
        it('should delete a game and update gamesSummary signal', async () => {
            spyOn(service, 'fetchGameSummaries').and.callThrough();

            service.delete(MOCK_GAME_1);
            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${MOCK_GAME_1._id}`);
            expect(req.request.method).toBe('DELETE');
            req.flush({});

            const summaryReq = httpMock.expectOne(`${environment.serverUrl}/api/games/summary`);
            expect(summaryReq.request.method).toBe('GET');
            summaryReq.flush([MOCK_GAME_2]);

            expect(service.gamesSummary()).toEqual([MOCK_GAME_2]);
            expect(service.fetchGameSummaries).toHaveBeenCalled();
        });

        it('should handle 404 error when deleting a game', async () => {
            service.delete(MOCK_GAME_1).then(() => {
                expect(errorServiceSpy.showError).toHaveBeenCalledWith('Le jeu a déjà été supprimé.');
            });

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${MOCK_GAME_1._id}`);
            expect(req.request.method).toBe('DELETE');
            req.flush({}, { status: 404, statusText: 'Not Found' });

            const summaryReq = httpMock.expectOne(`${environment.serverUrl}/api/games/summary`);
            expect(summaryReq.request.method).toBe('GET');
            summaryReq.flush([MOCK_GAME_2]);
        });

        it('should handle other errors during deleting a game', async () => {
            service.delete(MOCK_GAME_1).then(() => {
                expect(errorServiceSpy.showError).toHaveBeenCalledWith('Une erreur est survenue lors de la suppression du jeu.');
            });

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${MOCK_GAME_1._id}`);
            expect(req.request.method).toBe('DELETE');
            req.flush({}, { status: 500, statusText: 'Server Error' });

            const summaryReq = httpMock.expectOne(`${environment.serverUrl}/api/games/summary`);
            expect(summaryReq.request.method).toBe('GET');
            summaryReq.flush([MOCK_GAME_2]);
        });
    });

    describe('updateGame', () => {
        it('should successfully update a game', async () => {
            const updatePromise = service.updateGame(MOCK_GAME_1);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${MOCK_GAME_1._id}`);
            expect(req.request.method).toBe('PUT');
            req.flush({});

            await updatePromise;
        });

        it('should call createGame if update results in 404 error', async () => {
            spyOn(service, 'createGame').and.callThrough();

            const updatePromise = service.updateGame(MOCK_GAME_1);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${MOCK_GAME_1._id}`);
            expect(req.request.method).toBe('PUT');
            req.flush({}, { status: 404, statusText: 'Not Found' });

            const createReq = httpMock.expectOne(`${environment.serverUrl}/api/games`);
            expect(createReq.request.method).toBe('POST');
            createReq.flush({});

            await updatePromise;

            expect(service.createGame).toHaveBeenCalledWith(MOCK_GAME_1);
        });

        it('should set an error message if a game with the same name already exists (409 Conflict)', async () => {
            const updatePromise = service.updateGame(MOCK_GAME_1);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${MOCK_GAME_1._id}`);
            expect(req.request.method).toBe('PUT');
            req.flush({}, { status: 409, statusText: 'Conflict' });

            await updatePromise;

            expect(errorServiceSpy.showError).toHaveBeenCalledWith('Un jeu avec ce nom existe déjà, changez le nom.');
        });

        it('should set an error message for other errors', async () => {
            const updatePromise = service.updateGame(MOCK_GAME_1);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games/${MOCK_GAME_1._id}`);
            expect(req.request.method).toBe('PUT');
            req.flush({}, { status: 500, statusText: 'Server Error' });

            await updatePromise;

            expect(errorServiceSpy.showError).toHaveBeenCalledWith('Une erreur est survenue lors de la sauvegarde du jeu');
        });
    });

    describe('createGame', () => {
        it('should successfully create a game', async () => {
            const createPromise = service.createGame(MOCK_GAME_1);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games`);
            expect(req.request.method).toBe('POST');
            req.flush({});

            await createPromise;

            expect(errorServiceSpy.showError).not.toHaveBeenCalled();
        });

        it('should set an error message if a game with the same name already exists (409 Conflict)', async () => {
            const createPromise = service.createGame(MOCK_GAME_1);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games`);
            expect(req.request.method).toBe('POST');
            req.flush({}, { status: 409, statusText: 'Conflict' });

            await createPromise;

            expect(errorServiceSpy.showError).toHaveBeenCalledWith('Un jeu avec ce nom existe déjà, changez le nom.');
        });

        it('should set a generic error message for non-409 errors during game creation', async () => {
            const createPromise = service.createGame(MOCK_GAME_1);

            const req = httpMock.expectOne(`${environment.serverUrl}/api/games`);
            expect(req.request.method).toBe('POST');
            req.flush({}, { status: 500, statusText: 'Server Error' });

            await createPromise;

            expect(errorServiceSpy.showError).toHaveBeenCalledWith('Une erreur est survenue lors de la création du jeu.');
        });
    });
    describe('setSelectedMap', () => {
        it('should set the selected game map', () => {
            service.setSelectedMap(MOCK_GAME_1);
            expect(service.selectedGame()).toEqual(MOCK_GAME_1);
        });
    });
});
