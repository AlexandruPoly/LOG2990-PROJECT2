import { HttpClient } from '@angular/common/http';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
const HTTP_STATUS_NOT_FOUND = 404;
@Injectable({
    providedIn: 'root',
})
export class MapCommunicationService {
    maps: WritableSignal<GameMap[]> = signal<GameMap[]>([]);
    errorMessage: string | null = null;
    constructor(private http: HttpClient) {}

    fetchGames(): void {
        this.http.get<GameMap[]>('http://localhost:3000/api/games').subscribe({
            next: (data) => {
                this.maps.set(data);
                // this.errorMessage = null;
            },
            error: (error) => {
                this.errorMessage = 'Failed to load maps' + error;
            },
        });
    }

    toggleVisibility(gameMap: GameMap): void {
        gameMap.isVisible = !gameMap.isVisible;
        this.http.put(`http://localhost:3000/api/games/${gameMap._id}`, gameMap).subscribe();
    }

    async delete(gameToDelete: GameMap): Promise<string | null> {
        if (gameToDelete) {
            const gameId = gameToDelete._id;

            // Wrap the HTTP call in a promise
            return new Promise((resolve) => {
                this.http.delete(`http://localhost:3000/api/games/${gameId}`).subscribe({
                    next: () => {
                        const updatedGames = this.maps().filter((g) => g._id !== gameId);
                        this.maps.set(updatedGames);
                        resolve(null); // Resolve with null (indicating success)
                    },
                    error: (error) => {
                        if (error?.status === HTTP_STATUS_NOT_FOUND) {
                            this.errorMessage = 'Le jeu a déjà été supprimé.';
                        } else {
                            this.errorMessage = 'Une erreur est survenue lors de la suppression du jeu.';
                        }
                        this.fetchGames();
                        resolve(this.errorMessage); // Resolve with the error message
                    },
                });
            });
        }

        return Promise.resolve(null);
    }
}
