import { Component } from '@angular/core';
import { ItemComponent } from '@app/components/item/item.component';
import { ItemToPlaceDataService } from '@app/services/item-to-place-data/item-to-place-data.service';

@Component({
    selector: 'app-edition-page-item-group',
    templateUrl: './edition-page-item-group.component.html',
    standalone: true,
    styleUrls: ['./edition-page-item-group.component.scss'],
    imports: [ItemComponent],
})
export class EditionPageItemGroupComponent {
    constructor(private itemToPlaceDataService: ItemToPlaceDataService) {}
    getLabelItem(numberPlaced: number): string {
        if (numberPlaced === 0) {
            return '';
        } else {
            return numberPlaced.toString();
        }
    }
    getItemToPlaceDataService(): ItemToPlaceDataService {
        return this.itemToPlaceDataService;
    }
}
