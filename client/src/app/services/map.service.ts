import { HttpClient } from '@angular/common/http';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';

@Injectable({
    providedIn: 'root',
})
export class MapService {
    // TODO

    maps: WritableSignal<GameMap[]> = signal<GameMap[]>([]);
    errorMessage: string | null = null;
    constructor(private http: HttpClient) {}

    fetchGames(): void {
        this.http.get<GameMap[]>('http://localhost:3000/api/games').subscribe({
            next: (data) => {
                this.maps.set(data);
                this.errorMessage = null;
            },
            error: (error) => {
                this.errorMessage = 'Failed to load maps' + error; // Set an error message
            },
        });
    }
}
