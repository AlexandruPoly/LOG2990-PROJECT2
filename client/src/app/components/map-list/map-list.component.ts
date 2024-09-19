import { Component, computed, EventEmitter, inject, OnInit, Output, Signal } from '@angular/core';
import { MapItemComponent } from '@app/components/map-item/map-item.component';
import { GameMap } from '@app/interfaces/game-map';
import { MapService } from '@app/services/map.service';

@Component({
    selector: 'app-map-list',
    standalone: true,
    templateUrl: './map-list.component.html',
    styleUrls: ['./map-list.component.scss'],
    imports: [MapItemComponent],
})
export class MapListComponent implements OnInit {
    maps: Signal<GameMap[]>;
    itemsCount: Signal<number>;
    @Output() selectedmap = new EventEmitter<GameMap>();

    private mapService = inject(MapService);

    ngOnInit(): void {
        this.mapService.fetchGames();
    }

    constructor() {
        this.maps = this.mapService.maps;
        this.itemsCount = computed(() => {
            return this.maps().length;
        });
    }
    onMapItemClicked(selectedmap: GameMap) {
        this.selectedmap.emit(selectedmap);
    }
}
