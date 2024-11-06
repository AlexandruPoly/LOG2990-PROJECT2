import { NgClass } from '@angular/common';
import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { AppMaterialModule } from '@app/modules/material.module';
import { MATERIAL_DEFAULT_PREBUILT_THEME, MATERIAL_PREBUILT_THEMES } from 'src/const/const-colors-buttons';

@Component({
    selector: 'app-material-page',
    standalone: true,
    templateUrl: './material-page.component.html',
    styleUrls: ['./material-page.component.scss'],
    imports: [AppMaterialModule, FormsModule, NgClass],
})
export class MaterialPageComponent {
    @ViewChild('merciDialogContent')
    private readonly merciDialogContentRef: TemplateRef<HTMLElement>;

    readonly themes = MATERIAL_PREBUILT_THEMES;

    favoriteTheme: string = MATERIAL_DEFAULT_PREBUILT_THEME.value;

    constructor(private readonly matDialog: MatDialog) {}

    onLikeTheme(): void {
        this.matDialog.open(this.merciDialogContentRef);
    }
}
