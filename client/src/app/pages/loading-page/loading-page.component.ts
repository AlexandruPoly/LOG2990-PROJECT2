import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';

@Component({
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent, ChatAndLogsComponent],
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent, ErrorBoxComponent, ChatAndLogsComponent],
})
export class LoadingPageComponent implements OnInit, OnDestroy {
    constructor(public loadingPageService: LoadingPageService) {}

    ngOnInit(): void {
        this.loadingPageService.connect();
    }
    ngOnDestroy(): void {
        this.loadingPageService.disconnect();
    }
}
