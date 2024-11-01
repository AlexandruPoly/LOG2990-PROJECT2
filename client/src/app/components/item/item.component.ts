import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { Item } from '@app/interfaces/item';
import { EditionPageItemGroupService } from '@app/services/edition-page-item-group/edition-page-item-group.service';
import { ItemType } from 'src/const/const-items';

@Component({
    selector: 'app-item',
    templateUrl: './item.component.html',
    styleUrl: './item.component.scss',
    standalone: true,
    imports: [CommonModule, MatTooltip],
})
export class ItemComponent {
    @Input() item: Item;
    @Input() itemDimension: string;
    @Input() label: string;
    constructor(private editionPageItemGroup: EditionPageItemGroupService) {}

    onDragStart(): void {
        if (this.item.isActive) this.editionPageItemGroup.dragItemFromItem(this.item.itemType);
    }

    onMouseUp() {
        if (this.editionPageItemGroup.itemContainerData.draggedItem === this.item.itemType) {
            this.editionPageItemGroup.itemContainerData.coord = { x: -1, y: -1 };
        }
    }

    getMsg(itemType: string): string {
        switch (itemType) {
            case ItemType.LightSaber:
                return 'Cet objet donne +2 attaque et +2 rapidité';
            case ItemType.Helmet:
                return 'Cet objet donne +2 vie et +2 défense';
            case ItemType.Portal:
                return "Cet objet permet d'échanger les positions de deux joueurs";
            case ItemType.RayGun:
                return 'Cet objet permet de commencer un combat à distance';
            case ItemType.JetPack:
                return "Cet objet permet d'ignorer les murs et les portes pendant un tour";
            case ItemType.Shoes:
                return "Cet objet permet d'ignorer les effets de la glace et de l'eau pendant un tour";
            case ItemType.RandomItem:
                return "Un objet aléatoire sera choisi à la place de celui-ci au début d'une partie";
            case ItemType.SpawnPoint:
                return "Ceci détermine l'emplacement de départ des joueurs";
        }
        return '';
    }
}
