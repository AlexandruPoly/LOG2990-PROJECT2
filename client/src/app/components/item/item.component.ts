import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { Item } from '@app/interfaces/item';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { HELMET, JETPACK, LIGHTSABER, PORTAL, RANDOM_ITEM, RAY_GUN, SHOES, SPAWN_POINT } from 'src/const/const-items';

@Component({
    selector: 'app-item',
    template: ` <div
        [matTooltip]="getMsg(this.item.itemType)"
        class="item"
        [style.width]="itemDimension"
        draggable="true"
        (dragstart)="onDragStart()"
        (mouseup)="onMouseUp()"
        [style.backgroundImage]="'url(assets/ITEM_FRAME.png)'"
    >
        <img src="{{ item.itemType }}" alt="item" [ngClass]="{ 'active-class': item.isActive, 'inactive-class': !item.isActive }" />
        <label>{{ label }}</label>
    </div>`,
    styleUrls: ['./item.component.scss'],
    standalone: true,
    imports: [CommonModule, MatTooltip],
})
export class ItemComponent {
    @Input() item: Item;
    @Input() itemDimension: string;
    @Input() label: string;
    constructor(private itemContainerService: ItemContainerService) {}

    onDragStart(): void {
        if (this.item.isActive) this.itemContainerService.dragItemFromItem(this.item.itemType);
    }

    onMouseUp() {
        if (this.itemContainerService.itemContainerData.draggedItem === this.item.itemType) {
            this.itemContainerService.itemContainerData.coord = { x: -1, y: -1 };
        }
    }

    getMsg(itemType: string): string {
        switch (itemType) {
            case LIGHTSABER:
                return 'Cet objet donne +2 attaque et +2 rapidité';
            case HELMET:
                return 'Cet objet donne +2 vie et +2 défense';
            case PORTAL:
                return "Cet objet permet d'échanger les positions de deux joueurs";
            case RAY_GUN:
                return 'Cet objet permet de commencer un combat à distance';
            case JETPACK:
                return "Cet objet permet d'ignorer les murs et les portes pendant un tour";
            case SHOES:
                return "Cet objet permet d'ignorer les effets de la glace et de l'eau pendant un tour";
            case RANDOM_ITEM:
                return "Un objet aléatoire sera choisi à la place de celui-ci au début d'une partie";
            case SPAWN_POINT:
                return "Ceci détermine l'emplacement de départ des joueurs";
        }
        return '';
    }
}
