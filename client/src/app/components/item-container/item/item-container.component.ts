import { Component, Input } from '@angular/core';
import { ItemContainerData } from '@app/classes/item-container-data';
import { ItemComponent } from '@app/components/item/item.component';

@Component({
    selector: 'app-item-container',
    templateUrl: './item-container.component.html',
    standalone: true,
    styleUrls: ['./item-container.component.scss'],
    imports: [ItemComponent],
})
export class ItemContainerComponent {
    @Input() itemContainerData: ItemContainerData;
    getLabelItem(numberPlaced: number): string {
        if (numberPlaced === 0) {
            return '';
        } else {
            return numberPlaced.toString();
        }
    }
}
