import { Component, Input } from '@angular/core';
import { ItemContainerData } from '@app/classes/item-container-data';
import { ItemComponent } from '@app/components/item/item.component';

@Component({
    selector: 'app-edition-page-item-group',
    templateUrl: './edition-page-item-group.component.html',
    standalone: true,
    styleUrls: ['./edition-page-item-group.component.scss'],
    imports: [ItemComponent],
})
export class EditionPageItemGroupComponent {
    @Input() itemContainerData: ItemContainerData;
    getLabelItem(numberPlaced: number): string {
        if (numberPlaced === 0) {
            return '';
        } else {
            return numberPlaced.toString();
        }
    }
}
