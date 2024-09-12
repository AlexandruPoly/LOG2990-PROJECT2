import { Component, computed, inject, Signal } from '@angular/core';
import { MapItemComponent } from '@app/components/map-item/map-item.component';
import { Map } from '@app/interfaces/map';
import { MapService } from '@app/services/map.service';

@Component({
    selector: 'app-map-list',
    standalone: true,
    templateUrl: './map-list.component.html',
    styleUrls: ['./map-list.component.scss'],
    imports: [MapItemComponent],
})
export class MapListComponent {
    maps: Signal<Map[]>;

    itemsCount: Signal<number>;

    private mapService = inject(MapService);

    constructor() {
        this.maps = this.mapService.maps;
        this.itemsCount = computed(() => {
            return this.maps().length;
        });
    }
}
