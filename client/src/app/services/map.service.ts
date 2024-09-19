import { HttpClient } from '@angular/common/http';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';

@Injectable({
    providedIn: 'root',
})
export class MapService {
    // TODO
    @Injectable({
        providedIn: 'root',
    })
    private initialMaps: GameMap[] = [
        {
            mapName: 'Map1',
            mapSize: 10,
            gameMode: 'Capture the flag',
            mapImage: null,
            lastModified: new Date().toISOString(),
        } as GameMap,
        {
            mapName: 'Map2',
            mapSize: 15,
            gameMode: 'Capture the flag',
            mapImage: null,
            lastModified: new Date().toISOString(),
        } as GameMap,
        {
            mapName: 'Map3',
            mapSize: 20,
            gameMode: 'Capture the flag',
            mapImage: null,
            lastModified: new Date().toISOString(),
        } as GameMap,
    ];
    maps: WritableSignal<GameMap[]> = signal(this.initialMaps);
    errorMessage: string | null = null;
    constructor(private http: HttpClient) {}

    fetchGames(): void {
        this.http.get<GameMap[]>('http://localhost:3000/api/games').subscribe({
            next: (data) => {
                this.maps.set(data);
                this.errorMessage = null;
            },
            error: (error) => {
                console.error('Error fetching games:', error);
                this.errorMessage = 'Failed to load maps'; // Set an error message
            },
        });
    }
}
