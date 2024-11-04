import { TestBed } from '@angular/core/testing';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { MOCK_TILE, MOCK_TILE_2 } from '@app/mocks/mock-tiles';
import { TileInfosService } from './tile-infos.service';

describe('TileInfosService', () => {
    let service: TileInfosService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [TileInfosService],
        });
        service = TestBed.inject(TileInfosService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should have initial tile as null', () => {
        expect(service.tile()).toBeNull();
    });

    it('should have initial character as null', () => {
        expect(service.character()).toBeNull();
    });

    it('should set and get tile correctly', () => {
        service.tile = MOCK_TILE;
        expect(service.tile()).toEqual(MOCK_TILE);
    });

    it('should set and get character correctly', () => {
        service.character = MOCK_CHARACTER_1;
        expect(service.character()).toEqual(MOCK_CHARACTER_1);
    });

    it('should update tile signal correctly', () => {
        service.tile = MOCK_TILE;
        expect(service.tile()).toEqual(MOCK_TILE);

        service.tile = MOCK_TILE_2;
        expect(service.tile()).toEqual(MOCK_TILE_2);
    });

    it('should update character signal correctly', () => {
        service.character = MOCK_CHARACTER_1;
        expect(service.character()).toEqual(MOCK_CHARACTER_1);

        service.character = MOCK_CHARACTER_2;
        expect(service.character()).toEqual(MOCK_CHARACTER_2);
    });
});
