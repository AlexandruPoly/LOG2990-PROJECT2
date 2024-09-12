import { Component, computed, inject, Signal } from '@angular/core';
import { Map } from '@app/interfaces/map';
import { MapService } from '@app/services/map.service';
import { MapItemComponent } from '../map-item/map-item.component';

@Component({
    selector: 'app-map-list',
    standalone: true,
    templateUrl: './map-list.component.html',
    styleUrls: ['./map-list.component.scss'],
    imports: [MapItemComponent],
})
export class MapListComponent {
    private mapService = inject(MapService);

    maps: Signal<Map[]> = this.mapService.maps;
    itemsCount: Signal<number> = computed(() => {
        return this.maps().length;
    });
}
