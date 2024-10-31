import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { PlayerListLoadingComponent } from '@app/components/player-list-loading/player-list-loading.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';

@Component({
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent, ErrorBoxComponent, ChatAndLogsComponent, PlayerListLoadingComponent],
})
export class LoadingPageComponent implements OnInit {
    constructor(
        public loadingPageService: LoadingPageService,
        private router: Router,
    ) {
        window.addEventListener('beforeunload', () => {
            this.loadingPageService.disconnect();
        });
        this.router.events.subscribe((event) => {
            if (event instanceof NavigationStart) {
                const targetUrl = event.url;

                if (!targetUrl.includes('/game')) {
                    this.loadingPageService.disconnect();
                }
            }
        });
    }

    ngOnInit(): void {
        this.loadingPageService.connect();
    }
}
