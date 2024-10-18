// import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
// import { TestBed } from '@angular/core/testing';
// import { Router, provideRouter } from '@angular/router';
// import { Coordinate } from '@app/interfaces/coordinate';
// import { mockGameInvalid, mockGameValid, mockGameValidNoId } from '@app/mocks/mock-games';
// import { GameValidationService } from '@app/services/game-validation/game-validation.service';
// import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
// import { TileService } from '@app/services/tile/tile.service';
// import { TileType } from 'src/const/const-tile';
// import { EditionPageService } from './edition-page.service';
// import { provideHttpClient } from '@angular/common/http';

// describe('EditionPageService', () => {
//     let service: EditionPageService;
//     let itemContainerService: ItemContainerService;
//     let tileService: TileService;
//     let gameValidationService: GameValidationService;
//     const mockGameMap = mockGameValid;
//     let router: Router;

//     beforeEach(() => {
//         TestBed.configureTestingModule({
//             providers: [
//                 EditionPageService,
//                 ItemContainerService,
//                 TileService,
//                 GameValidationService,
//                 provideHttpClient(),
//                 provideHttpClientTesting(), // Provide HttpClientTesting
//                 provideRouter([]),
//             ],
//         });

//         service = TestBed.inject(EditionPageService);
//         router = TestBed.inject(Router);
//         itemContainerService = TestBed.inject(ItemContainerService);
//         tileService = TestBed.inject(TileService);
//         gameValidationService = TestBed.inject(GameValidationService);

//         service.onInit(mockGameMap);
//     });

//     it('should create the component', () => {
//         expect(service).toBeTruthy();
//     });

//     it('should set game and gameBase if gameMap is in history.state and call item container service', () => {
//         expect(service.gameMap).toEqual(mockGameMap);
//         expect(service.itemContainerData.gameMap).toEqual(mockGameMap);
//         expect(itemContainerService.itemContainerData).toEqual(service.itemContainerData);
//     });

//     describe('tileChanged', () => {
//         beforeEach(() => {
//             service.selectedTile = TileType.Water;
//         });

//         it('should set selectedTile to Ground and isTileSelected to false if the same tile is selected', () => {
//             service.tileChanged(TileType.Water);

//             expect(service.selectedTile).toBe(TileType.Ground);
//             expect(itemContainerService.itemContainerData.isTileSelected).toBe(false);
//         });

//         it('should set selectedTile to the new tile and isTileSelected to true if a different tile is selected', () => {
//             service.tileChanged(TileType.Wall);

//             expect(service.selectedTile).toBe(TileType.Wall);
//             expect(itemContainerService.itemContainerData.isTileSelected).toBe(true);
//         });
//     });

//     describe('changeTileType', () => {
//         it('should change the tileType', () => {
//             const coordinate: Coordinate = { x: 0, y: 0 };
//             service.selectedTile = TileType.ClosedDoor;
//             const changeTileTypeSpy = spyOn(tileService, 'changeTileType');
//             service.changeTileType(coordinate);

//             expect(changeTileTypeSpy).toHaveBeenCalledWith(service.gameMap.mapGrid[coordinate.x][coordinate.y], service.selectedTile);
//         });

//         it('should remove item from tile if the selected tile is a closed door', () => {
//             const coordinate: Coordinate = { x: 0, y: 0 };
//             const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable');
//             const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile');

//             service.selectedTile = TileType.ClosedDoor;
//             service.changeTileType(coordinate);

//             expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
//             expect(removeItemFromTileSpy).toHaveBeenCalled();
//         });

//         it('should remove item from tile if the selected tile is a Wall', () => {
//             const coordinate: Coordinate = { x: 0, y: 0 };
//             const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable');
//             const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile');

//             service.selectedTile = TileType.Wall;
//             service.changeTileType(coordinate);

//             expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
//             expect(removeItemFromTileSpy).toHaveBeenCalled();
//         });

//         it('should not remove item from the tile if there is no item on the tile', () => {
//             const coordinate: Coordinate = { x: 1, y: 0 };
//             const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable');
//             const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile');

//             service.selectedTile = TileType.ClosedDoor;
//             service.changeTileType(coordinate);

//             expect(increaseNbItemPlacableSpy).not.toHaveBeenCalled();
//             expect(removeItemFromTileSpy).not.toHaveBeenCalled();
//         });
//     });

//     describe('deleteTileOnClick', () => {
//         it('should remove item from tile if there is an item on the tile', () => {
//             const coordinate: Coordinate = { x: 0, y: 0 };
//             const removeItemFromTileSpy = spyOn(itemContainerService, 'deleteItemFromTile');

//             service.deleteTileOnClick(coordinate);

//             expect(removeItemFromTileSpy).toHaveBeenCalled();
//         });

//         it('should change the tileType to ground if there is no item on the tile', () => {
//             const coordinate: Coordinate = { x: 1, y: 0 };
//             const changeTileTypeSpy = spyOn(tileService, 'changeTileType');

//             service.deleteTileOnClick(coordinate);

//             expect(changeTileTypeSpy).toHaveBeenCalled();
//         });
//     });

//     it('should change the tileType to ground', () => {
//         const coordinate: Coordinate = { x: 0, y: 0 };
//         const changeTileTypeSpy = spyOn(tileService, 'changeTileType');

//         service.deleteTileOnEnter(coordinate);

//         expect(changeTileTypeSpy).toHaveBeenCalled();
//     });
//     it('should not change the tileType to ground if itemGotDeleted is true', () => {
//         const coordinate: Coordinate = { x: 0, y: 0 };
//         const changeTileTypeSpy = spyOn(tileService, 'changeTileType');
//         service.itemGotDeleted = true;
//         service.deleteTileOnEnter(coordinate);
//         expect(service.itemGotDeleted).toBe(false);
//         expect(changeTileTypeSpy).not.toHaveBeenCalled();
//     });

//     describe('onClickSave', () => {
//         it('should set showConfirmBox to true', () => {
//             service.onClickSave();
//             expect(service.showConfirmBox).toBeTrue();
//         });
//     });

//     it('should hide the restart box, reload the page, and reset the item container', () => {
//         service.gameMap = mockGameInvalid;
//         const resetItemContainerSpy = spyOn(itemContainerService, 'resetItemContainer');

//         service.onConfirmRestart(mockGameValid);

//         expect(service.gameMap).toEqual(mockGameValid);
//         expect(service.itemContainerData.gameMap).toEqual(mockGameValid);
//         expect(service.showRestartBox).toBeFalse();
//         expect(resetItemContainerSpy).toHaveBeenCalled();
//     });

//     describe('onConfirmSave()', () => {
//         let httpTestingController: HttpTestingController;

//         beforeEach(() => {
//             httpTestingController = TestBed.inject(HttpTestingController);
//         });

//         afterEach(() => {
//             httpTestingController.verify();
//         });

//         it('should set showConfirmBox to false', () => {
//             service.showConfirmBox = true;
//             service.onConfirmSave();
//             expect(service.showConfirmBox).toBeFalse();
//         });

//         it('should set isNameValid and isDescriptionValid to false if the game is inValid', () => {
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: false,
//                 fields: { isNameValid: false, isDescriptionValid: false },
//             });
//             service.onConfirmSave();
//             expect(service.isNameValid).toBeFalse();
//             expect(service.isDescriptionValid).toBeFalse();
//         });

//         it('should set isNameValid and isDescriptionValid to true if the game is Valid', () => {
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: false,
//                 errorMessage: '',
//                 fields: { isNameValid: true, isDescriptionValid: true },
//             });
//             service.onConfirmSave();
//             expect(service.isNameValid).toBeTrue();
//             expect(service.isDescriptionValid).toBeTrue();
//         });

//         it('should set errorMessage and showErrorBox to true if the game is invalid', () => {
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: false,
//                 errorMessage: 'Error',
//                 fields: { isNameValid: false, isDescriptionValid: false },
//             });
//             service.onConfirmSave();
//             expect(service.errorMessage).toBe('Error');
//             expect(service.showErrorBox).toBeTrue();
//         });

//         it('should set lastModified to the current date', () => {
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: true,
//                 errorMessage: '',
//                 fields: { isNameValid: false, isDescriptionValid: false },
//             });
//             service.onConfirmSave();
//             expect(service.gameMap.lastModified).toBe(new Date().toISOString().split('T')[0]);
//         });

//         it('should call mapToImage', () => {
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: true,
//                 errorMessage: '',
//                 fields: { isNameValid: false, isDescriptionValid: false },
//             });
//             const mapToImageSpy = spyOn(service, 'mapToImage').and.callFake(async () => Promise.resolve());
//             service.onConfirmSave();
//             expect(mapToImageSpy).toHaveBeenCalled();
//         });

//         it('should not call mapToImage if the game is invalid', () => {
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: false,
//                 errorMessage: 'Error',
//                 fields: { isNameValid: true, isDescriptionValid: true },
//             });
//             const mapToImageSpy = spyOn(service, 'mapToImage').and.callFake(async () => Promise.resolve());
//             service.onConfirmSave();
//             expect(mapToImageSpy).not.toHaveBeenCalled();
//         });

//         it('should create a new game if the game dosent have an id', async () => {
//             service.gameMap = mockGameValidNoId;
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: true,
//                 errorMessage: '',
//                 fields: { isNameValid: true, isDescriptionValid: true },
//             });

//             const createGameSpy = spyOn(service, 'createGame');
//             await service.onConfirmSave();
//             expect(createGameSpy).toHaveBeenCalled();
//         });

//         it('should call updateGameMap if the game has an id', async () => {
//             spyOn(gameValidationService, 'validateGameData').and.returnValue({
//                 isValid: true,
//                 errorMessage: '',
//                 fields: { isNameValid: true, isDescriptionValid: true },
//             });
//             spyOn(service, 'mapToImage').and.returnValue(Promise.resolve());
//             const updateGameMapSpy = spyOn(service, 'updateGameMap');
//             await service.onConfirmSave();
//             expect(updateGameMapSpy).toHaveBeenCalled();
//         });
//     });

//     describe('updateGameMap()', () => {
//         let routerSpy: jasmine.Spy;
//         let mapCommunicationServiceSpy: jasmine.Spy;
//         beforeEach(() => {
//             routerSpy = spyOn(router, 'navigate');
//             mapCommunicationServiceSpy = spyOn(service['mapCommunicationService'], 'updateGame').and.returnValue(Promise.resolve());
//         });
//         it('should navigate to /admin on successful game update', async () => {
//             await service.updateGameMap();
//             expect(mapCommunicationServiceSpy).toHaveBeenCalledWith(service.gameMap);
//             expect(routerSpy).toHaveBeenCalledWith(['/admin']);
//         });

//         it('should set errorMessage and showErrorBox if update fails', async () => {
//             mapCommunicationServiceSpy.and.returnValue(Promise.resolve());
//             service['mapCommunicationService'].errorMessage = 'Update error';
//             await service.updateGameMap();
//             expect(service.errorMessage).toBe('Update error');
//             expect(service.showErrorBox).toBeTrue();
//             expect(routerSpy).not.toHaveBeenCalled();
//         });
//     });

//     describe('createGame()', () => {
//         let routerSpy: jasmine.Spy;
//         let mapCommunicationServiceSpy: jasmine.Spy;

//         beforeEach(() => {
//             routerSpy = spyOn(router, 'navigate');
//             mapCommunicationServiceSpy = spyOn(service['mapCommunicationService'], 'createGame').and.returnValue(Promise.resolve());
//         });

//         it('should navigate to /admin on successful game creation', async () => {
//             await service.createGame();
//             expect(mapCommunicationServiceSpy).toHaveBeenCalledWith(service.gameMap);
//             expect(routerSpy).toHaveBeenCalledWith(['/admin']);
//         });

//         it('should set errorMessage and showErrorBox if creation fails', async () => {
//             mapCommunicationServiceSpy.and.returnValue(Promise.resolve());
//             service['mapCommunicationService'].errorMessage = 'Creation error';
//             await service.createGame();
//             expect(service.errorMessage).toBe('Creation error');
//             expect(service.showErrorBox).toBeTrue();
//             expect(routerSpy).not.toHaveBeenCalled();
//         });
//     });

//     it('should open a confirm box when clicking on the restart button', () => {
//         service.showRestartBox = false;
//         service.onClickRestart();
//         expect(service.showRestartBox).toBeTrue();
//     });

//     it('should clear error when closing the error box', () => {
//         service.errorMessage = 'Error message';
//         service.showErrorBox = true;
//         service.onClearError();
//         expect(service.errorMessage).toBe('');
//         expect(service.showErrorBox).toBeFalse();
//     });

//     it('should close the confirm box on cancel', () => {
//         service.showConfirmBox = true;
//         service.onCancel();
//         expect(service.showConfirmBox).toBeFalse();
//     });

//     it('should navigate to /admin when goBackToAdmin is called', () => {
//         const routerSpy = spyOn(router, 'navigate');
//         service.goBackToAdmin();
//         expect(routerSpy).toHaveBeenCalledWith(['/admin']);
//     });

//     it('should call dragCoordinates, reset draggedItem, and set cursor to default', () => {
//         const itemContainerServiceMock = {
//             itemContainerData: { draggedItem: 'ui' },
//         };
//         service.mouseUp();
//         expect(itemContainerServiceMock.itemContainerData.draggedItem).toBe('ui');
//         expect(document.body.style.cursor).toBe('default');
//     });
//     describe('mapToImage()', () => {
//         it('should capture the map container as a PNG and set gameMap.mapImage on success', async () => {
//             let htmlToImage;
//             const mockDataUrl = 'data:image/png;base64,exampleImageData';
//             const node = document.createElement('div');
//             node.id = 'game-map-container';
//             document.body.appendChild(node);
//             (htmlToImage as unknown) = {
//                 toPng: async () => Promise.resolve(mockDataUrl),
//             };
//             expect(htmlToImage).toBeDefined();
//             spyOn(document, 'getElementById').and.returnValue(node);
//             await service.mapToImage();
//             expect(service.gameMap.mapImage).toBe('data:,');

//             document.body.removeChild(node);
//         });
//     });
// });
