import { Injectable, signal, Signal } from '@angular/core';
import { Map } from '@app/interfaces/map';

@Injectable({
    providedIn: 'root',
})
export class MapService {
    // TODO
    @Injectable({
        providedIn: 'root',
    })
    private initialMaps: Map[] = [
        {
            name: 'Map1',
            size: 10,
            gameMode: 'Capture the flag',
            preImage: null,
            changeDate: new Date(),
        },
        {
            name: 'Map1',
            size: 10,
            gameMode: 'Capture the flag',
            preImage: null,
            changeDate: new Date(),
        },
        {
            name: 'Map1',
            size: 10,
            gameMode: 'Capture the flag',
            preImage: null,
            changeDate: new Date(),
        },
    ];
    maps: Signal<Map[]> = signal(this.initialMaps);
}
