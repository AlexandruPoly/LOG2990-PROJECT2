import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { filter } from 'rxjs/operators';
import { CreationPageService } from '@app/services/creation-page/creation-page.service';

@Component({
    selector: 'app-map-item',
    standalone: true,
    templateUrl: './map-item.component.html',
    styleUrls: ['./map-item.component.scss'],
    imports: [RouterLink, EightBitButtonComponent, MatTooltip, CommonModule],
})
export class MapItemComponent implements OnInit {
    @Input() mapitem: GameMapSummary;
    @Input() index: number = 0;
    @Input() isSelected = false;
    @Output() itemclicked = new EventEmitter<GameMapSummary>();

    isAdminRoute: boolean = false;
    constructor(
        private router: Router,
        private mapCommunicationService: MapCommunicationService,
        private creationPageService: CreationPageService,
    ) {}
    ngOnInit(): void {
        this.isAdminRoute = this.router.url === '/admin';

        this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
            if (event instanceof NavigationEnd) {
                this.isAdminRoute = event.url === '/admin';
            }
        });
    }

    clickItem() {
        this.creationPageService.onMapSelected(this.mapitem);
    }

    editGame(map: GameMapSummary) {
        this.router.navigate(['/edition'], { state: { map } });
    }
    confirmDeleteGame(map: GameMapSummary) {
        this.mapCommunicationService.delete(map);
    }
    toggleVisibility(map: GameMapSummary) {
        this.mapCommunicationService.toggleVisibility(map);
    }
}
