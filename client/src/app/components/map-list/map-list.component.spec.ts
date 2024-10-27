import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { MOCK_GAME_1, MOCK_GAME_2 } from '@app/mocks/mock-games';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { of } from 'rxjs';

describe('MapListComponent', () => {
    let component: MapListComponent;
    let fixture: ComponentFixture<MapListComponent>;
    let mockMapCommunicationService: Partial<MapCommunicationService>;
    let mockMapsSignal: WritableSignal<GameMapSummary[]>;
    let mockSelectedGame: WritableSignal<GameMapSummary>;

    const mockMaps: GameMapSummary[] = [MOCK_GAME_1, MOCK_GAME_2];

    beforeEach(async () => {
        mockMapsSignal = signal<GameMapSummary[]>(mockMaps);
        mockSelectedGame = signal(MOCK_GAME_1);

        mockMapCommunicationService = {
            gamesSummary: mockMapsSignal,
            fetchGameSummaries: jasmine.createSpy('fetchGameSummaries'),
            selectedGame: mockSelectedGame,
        };
        mockMapCommunicationService.confirmation$ = of('anId');

        await TestBed.configureTestingModule({
            imports: [MapListComponent],
            providers: [{ provide: MapCommunicationService, useValue: mockMapCommunicationService }],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(MapListComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should fetch the list of maps from the service', () => {
        expect(mockMapCommunicationService.fetchGameSummaries).toHaveBeenCalled();
        expect(component.maps().length).toBe(2);
    });
});
