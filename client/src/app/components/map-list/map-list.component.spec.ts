import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { GameMap } from '@app/interfaces/game-map';
import { mockGame1, mockGame2 } from '@app/mocks/mock-games';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

describe('MapListComponent', () => {
    let component: MapListComponent;
    let fixture: ComponentFixture<MapListComponent>;
    let mockMapCommunicationService: Partial<MapCommunicationService>;
    let mockMapsSignal: WritableSignal<GameMap[]>;

    const mockMaps: GameMap[] = [mockGame1, mockGame2];

    beforeEach(async () => {
        mockMapsSignal = signal<GameMap[]>(mockMaps);

        mockMapCommunicationService = {
            maps: mockMapsSignal,
            fetchGames: jasmine.createSpy('fetchGames'),
        };

        await TestBed.configureTestingModule({
            imports: [MapListComponent],
            providers: [{ provide: MapCommunicationService, useValue: mockMapCommunicationService }],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(MapListComponent);
        component = fixture.componentInstance;
        fixture.detectChanges(); // Trigger change detection
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should fetch the list of maps from the service', () => {
        expect(mockMapCommunicationService.fetchGames).toHaveBeenCalled();
        expect(component.maps().length).toBe(2);
    });

    it('should emit selected map on map item click', () => {
        spyOn(component.selectedmap, 'emit');
        const selectedMap: GameMap = mockMaps[0];

        component.onMapItemClicked(selectedMap);

        expect(component.selectedmap.emit).toHaveBeenCalledWith(selectedMap);
    });

    it('should compute the number of items correctly', () => {
        expect(component.itemsCount()).toBe(2);
    });
});
