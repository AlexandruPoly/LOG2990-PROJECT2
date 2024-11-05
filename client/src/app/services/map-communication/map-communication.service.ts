import { HttpClient } from '@angular/common/http';
import { Injectable, signal, WritableSignal } from '@angular/core';
import { environment } from '@app/../environments/environment';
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
    confirmDeleteMapID: WritableSignal<string | undefined> = signal(undefined);
    confirmationSource = new BehaviorSubject<string | undefined>(undefined);
    confirmation$ = this.confirmationSource.asObservable();

    constructor(
        private http: HttpClient,
        private errorService: ErrorService,
    ) {
        this.selectedGame = signal<GameMapSummary | null>(null);
    }

    confirmAction() {
        this.confirmationSource.next(this.confirmDeleteMapID());
    }

    resetConfirmation() {
        this.confirmationSource.next(undefined);
    }

    setSelectedMap(mapItem: GameMapSummary) {
        this.selectedGame.set(mapItem);
    }

    fetchGameSummaries(): void {
        this.http.get<GameMapSummary[]>(`${environment.serverUrl}/api/games/summary`).subscribe({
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
                this.http.get<GameMap>(`${environment.serverUrl}/api/games/${gameId}`).subscribe({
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
        this.http.patch(`${environment.serverUrl}/api/games/${gameMap._id}/visibility`, { isVisible: gameMap.isVisible }).subscribe();
    }

    async delete(gameToDelete: GameMapSummary): Promise<void> {
        const gameId = gameToDelete._id;

        return new Promise((resolve) => {
            this.http.delete(`${environment.serverUrl}/api/games/${gameId}`).subscribe({
                next: () => {
                    this.fetchGameSummaries();
                    resolve();
                },
                error: (error) => {
                    if (error?.status === HTTP_STATUS_NOT_FOUND) {
                        this.errorService.showError('Le jeu a déjà été supprimé.');
                    } else {
                        this.errorService.showError('Une erreur est survenue lors de la suppression du jeu.');
                    }
                    this.fetchGameSummaries();
                    resolve();
                },
            });
        });
    }

    async updateGame(gameMap: GameMap): Promise<{ success: boolean; isNameValid: boolean }> {
        return new Promise((resolve) => {
            this.http.put(`${environment.serverUrl}/api/games/${gameMap._id}`, gameMap).subscribe({
                next: () => {
                    resolve({ success: true, isNameValid: true });
                },
                error: (error) => {
                    if (error.status === HTTP_STATUS_NOT_FOUND) {
                        this.createGame(gameMap);
                        resolve({ success: true, isNameValid: true });
                    } else if (error.status === HTTP_STATUS_CONFLICT) {
                        this.errorService.showError('Un jeu avec ce nom existe déjà, changez le nom.');
                        resolve({ success: false, isNameValid: true });
                    } else {
                        this.errorService.showError('Une erreur est survenue lors de la sauvegarde du jeu');
                        resolve({ success: false, isNameValid: true });
                    }
                },
            });
        });
    }

    async createGame(gameMap: GameMap): Promise<boolean> {
        return new Promise((resolve) => {
            this.http.post(`${environment.serverUrl}/api/games`, gameMap).subscribe({
                next: () => {
                    resolve(true);
                },
                error: (error) => {
                    if (error.status === HTTP_STATUS_CONFLICT) {
                        this.errorService.showError('Un jeu avec ce nom existe déjà, changez le nom.');
                        resolve(false);
                    } else {
                        this.errorService.showError('Une erreur est survenue lors de la création du jeu.');
                        resolve(false);
                    }
                },
            });
        });
    }
}
