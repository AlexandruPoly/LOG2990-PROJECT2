import { HttpClient } from '@angular/common/http';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { ErrorService } from '@app/services/error/error.service';
import { BehaviorSubject } from 'rxjs';

const HTTP_STATUS_NOT_FOUND = 404;
const HTTP_STATUS_CONFLICT = 409;
@Injectable({
    providedIn: 'root',
})
export class MapCommunicationService {
    gamesSummary: WritableSignal<GameMapSummary[]> = signal<GameMapSummary[]>([]);
    fullGame: GameMap | null;
    selectedGame: WritableSignal<GameMapSummary | null>;
    confirmDeleteMapID: WritableSignal<string | null> = signal(null);
    confirmationSource = new BehaviorSubject<string | null>(null);
    confirmation$ = this.confirmationSource.asObservable();

    constructor(
        private http: HttpClient,
        private errorService: ErrorService,
    ) {
        this.selectedGame = signal<GameMapSummary | null>(null);
    }

    confirmAction() {
        this.confirmationSource.next(this.confirmDeleteMapID()); // Emit confirmation
    }

    resetConfirmation() {
        this.confirmationSource.next(null); // Reset confirmation state
    }

    setSelectedMap(mapItem: GameMapSummary) {
        this.selectedGame.set(mapItem);
    }

    fetchGameSummaries(): void {
        this.http.get<GameMapSummary[]>('http://localhost:3000/api/games/summary').subscribe({
            next: (data) => {
                this.gamesSummary.set(data);
            },
            error: (error) => {
                this.errorService.showError('Erreur de téléchargements: ' + error.message);
            },
        });
    }

    async fetchFullGame(gameId: string): Promise<GameMap | null> {
        if (gameId) {
            return new Promise((resolve) => {
                this.http.get<GameMap>(`http://localhost:3000/api/games/${gameId}`).subscribe({
                    next: (game) => {
                        this.fullGame = game;
                        resolve(game);
                    },
                    error: (error) => {
                        if (error.status === HTTP_STATUS_NOT_FOUND) {
                            this.errorService.showError('Le jeu a déjà été supprimé.');
                        } else {
                            this.errorService.showError('Une erreur est survenue lors du chargement du jeu.');
                        }
                        this.fetchGameSummaries();
                        this.fullGame = null;
                        resolve(null);
                    },
                });
            });
        }
        return null;
    }

    toggleVisibility(gameMap: GameMapSummary): void {
        gameMap.isVisible = !gameMap.isVisible;
        this.http.patch(`http://localhost:3000/api/games/${gameMap._id}/visibility`, { isVisible: gameMap.isVisible }).subscribe();
    }

    async delete(gameToDelete: GameMapSummary): Promise<void> {
        const gameId = gameToDelete._id;

        return new Promise((resolve) => {
            this.http.delete(`http://localhost:3000/api/games/${gameId}`).subscribe({
                next: () => {
                    this.fetchGameSummaries();
                    resolve();
                },
                error: (error) => {
                    if (error?.status === HTTP_STATUS_NOT_FOUND) {
                        // this.errorMessage = 'Le jeu a déjà été supprimé. full game';
                        this.errorService.showError('Le jeu a déjà été supprimé.');
                    } else {
                        // this.errorMessage = 'Une erreur est survenue lors de la suppression du jeu.';
                        this.errorService.showError('Une erreur est survenue lors de la suppression du jeu.');
                    }
                    this.fetchGameSummaries();
                    resolve();
                },
            });
        });
    }

    async updateGame(gameMap: GameMap): Promise<void> {
        return new Promise((resolve) => {
            this.http.put(`http://localhost:3000/api/games/${gameMap._id}`, gameMap).subscribe({
                next: () => {
                    resolve();
                },
                error: (error) => {
                    if (error.status === HTTP_STATUS_NOT_FOUND) {
                        this.createGame(gameMap);
                        resolve();
                    } else {
                        this.errorService.showError('Une erreur est survenue lors de la sauvegarde du jeu');
                        // this.errorMessage = 'Une erreur est survenue lors de la sauvegarde du jeu';
                        resolve();
                    }
                },
            });
        });
    }

    async createGame(gameMap: GameMap): Promise<void> {
        // this.errorMessage = null;
        return new Promise((resolve) => {
            this.http.post('http://localhost:3000/api/games', gameMap).subscribe({
                next: () => {
                    resolve();
                },
                error: (error) => {
                    if (error.status === HTTP_STATUS_CONFLICT) {
                        // this.errorMessage = 'Un jeu avec ce nom existe déjà, changez le nom.';
                        this.errorService.showError('Un jeu avec ce nom existe déjà, changez le nom.');
                        resolve();
                    } else {
                        // this.errorMessage = 'Une erreur est survenue lors de la création du jeu.';
                        this.errorService.showError('Une erreur est survenue lors de la création du jeu.');
                    }
                    resolve();
                },
            });
        });
    }
}
