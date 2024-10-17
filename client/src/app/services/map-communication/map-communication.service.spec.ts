// import { provideHttpClient } from '@angular/common/http';
// import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
// import { TestBed } from '@angular/core/testing';
// import { GameMap } from '@app/interfaces/game-map';
// import { GameMapSummary } from '@app/interfaces/game-map-summary';
// import { mockGame1, mockGame2 } from '@app/mocks/mock-games';
// import { mockTile } from '@app/mocks/mock-tiles';
// import { MapCommunicationService } from './map-communication.service';

// describe('MapCommunicationService', () => {
//     let service: MapCommunicationService;
//     let httpMock: HttpTestingController;

//     const mockSummaryResponse: GameMapSummary[] = [mockGame1, mockGame2];
//     const mockFullGameResponse: GameMap = { ...mockGame1, mapGrid: [[mockTile]] };

//     beforeEach(() => {
//         TestBed.configureTestingModule({
//             providers: [provideHttpClient(), provideHttpClientTesting(), MapCommunicationService],
//         });

//         service = TestBed.inject(MapCommunicationService);
//         httpMock = TestBed.inject(HttpTestingController);
//     });

//     afterEach(() => {
//         httpMock.verify();
//     });

//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });

//     describe('fetchGameSummaries', () => {
//         it('should fetch game summaries and update gamesSummary signal', () => {
//             service.fetchGameSummaries();

//             const req = httpMock.expectOne('http://localhost:3000/api/games/summary');
//             expect(req.request.method).toBe('GET');
//             req.flush(mockSummaryResponse);

//             expect(service.gamesSummary()).toEqual(mockSummaryResponse);
//         });

//         it('should handle error during fetching game summaries', () => {
//             service.fetchGameSummaries();

//             const req = httpMock.expectOne('http://localhost:3000/api/games/summary');
//             expect(req.request.method).toBe('GET');
//             req.flush({ message: 'Failed to fetch' }, { status: 500, statusText: 'Server Error' });

//             expect(service.gamesSummary().length).toBe(0);
//             // expect(service.errorMessage).toBe(
//             //     'Erreur de téléchargements: Http failure response for http://localhost:3000/api/games/summary: 500 Server Error',
//             // );
//         });
//     });

//     describe('fetchFullGame', () => {
//         it('should fetch full game by ID and update fullGame signal', async () => {
//             const fetchFullGamePromise = service.fetchFullGame('1');

//             const req = httpMock.expectOne('http://localhost:3000/api/games/1');
//             expect(req.request.method).toBe('GET');
//             req.flush(mockFullGameResponse);

//             const result = await fetchFullGamePromise;
//             expect(result).toEqual(mockFullGameResponse);
//             expect(service.fullGame).toEqual(mockFullGameResponse);
//             // expect(service.errorMessage).toBeNull();
//         });

//         it('should handle 404 error when fetching full game', async () => {
//             const fetchFullGamePromise = service.fetchFullGame('1');

//             const req = httpMock.expectOne('http://localhost:3000/api/games/1');
//             expect(req.request.method).toBe('GET');
//             req.flush({}, { status: 404, statusText: 'Not Found' });

//             const result = await fetchFullGamePromise;
//             expect(result).toBeNull();
//             expect(service.fullGame).toBeNull();
//             // expect(service.errorMessage).toBe('Le jeu a déjà été supprimé.');

//             const summaryReq = httpMock.expectOne('http://localhost:3000/api/games/summary');
//             expect(summaryReq.request.method).toBe('GET');
//         });

//         it('should handle other errors during fetching full game', async () => {
//             const fetchFullGamePromise = service.fetchFullGame('1');

//             const req = httpMock.expectOne('http://localhost:3000/api/games/1');
//             expect(req.request.method).toBe('GET');
//             req.flush({}, { status: 500, statusText: 'Server Error' });

//             const result = await fetchFullGamePromise;
//             expect(result).toBeNull();
//             expect(service.fullGame).toBeNull();
//             // expect(service.errorMessage).toBe('Une erreur est survenue lors du chargement du jeu.');

//             const summaryReq = httpMock.expectOne('http://localhost:3000/api/games/summary');
//             expect(summaryReq.request.method).toBe('GET');
//         });
//         it('should return null when no gameID found', async () => {
//             const fetchFullGamePromise = service.fetchFullGame('');
//             const result = await fetchFullGamePromise;
//             expect(result).toBeNull();
//         });
//     });

//     describe('toggleVisibility', () => {
//         it('should toggle the visibility of a game and send a patch request', () => {
//             const gameToToggle = { ...mockGame1, isVisible: true };

//             service.toggleVisibility(gameToToggle);

//             expect(gameToToggle.isVisible).toBe(false);

//             const req = httpMock.expectOne(`http://localhost:3000/api/games/${gameToToggle._id}/visibility`);
//             expect(req.request.method).toBe('PATCH');
//             expect(req.request.body).toEqual({ isVisible: false });
//             req.flush({});
//         });
//     });

//     describe('delete', () => {
//         it('should delete a game and update gamesSummary signal', async () => {
//             spyOn(service, 'fetchGameSummaries').and.callThrough();

//             const deletePromise = service.delete(mockGame1);
//             const req = httpMock.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
//             expect(req.request.method).toBe('DELETE');
//             req.flush({});

//             const summaryReq = httpMock.expectOne('http://localhost:3000/api/games/summary');
//             expect(summaryReq.request.method).toBe('GET');
//             summaryReq.flush([mockGame2]);

//             const result = await deletePromise;

//             expect(result).toBeNull();
//             expect(service.gamesSummary()).toEqual([mockGame2]);

//             expect(service.fetchGameSummaries).toHaveBeenCalled();
//         });

//         it('should handle 404 error when deleting a game', async () => {
//             const deletePromise = service.delete(mockGame1);

//             const req = httpMock.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
//             expect(req.request.method).toBe('DELETE');
//             req.flush({}, { status: 404, statusText: 'Not Found' });

//             const summaryReq = httpMock.expectOne('http://localhost:3000/api/games/summary');
//             expect(summaryReq.request.method).toBe('GET');
//             summaryReq.flush([mockGame2]);

//             // const result = await deletePromise;
//             // expect(result).toBe('Le jeu a déjà été supprimé.');
//             // expect(service.errorMessage).toBe('Le jeu a déjà été supprimé.');
//         });

//         it('should handle other errors during deleting a game', async () => {
//             const deletePromise = service.delete(mockGame1);

//             const req = httpMock.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
//             expect(req.request.method).toBe('DELETE');
//             req.flush({}, { status: 500, statusText: 'Server Error' });

//             const summaryReq = httpMock.expectOne('http://localhost:3000/api/games/summary');
//             expect(summaryReq.request.method).toBe('GET');
//             summaryReq.flush([mockGame2]);

//             const result = await deletePromise;
//             // expect(result).toBe('Une erreur est survenue lors de la suppression du jeu.');
//             // expect(service.errorMessage).toBe('Une erreur est survenue lors de la suppression du jeu.');
//         });
//     });

//     describe('updateGame', () => {
//         it('should successfully update a game', async () => {
//             const updatePromise = service.updateGame(mockGame1);

//             const req = httpMock.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
//             expect(req.request.method).toBe('PUT');
//             req.flush({});

//             await updatePromise;

//             // expect(service.errorMessage).toBeNull();
//         });

//         it('should call createGame if update results in 404 error', async () => {
//             spyOn(service, 'createGame').and.callThrough();

//             const updatePromise = service.updateGame(mockGame1);

//             const req = httpMock.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
//             expect(req.request.method).toBe('PUT');
//             req.flush({}, { status: 404, statusText: 'Not Found' });

//             const createReq = httpMock.expectOne('http://localhost:3000/api/games');
//             expect(createReq.request.method).toBe('POST');
//             createReq.flush({});

//             await updatePromise;

//             expect(service.createGame).toHaveBeenCalledWith(mockGame1);
//             // expect(service.errorMessage).toBeNull();
//         });

//         it('should set an error message for other errors', async () => {
//             const updatePromise = service.updateGame(mockGame1);

//             const req = httpMock.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
//             expect(req.request.method).toBe('PUT');
//             req.flush({}, { status: 500, statusText: 'Server Error' });

//             await updatePromise;

//             // expect(service.errorMessage).toBe('Une erreur est survenue lors de la sauvegarde du jeu');
//         });
//     });

//     describe('createGame', () => {
//         it('should successfully create a game', async () => {
//             const createPromise = service.createGame(mockGame1);

//             const req = httpMock.expectOne('http://localhost:3000/api/games');
//             expect(req.request.method).toBe('POST');
//             req.flush({});

//             await createPromise;

//             // expect(service.errorMessage).toBeNull();
//         });

//         it('should set an error message if a game with the same name already exists (409 Conflict)', async () => {
//             const createPromise = service.createGame(mockGame1);

//             const req = httpMock.expectOne('http://localhost:3000/api/games');
//             expect(req.request.method).toBe('POST');
//             req.flush({}, { status: 409, statusText: 'Conflict' });

//             await createPromise;

//             // expect(service.errorMessage).toBe('Un jeu avec ce nom existe déjà, changez le nom.');
//         });

//         it('should set a generic error message for non-409 errors during game creation', async () => {
//             const createPromise = service.createGame(mockGame1);

//             const req = httpMock.expectOne('http://localhost:3000/api/games');
//             expect(req.request.method).toBe('POST');
//             req.flush({}, { status: 500, statusText: 'Server Error' });

//             await createPromise;

//             // expect(service.errorMessage).toBe('Une erreur est survenue lors de la création du jeu.');
//         });
//     });
//     describe('setSelectedMap', () => {
//         it('should set the selected game map', () => {
//             service.setSelectedMap(mockGame1);
//             expect(service.selectedGame()).toEqual(mockGame1);
//         });
//     });
// });
