import { TestBed } from '@angular/core/testing';
import { Tile } from '@app/interfaces/tile';
import { Tools } from '@app/interfaces/tool.enum';
import { TileType } from 'src/const/const-tile';
import { EditionPageService } from './edition-page.service';
import { TileService } from './tile/tile.service';
// import * as htmlToImage from 'html-to-image';
// import { GameMap } from '@app/interfaces/game-map';

describe('EditionPageService', () => {
    let service: EditionPageService;
    let tileServiceSpy: jasmine.SpyObj<TileService>;

    beforeEach(() => {
        const spy = jasmine.createSpyObj('TileService', ['changeTileType']);

        TestBed.configureTestingModule({
            providers: [EditionPageService, { provide: TileService, useValue: spy }],
        });

        service = TestBed.inject(EditionPageService);
        tileServiceSpy = TestBed.inject(TileService) as jasmine.SpyObj<TileService>;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('#changeTileType', () => {
        let tile: Tile;

        beforeEach(() => {
            tile = { tileType: TileType.Ground } as Tile;
        });

        it('should change tile type to Water when tool is Eau', () => {
            service.changeTileType(tile, Tools.Eau);
            expect(tileServiceSpy.changeTileType).toHaveBeenCalledWith(tile, TileType.Water);
        });

        it('should change tile type to Ice when tool is Glace', () => {
            service.changeTileType(tile, Tools.Glace);
            expect(tileServiceSpy.changeTileType).toHaveBeenCalledWith(tile, TileType.Ice);
        });

        it('should change tile type to Wall when tool is Mur', () => {
            service.changeTileType(tile, Tools.Mur);
            expect(tileServiceSpy.changeTileType).toHaveBeenCalledWith(tile, TileType.Wall);
        });

        it('should change tile type to ClosedDoor when tool is Porte', () => {
            service.changeTileType(tile, Tools.Porte);
            expect(tileServiceSpy.changeTileType).toHaveBeenCalledWith(tile, TileType.ClosedDoor);
        });

        it('should change tile type to Ground when tool is Supprimer', () => {
            service.changeTileType(tile, Tools.Supprimer);
            expect(tileServiceSpy.changeTileType).toHaveBeenCalledWith(tile, TileType.Ground);
        });
    });
});
