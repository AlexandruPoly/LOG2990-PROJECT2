import { Component, computed, EventEmitter, inject, OnInit, Output, Signal } from '@angular/core';
import { MapItemComponent } from '@app/components/map-item/map-item.component';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

@Component({
    selector: 'app-map-list',
    standalone: true,
    templateUrl: './map-list.component.html',
    styleUrls: ['./map-list.component.scss'],
    imports: [MapItemComponent],
})
export class MapListComponent implements OnInit {
    onMapItemClicked(selectedMap: GameMapSummary) {
        throw new Error('Method not implemented.');
    }
    @Output() errorMessage = new EventEmitter<string | null>();

    selectedMap: Signal<GameMapSummary>;
    maps: Signal<GameMapSummary[]>;
    itemsCount: Signal<number>;

    private mapService = inject(MapCommunicationService);

    constructor() {
        this.maps = this.mapService.gamesSummary;
        this.mapService.selectedGame.set(null);
        this.itemsCount = computed(() => {
            return this.maps().length;
        });
    }

    ngOnInit(): void {
        this.mapService.fetchGameSummaries();
    }
}
