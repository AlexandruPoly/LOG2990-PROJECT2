import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { PlayerListLoadingComponent } from '@app/components/player-list-loading/player-list-loading.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';
import { ReturnService } from '@app/services/return/return.service';
import { Subscription } from 'rxjs';
import { ConstRoutes } from 'src/const/const-router';

@Component({
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [
        CommonModule,
        StarsBackgroundComponent,
        EightBitButtonComponent,
        ErrorBoxComponent,
        ChatAndLogsComponent,
        PlayerListLoadingComponent,
        ReturnButtonComponent,
    ],
})
export class LoadingPageComponent implements OnInit, OnDestroy {
    showConfirmDelete: boolean = false;
    private routerSubscription: Subscription;
    constructor(
        public _loadingPageService: LoadingPageService,
        private router: Router,
        private returnService: ReturnService,
    ) {}

    get userName(): string {
        return this._loadingPageService.character.name;
    }

    get loadingPageService(): LoadingPageService {
        return this._loadingPageService;
    }

    ngOnInit(): void {
        this._loadingPageService.connect();
        this.routerSubscription = this.router.events.subscribe((event) => {
            if (event instanceof NavigationStart) {
                const targetUrl = event.url;

                if (!targetUrl.includes(ConstRoutes.Game)) {
                    this._loadingPageService.disconnect();
                }
            }
        });
    }
    ngOnDestroy(): void {
        if (this.routerSubscription) {
            this.routerSubscription.unsubscribe();
        }
    }

    goBackToCreate(): void {
        this._loadingPageService.disconnect();
        this.returnService.goBackToCreate();
    }
    isFull(): boolean {
        return this._loadingPageService.maxPlayers === this._loadingPageService.characterList.length;
    }
}
