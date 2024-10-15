import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { EditionPageService } from '@app/services/edition-page/edition-page.service';
import { TileType } from 'src/const/const-tile';
import { EditionPageComponent } from './edition-page.component';
import { mockGameValid } from '@app/mocks/mock-games';
import { ITEM_CONTAINER_DATA as MOCK_ITEM_CONTAINER_DATA } from '@app/mocks/mock-item-container-data';

describe('EditionPageComponent', () => {
    let component: EditionPageComponent;
    let fixture: ComponentFixture<EditionPageComponent>;
    let mockEditionPageService: jasmine.SpyObj<EditionPageService>;
    let mockRouter: jasmine.SpyObj<Router>;
    const gameMap = mockGameValid;

    beforeEach(async () => {
        window.history.pushState({ gameMap }, 'Test Title');

        mockEditionPageService = jasmine.createSpyObj('EditionPageService', [
            'onInit',
            'tileChanged',
            'changeTileType',
            'deleteTileOnClick',
            'deleteTileOnEnter',
            'onClickSave',
            'onClickRestart',
            'onConfirmSave',
            'updateGameMap',
            'onClearError',
            'onCancel',
            'onConfirmRestart',
            'mapToImage',
            'createGame',
            'mouseUp',
        ]);

        mockEditionPageService.gameMap = mockGameValid;
        mockEditionPageService.itemContainerData = MOCK_ITEM_CONTAINER_DATA;
        mockEditionPageService.selectedTile = TileType.Ground;
        mockEditionPageService.isNameValid = true;
        mockEditionPageService.isDescriptionValid = true;
        mockEditionPageService.showConfirmBox = false;
        mockEditionPageService.showRestartBox = false;
        mockEditionPageService.showErrorBox = false;
        mockEditionPageService.errorMessage = '';

        mockRouter = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [EditionPageComponent],
            providers: [
                { provide: EditionPageService, useValue: mockEditionPageService },
                { provide: Router, useValue: mockRouter },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(EditionPageComponent);
        component = fixture.componentInstance;
    });

    it('should create the EditionPageComponent', () => {
        expect(component).toBeTruthy();
    });

    it('should call onInit on ngOnInit', () => {
        component.ngOnInit();
        expect(mockEditionPageService.onInit).toHaveBeenCalledWith(gameMap);
    });

    it('should call tileChanged', () => {
        const tileType = TileType.Wall;
        component.tileChanged(tileType);
        expect(mockEditionPageService.tileChanged).toHaveBeenCalledWith(tileType);
    });

    it('should call changeTileType', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        component.changeTileType(coordinate);
        expect(mockEditionPageService.changeTileType).toHaveBeenCalledWith(coordinate);
    });

    it('should call deleteTileOnClick', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        component.deleteTileOnClick(coordinate);
        expect(mockEditionPageService.deleteTileOnClick).toHaveBeenCalledWith(coordinate);
    });

    it('should call deleteTileOnEnter', () => {
        const coordinate: Coordinate = { x: 0, y: 0 };
        component.deleteTileOnEnter(coordinate);
        expect(mockEditionPageService.deleteTileOnEnter).toHaveBeenCalledWith(coordinate);
    });

    it('should call onClickSave', () => {
        component.onClickSave();
        expect(mockEditionPageService.onClickSave).toHaveBeenCalled();
    });

    it('should call onClickRestart', () => {
        component.onClickRestart();
        expect(mockEditionPageService.onClickRestart).toHaveBeenCalled();
    });

    it('should call onConfirmSave', async () => {
        await component.onConfirmSave();
        expect(mockEditionPageService.onConfirmSave).toHaveBeenCalled();
    });

    it('should call updateGameMap', async () => {
        await component.updateGameMap();
        expect(mockEditionPageService.updateGameMap).toHaveBeenCalled();
    });

    it('should call onClearError', () => {
        component.onClearError();
        expect(mockEditionPageService.onClearError).toHaveBeenCalled();
    });

    it('should call onCancel', () => {
        component.onCancel();
        expect(mockEditionPageService.onCancel).toHaveBeenCalled();
    });

    it('should call onConfirmRestart', () => {
        component.onConfirmRestart();
        expect(mockEditionPageService.onConfirmRestart).toHaveBeenCalledWith(gameMap);
    });

    it('should call mapToImage', async () => {
        await component.mapToImage();
        expect(mockEditionPageService.mapToImage).toHaveBeenCalled();
    });

    it('should navigate back to admin on goBackToAdmin', () => {
        component.goBackToAdmin();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });

    it('should call createGame', async () => {
        await component.createGame();
        expect(mockEditionPageService.createGame).toHaveBeenCalled();
    });

    it('should call mouseUp', () => {
        component.mouseUp();
        expect(mockEditionPageService.mouseUp).toHaveBeenCalled();
    });

    it('should get gameMap from service', () => {
        expect(component.gameMap).toEqual(mockEditionPageService.gameMap);
    });

    it('should get itemContainerData from service', () => {
        expect(component.itemContainerData).toEqual(mockEditionPageService.itemContainerData);
    });

    it('should get tileType', () => {
        expect(component.tileType).toEqual(TileType);
    });

    it('should get selectedTile from service', () => {
        expect(component.selectedTile).toEqual(mockEditionPageService.selectedTile);
    });

    it('should get isNameValid from service', () => {
        expect(component.isNameValid).toEqual(mockEditionPageService.isNameValid);
    });

    it('should get isDescriptionValid from service', () => {
        expect(component.isDescriptionValid).toEqual(mockEditionPageService.isDescriptionValid);
    });

    it('should get showConfirmBox from service', () => {
        expect(component.showConfirmBox).toEqual(mockEditionPageService.showConfirmBox);
    });

    it('should get showRestartBox from service', () => {
        expect(component.showRestartBox).toEqual(mockEditionPageService.showRestartBox);
    });

    it('should get showErrorBox from service', () => {
        expect(component.showErrorBox).toEqual(mockEditionPageService.showErrorBox);
    });

    it('should get errorMessage from service', () => {
        expect(component.errorMessage).toEqual(mockEditionPageService.errorMessage);
    });
});
