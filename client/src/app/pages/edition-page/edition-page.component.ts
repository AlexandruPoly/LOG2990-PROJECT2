import { Component } from '@angular/core';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { PlayAreaComponent } from '@app/components/play-area/play-area.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';

import { CommonModule } from '@angular/common';
import { Tools } from '@app/shared/tool.enum';

@Component({
    selector: 'app-edition-page',
    standalone: true,
    templateUrl: './edition-page.component.html',
    styleUrls: ['./edition-page.component.scss'],
    imports: [SidebarComponent, PlayAreaComponent, ConfirmBoxComponent, CommonModule],
})
export class EditionPageComponent {
    showConfirmBox: boolean = false;
    selectedTool: Tools = Tools.Supprimer;
    Tools: typeof Tools = Tools;

    toolsChanged(tool: Tools): void {
        this.selectedTool = tool;
    }

    onClickSave(): void {
        this.showConfirmBox = true;
    }

    onClickRestart(): void {
        // TODO
        console.log('Cancel');
    }

    onConfirmSave(): void {
        // TODO
        console.log('Save confirmed');
        this.showConfirmBox = false;
    }

    onCancelSave(): void {
        this.showConfirmBox = false;
    }
}
