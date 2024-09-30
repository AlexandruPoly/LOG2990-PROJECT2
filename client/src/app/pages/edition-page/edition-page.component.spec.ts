import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
import { provideRouter, Router } from '@angular/router';
import { EditionPageComponent } from './edition-page.component';
import { mockGameInvalid, mockGameValid, mockGameValidNoId } from '@app/mocks/mock-games';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { GameValidationService } from '@app/services/game-validation/game-validation.service';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { Coordinate } from '@app/interfaces/coordinate';
import { TileService } from '@app/services/tile/tile.service';
import * as htmlToImage from 'html-to-image';
import { TileType } from 'src/const/const-tile';

describe('EditionPageComponent', () => {
    let component: EditionPageComponent;
    let fixture: ComponentFixture<EditionPageComponent>;
    let itemContainerService: ItemContainerService;
    let tileService: TileService;
    let gameValidationService: GameValidationService;

    let mockGameMap = mockGameValid;
    let router: Router;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MatTooltip, EditionPageComponent],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), Router, GameMapService],
        }).compileComponents();
    });

    beforeEach(() => {
        mockGameMap = mockGameValid;
        window.history.pushState({ gameMap: mockGameMap }, 'Test Title');

        fixture = TestBed.createComponent(EditionPageComponent);
        component = fixture.componentInstance;
        router = TestBed.inject(Router);
        fixture.detectChanges();
        itemContainerService = TestBed.inject(ItemContainerService);
        tileService = TestBed.inject(TileService);
        gameValidationService = TestBed.inject(GameValidationService);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set game and gameBase if gameMap is in history.state and call item conteiner service', () => {
        expect(component.gameMap).toEqual(mockGameMap);
        expect(component.itemContainerData.gameMap).toEqual(mockGameMap);
        expect(itemContainerService.itemContainerData).toEqual(component.itemContainerData);
    });

    describe('tileChanged', () => {
        beforeEach(() => {
            component.selectedTile = TileType.Water;
        });

        it('should set selectedTile to Ground and isTileSelected to false if the same tile is selected', () => {
            component.tileChanged(TileType.Water);

            expect(component.selectedTile).toBe(TileType.Ground);
            expect(itemContainerService.itemContainerData.isTileSelected).toBe(false);
        });

        it('should set selectedTile to the new tile and isTileSelected to true if a different tile is selected', () => {
            component.tileChanged(TileType.Wall);

            expect(component.selectedTile).toBe(TileType.Wall);
            expect(itemContainerService.itemContainerData.isTileSelected).toBe(true);
        });
    });

    describe('changeTileType', () => {
        it('should change the tileType', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            component.selectedTile = TileType.ClosedDoor;
            const changeTileTypeSpy = spyOn(tileService, 'changeTileType').and.callFake(() => {
                /* Empty */
            });
            component.changeTileType(coordinate);

            expect(changeTileTypeSpy).toHaveBeenCalledWith(component.gameMap.mapGrid[coordinate.x][coordinate.y], component.selectedTile);
        });

        it('should remove item from tile if the selected tile is a closed door', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable').and.callFake(() => {
                /* Empty */
            });
            const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile').and.callFake(() => {
                /* Empty */
            });

            component.selectedTile = TileType.ClosedDoor;
            component.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should remove item from tile if the selected tile is a wall', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable').and.callFake(() => {
                /* Empty */
            });
            const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile').and.callFake(() => {
                /* Empty */
            });

            component.selectedTile = TileType.Wall;
            component.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should not remove item from the tile if there is no item on the tile', () => {
            const coordinate: Coordinate = { x: 1, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable').and.callFake(() => {
                /* Empty */
            });
            const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile').and.callFake(() => {
                /* Empty */
            });

            component.selectedTile = TileType.ClosedDoor;
            component.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).not.toHaveBeenCalled();
            expect(removeItemFromTileSpy).not.toHaveBeenCalled();
        });
    });

    describe('deleteTileOnClick', () => {
        it('should remove item from tile if there is an item on the tile', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const removeItemFromTileSpy = spyOn(itemContainerService, 'deleteItemFromTile').and.callFake(() => {
                /* Empty */
            });

            component.deleteTileOnClick(coordinate);

            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should change the tileType to ground if there is no item on the tile', () => {
            const coordinate: Coordinate = { x: 1, y: 0 };
            const changeTileTypeSpy = spyOn(tileService, 'changeTileType').and.callFake(() => {
                /* Empty */
            });

            component.deleteTileOnClick(coordinate);

            expect(changeTileTypeSpy).toHaveBeenCalled();
        });
    });

    it('should change the tileType to ground', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        const changeTileTypeSpy = spyOn(tileService, 'changeTileType').and.callFake(() => {
            /* Empty */
        });

        component.deleteTileOnEnter(coordinate);

        expect(changeTileTypeSpy).toHaveBeenCalled();
    });

    describe('onClickSave', () => {
        it('should set showConfirmBox to true', () => {
            component.onClickSave();
            expect(component.showConfirmBox).toBeTrue();
        });
    });

    it('should hide the restart box, reload the page, and reset the item container', () => {
        component.gameMap = mockGameInvalid;
        const resetItemContainerSpy = spyOn(itemContainerService, 'resetItemContainer').and.callFake(() => {
            /* Empty */
        });

        component.onConfirmRestart();

        expect(component.gameMap).toEqual(mockGameValid);
        expect(component.itemContainerData.gameMap).toEqual(mockGameValid);
        expect(component.showRestartBox).toBeFalse();
        expect(resetItemContainerSpy).toHaveBeenCalled();
    });

    describe('onConfirmSave()', () => {
        let httpTestingController: HttpTestingController;

        beforeEach(() => {
            httpTestingController = TestBed.inject(HttpTestingController);
        });

        afterEach(() => {
            httpTestingController.verify();
        });

        it('should set showConfirmBox to false', () => {
            component.showConfirmBox = true;
            component.onConfirmSave();
            expect(component.showConfirmBox).toBeFalse();
        });

        it('should set isNameInvalid and isDescriptionInvalid to false if the game is valid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameInvalid: false, isDescriptionInvalid: false },
            });
            component.onConfirmSave();
            expect(component.isNameInvalid).toBeFalse();
            expect(component.isDescriptionInvalid).toBeFalse();
        });

        it('should set isNameInvalid and isDescriptionInvalid to true if the game is invalid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: false,
                errorMessage: '',
                fields: { isNameInvalid: true, isDescriptionInvalid: true },
            });
            component.onConfirmSave();
            expect(component.isNameInvalid).toBeTrue();
            expect(component.isDescriptionInvalid).toBeTrue();
        });

        it('should set errorMessage and showErrorBox to true if the game is invalid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: false,
                errorMessage: 'Error',
                fields: { isNameInvalid: false, isDescriptionInvalid: false },
            });
            component.onConfirmSave();
            expect(component.errorMessage).toBe('Error');
            expect(component.showErrorBox).toBeTrue();
        });

        it('should set lastModified to the current date', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameInvalid: false, isDescriptionInvalid: false },
            });
            component.onConfirmSave();
            expect(component.gameMap.lastModified).toBe(new Date().toISOString().split('T')[0]);
        });

        it('should call mapToImage', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameInvalid: false, isDescriptionInvalid: false },
            });
            const mapToImageSpy = spyOn(component, 'mapToImage').and.callFake(async () => Promise.resolve());
            component.onConfirmSave();
            expect(mapToImageSpy).toHaveBeenCalled();
        });

        it('should not call mapToImage if the game is invalid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: false,
                errorMessage: 'Error',
                fields: { isNameInvalid: false, isDescriptionInvalid: false },
            });
            const mapToImageSpy = spyOn(component, 'mapToImage').and.callFake(async () => Promise.resolve());
            component.onConfirmSave();
            expect(mapToImageSpy).not.toHaveBeenCalled();
        });

        it('should create a new game if the game dosent have an id', async () => {
            component.gameMap = mockGameValidNoId;
            spyOn(component, 'mapToImage').and.returnValue(Promise.resolve());
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameInvalid: false, isDescriptionInvalid: false },
            });
            const createGameSpy = spyOn(component, 'createGame').and.callFake(() => {
                /* Empty */
            });

            await component.onConfirmSave();
            expect(createGameSpy).toHaveBeenCalled();
        });

        it('should call updateGameMap if the game has an id', async () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameInvalid: false, isDescriptionInvalid: false },
            });
            spyOn(component, 'mapToImage').and.returnValue(Promise.resolve());
            const updateGameMapSpy = spyOn(component, 'updateGameMap').and.callFake(() => {
                /* Empty */
            });

            await component.onConfirmSave();
            expect(updateGameMapSpy).toHaveBeenCalled();
        });
    });

    describe('updateGameMap()', () => {
        let routerSpy: jasmine.Spy;

        let httpTestingController: HttpTestingController;

        beforeEach(() => {
            routerSpy = spyOn(router, 'navigate');
            httpTestingController = TestBed.inject(HttpTestingController);
        });

        afterEach(() => {
            httpTestingController.verify();
        });

        it('should navigate to /admin on successful game creation', () => {
            component.gameMap = mockGameValid;
            component.updateGameMap();
            const req = httpTestingController.expectOne('http://localhost:3000/api/games/${this.gameMap._id}');
            expect(req.request.method).toBe('PUT');
            req.flush({});
            expect(routerSpy).toHaveBeenCalledWith(['/admin']);
        });

        it('should set errorMessage and showErrorBox on HTTP error', () => {
            component.gameMap = mockGameValid;
            component.updateGameMap();
            const req = httpTestingController.expectOne('http://localhost:3000/api/games/${this.gameMap._id}');
            expect(req.request.method).toBe('PUT');
            req.flush({}, { status: 500, statusText: 'Internal Server Error' });
            expect(component.errorMessage).toBe('Une erreur est survenue lors de la sauvegarde du jeu');
            expect(component.showErrorBox).toBe(true);
            expect(routerSpy).not.toHaveBeenCalled();
        });

        it('should call createGame if the game is not found', () => {
            component.gameMap = mockGameValid;
            const createGameSpy = spyOn(component, 'createGame').and.callFake(() => {
                /* Empty */
            });
            component.updateGameMap();
            const req = httpTestingController.expectOne('http://localhost:3000/api/games/${this.gameMap._id}');
            expect(req.request.method).toBe('PUT');
            req.flush({}, { status: 404, statusText: 'Not Found' });
            expect(createGameSpy).toHaveBeenCalled();
        });
    });

    describe('createGame()', () => {
        let routerSpy: jasmine.Spy;
        let httpTestingController: HttpTestingController;

        beforeEach(() => {
            routerSpy = spyOn(router, 'navigate');
            httpTestingController = TestBed.inject(HttpTestingController);
        });

        afterEach(() => {
            httpTestingController.verify();
        });

        it('should navigate to /admin on successful game creation', () => {
            component.gameMap = mockGameValid;
            component.createGame();
            const req = httpTestingController.expectOne('http://localhost:3000/api/games');
            expect(req.request.method).toBe('POST');
            req.flush({});
            expect(routerSpy).toHaveBeenCalledWith(['/admin']);
        });

        it('should set errorMessage and showErrorBox on HTTP error', () => {
            component.gameMap = mockGameValid;
            component.createGame();
            const req = httpTestingController.expectOne('http://localhost:3000/api/games');
            expect(req.request.method).toBe('POST');
            req.flush({}, { status: 500, statusText: 'Internal Server Error' });
            expect(component.errorMessage).toBe('Une erreur est survenue lors de la sauvegarde du jeu');
            expect(component.showErrorBox).toBe(true);
            expect(routerSpy).not.toHaveBeenCalled();
        });
    });

    it('should open a confirm box when clicking on the restart button', () => {
        component.showRestartBox = false;
        component.onClickRestart();
        expect(component.showRestartBox).toBeTrue();
    });

    it('should clear error when closing the error box', () => {
        component.errorMessage = 'Error message';
        component.showErrorBox = true;
        component.onClearError();
        expect(component.errorMessage).toBe('');
        expect(component.showErrorBox).toBeFalse();
    });

    it('should close the confirm box on cancel', () => {
        component.showConfirmBox = true;
        component.onCancel();
        expect(component.showConfirmBox).toBeFalse();
    });

    it('should navigate to /admin when goBackToAdmin is called', () => {
        const routerSpy = spyOn(router, 'navigate');
        component.goBackToAdmin();
        expect(routerSpy).toHaveBeenCalledWith(['/admin']);
    });

    it('should call dragCoordinates, reset draggedItem, and set cursor to default', () => {
        const itemContainerServiceMock = {
            dragCoordinates: () => {
                /* Empty */
            },
            itemContainerData: { draggedItem: 'ui' },
        };
        component.mouseUp();
        expect(itemContainerServiceMock.itemContainerData.draggedItem).toBe('ui');
        expect(document.body.style.cursor).toBe('default');
    });
    describe('mapToImage()', () => {
        it('should capture the map container as a PNG and set gameMap.mapImage on success', async () => {
            const mockDataUrl = 'data:,';
            const node = document.createElement('div');
            node.id = 'game-map-container';
            document.body.appendChild(node);
            (htmlToImage as unknown) = { toPng: async () => Promise.resolve(mockDataUrl) };
            spyOn(document, 'getElementById').and.returnValue(node);
            await component.mapToImage();
            expect(component.gameMap.mapImage).toBe('data:,');
            document.body.removeChild(node);
        });
    });
});
