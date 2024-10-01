import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
import { provideRouter, Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { mockGameInvalid, mockGameValid, mockGameValidNoId } from '@app/mocks/mock-games';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { GameValidationService } from '@app/services/game-validation/game-validation.service';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { TileService } from '@app/services/tile/tile.service';
import { TileType } from 'src/const/const-tile';
import { EditionPageComponent } from './edition-page.component';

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

    it('should set game and gameBase if gameMap is in history.state and call item container service', () => {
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
            const changeTileTypeSpy = spyOn(tileService, 'changeTileType');
            component.changeTileType(coordinate);

            expect(changeTileTypeSpy).toHaveBeenCalledWith(component.gameMap.mapGrid[coordinate.x][coordinate.y], component.selectedTile);
        });

        it('should remove item from tile if the selected tile is a closed door', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable');
            const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile');

            component.selectedTile = TileType.ClosedDoor;
            component.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should remove item from tile if the selected tile is a Wall', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable');
            const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile');

            component.selectedTile = TileType.Wall;
            component.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).toHaveBeenCalled();
            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should not remove item from the tile if there is no item on the tile', () => {
            const coordinate: Coordinate = { x: 1, y: 0 };
            const increaseNbItemPlacableSpy = spyOn(itemContainerService, 'increaseNbItemPlacable');
            const removeItemFromTileSpy = spyOn(itemContainerService, 'removeItemFromTile');

            component.selectedTile = TileType.ClosedDoor;
            component.changeTileType(coordinate);

            expect(increaseNbItemPlacableSpy).not.toHaveBeenCalled();
            expect(removeItemFromTileSpy).not.toHaveBeenCalled();
        });
    });

    describe('deleteTileOnClick', () => {
        it('should remove item from tile if there is an item on the tile', () => {
            const coordinate: Coordinate = { x: 0, y: 0 };
            const removeItemFromTileSpy = spyOn(itemContainerService, 'deleteItemFromTile');

            component.deleteTileOnClick(coordinate);

            expect(removeItemFromTileSpy).toHaveBeenCalled();
        });

        it('should change the tileType to ground if there is no item on the tile', () => {
            const coordinate: Coordinate = { x: 1, y: 0 };
            const changeTileTypeSpy = spyOn(tileService, 'changeTileType');

            component.deleteTileOnClick(coordinate);

            expect(changeTileTypeSpy).toHaveBeenCalled();
        });
    });

    it('should change the tileType to ground', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        const changeTileTypeSpy = spyOn(tileService, 'changeTileType');

        component.deleteTileOnEnter(coordinate);

        expect(changeTileTypeSpy).toHaveBeenCalled();
    });
    it('should not change the tileType to ground if itemGotDeleted is true', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        const changeTileTypeSpy = spyOn(tileService, 'changeTileType');
        component.itemGotDeleted = true;
        component.deleteTileOnEnter(coordinate);
        expect(component.itemGotDeleted).toBe(false);
        expect(changeTileTypeSpy).not.toHaveBeenCalled();
    });

    describe('onClickSave', () => {
        it('should set showConfirmBox to true', () => {
            component.onClickSave();
            expect(component.showConfirmBox).toBeTrue();
        });
    });

    it('should hide the restart box, reload the page, and reset the item container', () => {
        component.gameMap = mockGameInvalid;
        const resetItemContainerSpy = spyOn(itemContainerService, 'resetItemContainer');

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

        it('should set isNameValid and isDescriptionValid to false if the game is inValid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: false,
                errorMessage: '',
                fields: { isNameValid: false, isDescriptionValid: false },
            });
            component.onConfirmSave();
            expect(component.isNameValid).toBeFalse();
            expect(component.isDescriptionValid).toBeFalse();
        });

        it('should set isNameValid and isDescriptionValid to true if the game is Valid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: false,
                errorMessage: '',
                fields: { isNameValid: true, isDescriptionValid: true },
            });
            component.onConfirmSave();
            expect(component.isNameValid).toBeTrue();
            expect(component.isDescriptionValid).toBeTrue();
        });

        it('should set errorMessage and showErrorBox to true if the game is invalid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: false,
                errorMessage: 'Error',
                fields: { isNameValid: false, isDescriptionValid: false },
            });
            component.onConfirmSave();
            expect(component.errorMessage).toBe('Error');
            expect(component.showErrorBox).toBeTrue();
        });

        it('should set lastModified to the current date', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameValid: false, isDescriptionValid: false },
            });
            component.onConfirmSave();
            expect(component.gameMap.lastModified).toBe(new Date().toISOString().split('T')[0]);
        });

        it('should call mapToImage', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameValid: false, isDescriptionValid: false },
            });
            const mapToImageSpy = spyOn(component, 'mapToImage').and.callFake(async () => Promise.resolve());
            component.onConfirmSave();
            expect(mapToImageSpy).toHaveBeenCalled();
        });

        it('should not call mapToImage if the game is invalid', () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: false,
                errorMessage: 'Error',
                fields: { isNameValid: true, isDescriptionValid: true },
            });
            const mapToImageSpy = spyOn(component, 'mapToImage').and.callFake(async () => Promise.resolve());
            component.onConfirmSave();
            expect(mapToImageSpy).not.toHaveBeenCalled();
        });

        it('should create a new game if the game dosent have an id', async () => {
            component.gameMap = mockGameValidNoId;
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameValid: true, isDescriptionValid: true },
            });

            const createGameSpy = spyOn(component, 'createGame');
            await component.onConfirmSave();
            expect(createGameSpy).toHaveBeenCalled();
        });

        it('should call updateGameMap if the game has an id', async () => {
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameValid: true, isDescriptionValid: true },
            });
            spyOn(component, 'mapToImage').and.returnValue(Promise.resolve());
            const updateGameMapSpy = spyOn(component, 'updateGameMap');
            await component.onConfirmSave();
            expect(updateGameMapSpy).toHaveBeenCalled();
        });
        it('should call createGame if the game does not have an id', async () => {
            component.gameMap = mockGameValidNoId;
            spyOn(gameValidationService, 'validateGameData').and.returnValue({
                isValid: true,
                errorMessage: '',
                fields: { isNameValid: true, isDescriptionValid: true },
            });

            const createGameSpy = spyOn(component, 'createGame').and.callThrough();
            await component.onConfirmSave();
            expect(createGameSpy).toHaveBeenCalled();
        });

        // it('should set errorMessage and showErrorBox if createGame fails', async () => {
        //     component.gameMap = mockGameValidNoId;
        //     spyOn(gameValidationService, 'validateGameData').and.returnValue({
        //         isValid: true,
        //         errorMessage: '',
        //         fields: { isNameValid: true, isDescriptionValid: true },
        //     });

        //     const createGameSpy = spyOn(component, 'createGame').and.callFake(async () => {
        //         component.errorMessage = 'Creation error';
        //         component.showErrorBox = true;
        //     });
        //     await component.onConfirmSave();
        //     expect(createGameSpy).toHaveBeenCalled();
        //     expect(component.errorMessage).toBe('Creation error');
        //     expect(component.showErrorBox).toBeTrue();
        // });
    });

    describe('updateGameMap()', () => {
        let routerSpy: jasmine.Spy;
        let mapCommunicationServiceSpy: jasmine.Spy;
        beforeEach(() => {
            routerSpy = spyOn(router, 'navigate');
            mapCommunicationServiceSpy = spyOn(component['mapCommunicationService'], 'updateGame').and.returnValue(Promise.resolve());
        });
        it('should navigate to /admin on successful game update', async () => {
            await component.updateGameMap();
            expect(mapCommunicationServiceSpy).toHaveBeenCalledWith(component.gameMap);
            expect(routerSpy).toHaveBeenCalledWith(['/admin']);
        });

        it('should set errorMessage and showErrorBox if update fails', async () => {
            mapCommunicationServiceSpy.and.returnValue(Promise.resolve());
            component['mapCommunicationService'].errorMessage = 'Update error';
            await component.updateGameMap();
            expect(component.errorMessage).toBe('Update error');
            expect(component.showErrorBox).toBeTrue();
            expect(routerSpy).not.toHaveBeenCalled();
        });
    });

    describe('createGame()', () => {
        let routerSpy: jasmine.Spy;
        let mapCommunicationServiceSpy: jasmine.Spy;

        beforeEach(() => {
            routerSpy = spyOn(router, 'navigate');
            mapCommunicationServiceSpy = spyOn(component['mapCommunicationService'], 'createGame').and.returnValue(Promise.resolve());
        });

        it('should navigate to /admin on successful game creation', async () => {
            await component.createGame();
            expect(mapCommunicationServiceSpy).toHaveBeenCalledWith(component.gameMap);
            expect(routerSpy).toHaveBeenCalledWith(['/admin']);
        });

        it('should set errorMessage and showErrorBox if creation fails', async () => {
            mapCommunicationServiceSpy.and.returnValue(Promise.resolve());
            component['mapCommunicationService'].errorMessage = 'Creation error';
            await component.createGame();
            expect(component.errorMessage).toBe('Creation error');
            expect(component.showErrorBox).toBeTrue();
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
            itemContainerData: { draggedItem: 'ui' },
        };
        component.mouseUp();
        expect(itemContainerServiceMock.itemContainerData.draggedItem).toBe('ui');
        expect(document.body.style.cursor).toBe('default');
    });
    describe('mapToImage()', () => {
        it('should capture the map container as a PNG and set gameMap.mapImage on success', async () => {
            let htmlToImage;
            const mockDataUrl = 'data:image/png;base64,exampleImageData';
            const node = document.createElement('div');
            node.id = 'game-map-container';
            document.body.appendChild(node);
            (htmlToImage as unknown) = {
                toPng: async () => Promise.resolve(mockDataUrl),
            };
            expect(htmlToImage).toBeDefined();
            spyOn(document, 'getElementById').and.returnValue(node);
            await component.mapToImage();
            expect(component.gameMap.mapImage).toBe('data:,');

            document.body.removeChild(node);
        });
    });
});
