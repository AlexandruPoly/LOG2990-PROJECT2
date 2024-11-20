import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { MOCK_GAME_INVALID, MOCK_GAME_VALID, MOCK_GAME_VALID_NO_ID } from '@app/mocks/mock-games';
import { EditionPageItemGroupService } from '@app/services/edition-page-item-group/edition-page-item-group.service';
import { GameValidationService } from '@app/services/game-validation/game-validation.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { TileService } from '@app/services/tile/tile.service';
import { TileType } from '@common/const-tile';
import { EditionPageService } from './edition-page.service';
describe('EditionPageService', () => {
    let service: EditionPageService;
    let editionPageItemGroupService: EditionPageItemGroupService;
    let tileService: TileService;
    let gameValidationServiceSpy: GameValidationService;
    const mockGameMap = MOCK_GAME_VALID;
    let router: Router;
    let mapCommunicationServiceMock: MapCommunicationService;
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                EditionPageService,
                EditionPageItemGroupService,
                TileService,
                GameValidationService,
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
            ],
        });
        mapCommunicationServiceMock = TestBed.inject(MapCommunicationService);
        service = TestBed.inject(EditionPageService);
        router = TestBed.inject(Router);
        editionPageItemGroupService = TestBed.inject(EditionPageItemGroupService);
        tileService = TestBed.inject(TileService);
        gameValidationServiceSpy = TestBed.inject(GameValidationService) as jasmine.SpyObj<GameValidationService>;
        history.pushState({ gameMap: mockGameMap }, '');
        service.onInit();
    });

    it('should create the component', () => {
        expect(service).toBeTruthy();
    });

    describe('tileChanged', () => {
        beforeEach(() => {
            service.selectedTile = TileType.Water;
        });

        it('should set selectedTile to Ground and isTileSelected to false if the same tile is selected', () => {
            const spy = spyOn(editionPageItemGroupService, 'setIsTileSelected');
            service.tileChanged(TileType.Water);
            expect(service.selectedTile).toBe(TileType.Ground);
            expect(spy).toHaveBeenCalledWith(false);
        });

        it('should set selectedTile to the new tile and isTileSelected to true if a different tile is selected', () => {
            const spy = spyOn(editionPageItemGroupService, 'setIsTileSelected');
            service.tileChanged(TileType.Wall);
            expect(service.selectedTile).toBe(TileType.Wall);
            expect(spy).toHaveBeenCalledWith(true);
        });
    });

    describe('changeTileType', () => {
        it('should change the tileType', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            service.selectedTile = TileType.ClosedDoor;
            const changeTileTypeSpy = spyOn(tileService, 'changeTileType');
            service.changeTileType(coordinate);

            expect(changeTileTypeSpy).toHaveBeenCalledWith(service.gameMap.mapGrid[coordinate.x][coordinate.y], service.selectedTile);
        });

        it('should remove item from tile if the selected tile is a closed door', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(editionPageItemGroupService, 'changeNItemPlaceable');
            const removeItemFromTileSpy = spyOn(editionPageItemGroupService, 'removeItemFromTile');

            service.selectedTile = TileType.ClosedDoor;
            service.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should remove item from tile if the selected tile is a Wall', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(editionPageItemGroupService, 'changeNItemPlaceable');
            const removeItemFromTileSpy = spyOn(editionPageItemGroupService, 'removeItemFromTile');

            service.selectedTile = TileType.Wall;
            service.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should not remove item from the tile if there is no item on the tile', () => {
            const coordinate: Coordinate = { x: 1, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(editionPageItemGroupService, 'changeNItemPlaceable');
            const removeItemFromTileSpy = spyOn(editionPageItemGroupService, 'removeItemFromTile');

            service.selectedTile = TileType.ClosedDoor;
            service.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).not.toHaveBeenCalled();
            expect(removeItemFromTileSpy).not.toHaveBeenCalled();
        });
    });

    describe('deleteTileOnClick', () => {
        it('should remove item from tile if there is an item on the tile', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const removeItemFromTileSpy = spyOn(editionPageItemGroupService, 'deleteItemFromTile');

            service.deleteTileOnClick(coordinate);

            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should change the tileType to ground if there is no item on the tile', () => {
            const coordinate: Coordinate = { x: 1, y: 0 };
            const changeTileTypeSpy = spyOn(tileService, 'changeTileType');

            service.deleteTileOnClick(coordinate);

            expect(changeTileTypeSpy).toHaveBeenCalled();
        });
    });

    it('should change the tileType to ground', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        const changeTileTypeSpy = spyOn(tileService, 'changeTileType');

        service.deleteTileOnEnter(coordinate);

        expect(changeTileTypeSpy).toHaveBeenCalled();
    });
    it('should not change the tileType to ground if itemGotDeleted is true', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        const changeTileTypeSpy = spyOn(tileService, 'changeTileType');
        service.itemGotDeleted = true;
        service.deleteTileOnEnter(coordinate);
        expect(service.itemGotDeleted).toBe(false);
        expect(changeTileTypeSpy).not.toHaveBeenCalled();
    });

    describe('onClickSave', () => {
        it('should set showConfirmBox to true', () => {
            service.onClickSave();
            expect(service.showConfirmBox).toBeTrue();
        });
    });

    it('should hide the restart box, reload the page, and reset the item container', () => {
        service.gameMap = MOCK_GAME_INVALID;
        const resetItemContainerSpy = spyOn(editionPageItemGroupService, 'resetItemContainer');

        service.onConfirmRestart(MOCK_GAME_VALID);

        expect(service.gameMap).toEqual(MOCK_GAME_VALID);
        expect(service.showRestartBox).toBeFalse();
        expect(resetItemContainerSpy).toHaveBeenCalled();
    });

    describe('onConfirmSave()', () => {
        let httpTestingController: HttpTestingController;

        beforeEach(() => {
            httpTestingController = TestBed.inject(HttpTestingController);
            spyOn(service, 'mapToImage').and.callFake(async () => Promise.resolve());
            spyOn(service, 'createGame').and.callFake(async () => Promise.resolve());
            spyOn(service, 'updateGameMap').and.callFake(async () => Promise.resolve());
            service.gameMap.mapImage = 'data:,';
        });

        afterEach(() => {
            httpTestingController.verify();
        });

        it('should set showConfirmBox to false', () => {
            service.showConfirmBox = true;
            service.onConfirmSave();

            expect(service.showConfirmBox).toBeFalse();
        });
        it('should set lastModified to the current date', () => {
            spyOn(gameValidationServiceSpy, 'validateGameData').and.returnValue({
                isValid: true,
                fields: { isNameValid: false, isDescriptionValid: false },
            });
            service.onConfirmSave();
            expect(service.gameMap.lastModified).toBe(new Date().toISOString().split('T')[0]);
        });

        it('should call mapToImage', () => {
            spyOn(gameValidationServiceSpy, 'validateGameData').and.returnValue({
                isValid: true,
                fields: { isNameValid: false, isDescriptionValid: false },
            });
            service.onConfirmSave();
            expect(service.mapToImage).toHaveBeenCalled();
        });

        it('should not call mapToImage if the game is invalid', () => {
            spyOn(gameValidationServiceSpy, 'validateGameData').and.returnValue({
                isValid: false,
                fields: { isNameValid: true, isDescriptionValid: true },
            });

            service.onConfirmSave();
            expect(service.mapToImage).not.toHaveBeenCalled();
        });

        it('should create a new game if the game dosent have an id', async () => {
            service.gameMap = MOCK_GAME_VALID_NO_ID;
            spyOn(gameValidationServiceSpy, 'validateGameData').and.returnValue({
                isValid: true,
                fields: { isNameValid: true, isDescriptionValid: true },
            });

            await service.onConfirmSave();
            expect(service.createGame).toHaveBeenCalled();
        });

        it('should call updateGameMap if the game has an id', async () => {
            spyOn(gameValidationServiceSpy, 'validateGameData').and.returnValue({
                isValid: true,
                fields: { isNameValid: true, isDescriptionValid: true },
            });
            await service.onConfirmSave();
            expect(service.updateGameMap).toHaveBeenCalled();
        });
    });

    describe('updateGameMap()', () => {
        let routerSpy: jasmine.Spy;
        beforeEach(() => {
            routerSpy = spyOn(router, 'navigate');
            spyOn(mapCommunicationServiceMock, 'updateGame').and.returnValue(Promise.resolve({ success: true, isNameValid: true }));
        });
        it('should navigate to /admin on successful game update', async () => {
            await service.updateGameMap();
            expect(mapCommunicationServiceMock.updateGame).toHaveBeenCalledWith(service.gameMap);
            expect(routerSpy).toHaveBeenCalledWith(['/admin']);
        });

        describe('createGame()', () => {
            it('should navigate to /admin on successful game creation', async () => {
                spyOn(mapCommunicationServiceMock, 'createGame').and.returnValue(Promise.resolve(true));
                await service.createGame();

                expect(mapCommunicationServiceMock.createGame).toHaveBeenCalledWith(service.gameMap);
                expect(routerSpy).toHaveBeenCalledWith(['/admin']);
            });

            it('should open a confirm box when clicking on the restart button', () => {
                service.showRestartBox = false;
                service.onClickRestart();
                expect(service.showRestartBox).toBeTrue();
            });

            it('should close the confirm box on cancel', () => {
                service.showConfirmBox = true;
                service.onCancel();
                expect(service.showConfirmBox).toBeFalse();
            });

            it('should navigate to /admin when goBackToAdmin is called', () => {
                service.goBackToAdmin();
                expect(routerSpy).toHaveBeenCalledWith(['/admin']);
            });

            it('should call dragCoordinates, reset draggedItem, and set cursor to default', () => {
                const spy = spyOn(editionPageItemGroupService, 'dragCoordinatesOutOfMap');
                service.mouseUp();

                expect(spy).toHaveBeenCalled();
            });
            describe('mapToImage()', async () => {
                it('should capture the map container as a PNG and set gameMap.mapImage on success', async () => {
                    const node = document.createElement('div');
                    node.id = 'game-map-container';
                    document.body.appendChild(node);
                    spyOn(document, 'getElementById').and.returnValue(node);
                    spyOn(service, 'mapToImage').and.callThrough();
                    await service.mapToImage();
                    expect(service.gameMap.mapImage).toBe('data:,');
                    document.body.removeChild(node);
                });
            });
        });
    });
    describe('itemPickUp', () => {
        it('should call dragItemFromTile with the correct coordinate', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const dragItemFromTileSpy = spyOn(editionPageItemGroupService, 'dragItemFromTile');
            service.itemPickUp(coordinate);
            expect(dragItemFromTileSpy).toHaveBeenCalledWith(coordinate);
        });
    });

    describe('itemDrop', () => {
        it('should call dragCoordinates with the correct coordinate', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const dragCoordinatesSpy = spyOn(editionPageItemGroupService, 'dragCoordinates');
            service.itemDrop(coordinate);
            expect(dragCoordinatesSpy).toHaveBeenCalledWith(coordinate);
        });
    });
});
