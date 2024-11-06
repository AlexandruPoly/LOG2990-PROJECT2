import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { ConstRoutes } from 'src/const/const-router';

@Component({
    selector: 'app-map-item',
    standalone: true,
    templateUrl: './map-item.component.html',
    styleUrls: ['./map-item.component.scss'],
    imports: [RouterLink, EightBitButtonComponent, ConfirmBoxComponent, MatTooltip, CommonModule],
})
export class MapItemComponent implements OnInit, OnDestroy {
    @Input() mapItem: GameMapSummary;
    @Input() index: number = 0;

    isAdminRoute: boolean = false;
    showConfirmDelete: boolean = false;

    private confirmationSubscription: Subscription;

    constructor(
        private router: Router,
        private mapCommunicationService: MapCommunicationService,
    ) {}

    ngOnInit(): void {
        this.isAdminRoute = this.router.url === ConstRoutes.Admin;
        this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
            if (event instanceof NavigationEnd) {
                this.isAdminRoute = event.url === ConstRoutes.Admin;
            }
        });

        this.confirmationSubscription = this.mapCommunicationService.confirmation$.subscribe((mapId) => {
            if (mapId === this.mapItem._id) {
                this.onConfirmDelete(this.mapItem);
                this.mapCommunicationService.resetConfirmation();
            }
        });
    }

    ngOnDestroy() {
        if (this.confirmationSubscription) {
            this.confirmationSubscription.unsubscribe();
        }
    }

    clickItem() {
        if (!this.isAdminRoute) {
            this.mapCommunicationService.setSelectedMap(this.mapItem);
        }
    }

    isSelectedMap() {
        return this.mapCommunicationService.selectedGame() === this.mapItem;
    }

    async editGame(map: GameMapSummary) {
        if (map._id) {
            const fullGame = await this.mapCommunicationService.fetchFullGame(map._id);

            if (fullGame) {
                this.router.navigate([ConstRoutes.Edition], { state: { gameMap: fullGame } });
            }
        }
    }

    confirmGameToDelete() {
        this.showConfirmDelete = true;
        if (this.mapItem._id) this.mapCommunicationService.confirmDeleteMapID.set(this.mapItem._id);
    }

    onConfirmDelete(map: GameMapSummary) {
        this.mapCommunicationService.delete(map);
    }

    onCancelDelete() {
        this.showConfirmDelete = false;
    }

    toggleVisibility(map: GameMapSummary) {
        this.mapCommunicationService.toggleVisibility(map);
    }
}
