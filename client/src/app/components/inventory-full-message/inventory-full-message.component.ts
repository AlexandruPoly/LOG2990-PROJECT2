import { Component, Input } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { InGameService } from '@app/services/in-game/in-game.service';
import { Character } from '@common/character';

@Component({
    selector: 'app-inventory-full-message',
    templateUrl: './inventory-full-message.component.html',
    styleUrl: './inventory-full-message.component.scss',
    standalone: true,
    imports: [EightBitButtonComponent],
})
export class InventoryFullMessageComponent {
    @Input() character: Character;
    selectedItem: string;

    constructor(private inGameService: InGameService) {}

    selectItem(index: number): void {
        this.selectedItem = this.character.inventory[index];
    }

    onConfirm(): void {
        this.inGameService.dropItem(this.selectedItem);
    }
}
