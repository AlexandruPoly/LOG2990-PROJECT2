import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Coordinate } from '@app/interfaces/coordinate';
import { MOCK_GAME_VALID } from '@app/mocks/mock-games';
import { EditionPageService } from '@app/services/edition-page/edition-page.service';
import { TileType } from '@common/const-tile';
import { EditionPageComponent } from './edition-page.component';

describe('EditionPageComponent', () => {
    let component: EditionPageComponent;
    let fixture: ComponentFixture<EditionPageComponent>;
    let mockEditionPageService: jasmine.SpyObj<EditionPageService>;
    let mockRouter: jasmine.SpyObj<Router>;
    const gameMap = MOCK_GAME_VALID;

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
            'goBackToAdmin',
            'createGame',
            'mouseUp',
            'itemPickUp',
            'itemDrop',
        ]);

        mockEditionPageService.gameMap = MOCK_GAME_VALID;
        mockEditionPageService.selectedTile = TileType.Ground;
        mockEditionPageService.showConfirmBox = false;
        mockEditionPageService.showRestartBox = false;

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

    it('should call goBackToAdmin', () => {
        component.goBackToAdmin();
        expect(mockEditionPageService.goBackToAdmin).toHaveBeenCalled();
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

    it('should get tileType', () => {
        expect(component.tileType).toEqual(TileType);
    });

    it('should get selectedTile from service', () => {
        expect(component.selectedTile).toEqual(mockEditionPageService.selectedTile);
    });

    it('should get showConfirmBox from service', () => {
        expect(component.showConfirmBox).toEqual(mockEditionPageService.showConfirmBox);
    });

    it('should get showRestartBox from service', () => {
        expect(component.showRestartBox).toEqual(mockEditionPageService.showRestartBox);
    });
    it('should call itemPickUp', () => {
        const coord: Coordinate = { x: 1, y: 1 };
        component.itemPickUp(coord);
        expect(mockEditionPageService.itemPickUp).toHaveBeenCalledWith(coord);
    });
    it('should call itemDrop', () => {
        const coord: Coordinate = { x: 1, y: 1 };
        component.itemDrop(coord);
        expect(mockEditionPageService.itemDrop).toHaveBeenCalledWith(coord);
    });
});
