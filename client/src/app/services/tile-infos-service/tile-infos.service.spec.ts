import { TestBed } from '@angular/core/testing';
import { TileInfosService } from './tile-infos.service';

describe('ErrorService', () => {
    let service: TileInfosService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(TileInfosService);

        // service.setup
    });

    it('should create', () => {
        expect(service).toBeTruthy();
    });
});
