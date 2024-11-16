import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { Item } from '@app/interfaces/item';
import { EditionPageItemGroupService } from '@app/services/edition-page-item-group/edition-page-item-group.service';
import { ItemDescription, ItemType } from '@common/const-items';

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
        if (this.item.isActive) {
            this.editionPageItemGroup.dragItemFromItem(this.item.itemType);
        }
    }

    getMsg(itemType: string): string {
        switch (itemType) {
            case ItemType.LightSaber:
                return ItemDescription.LightSaber;
            case ItemType.Helmet:
                return ItemDescription.Helmet;
            case ItemType.HoverBoard:
                return ItemDescription.HoverBoard;
            case ItemType.RayGun:
                return ItemDescription.RayGun;
            case ItemType.JetPack:
                return ItemDescription.JetPack;
            case ItemType.IceSkates:
                return ItemDescription.IceSkates;
            case ItemType.RandomItem:
                return ItemDescription.RandomItem;
            case ItemType.SpawnPoint:
                return ItemDescription.SpawnPoint;
        }
        return '';
    }
}
