import { Component, computed, HostListener, inject, Signal } from '@angular/core';
import { Map } from '@app/interfaces/map';
import { MapService } from '@app/services/map.service';

@Component({
    selector: 'map-list',
    standalone: true,
    templateUrl: './map-list.html',
    styleUrls: ['./map-list.scss'],
})
export class MapListComponent {
    private mapService = inject(MapService);

    maps: Signal<Map[]> = this.mapService.maps.asReadonly();
    itemsCount: Signal<number> = computed(() => {
        return this.maps().length;
    });
}
