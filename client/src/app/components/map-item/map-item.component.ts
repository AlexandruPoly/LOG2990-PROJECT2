import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMap } from '@app/interfaces/game-map';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { filter } from 'rxjs/operators';

@Component({
    selector: 'app-map-item',
    standalone: true,
    templateUrl: './map-item.component.html',
    styleUrls: ['./map-item.component.scss'],
    imports: [RouterLink, EightBitButtonComponent, MatTooltip, CommonModule],
})
export class MapItemComponent implements OnInit {
    @Input() mapitem: GameMap;
    @Input() index: number = 0;
    @Output() itemclicked = new EventEmitter<GameMap>();

    isAdminRoute: boolean = false;
    constructor(
        private router: Router,
        private mapCommunicationService: MapCommunicationService,
    ) {}
    ngOnInit(): void {
        // Initial check
        this.isAdminRoute = this.router.url === '/admin';

        // Listen for route changes
        this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
            if (event instanceof NavigationEnd) {
                this.isAdminRoute = event.url === '/admin';
            }
        });
    }

    clickItem() {
        this.itemclicked.emit(this.mapitem);
    }

    editGame(map: GameMap) {
        this.router.navigate(['/edition'], { state: { map } });
    }
    confirmDeleteGame(map: GameMap) {
        this.mapCommunicationService.delete(map);
    }
    toggleVisibility(map: GameMap) {
        this.mapCommunicationService.toggleVisibility(map);
    }
}
