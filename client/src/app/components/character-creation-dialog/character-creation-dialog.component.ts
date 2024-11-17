import { CommonModule } from '@angular/common';
import { Component, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltip } from '@angular/material/tooltip';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { MOCK_EMPTY_PLAYER_STAT } from '@app/mocks/mock-character';
import { ErrorService } from '@app/services/error/error.service';
import { JoinPageService } from '@app/services/join-page/join-page.service';
import { Character } from '@common/character';
import { N_FLEE_ATTEMPT } from '@common/const';
import { Skin } from '@common/skin';
import { CharacterCreationError } from 'src/const/const-validation';
import { v4 as uuidv4 } from 'uuid';
@Component({
    selector: 'app-game-dialog',
    standalone: true,
    templateUrl: './character-creation-dialog.component.html',
    styleUrls: ['./character-creation-dialog.component.scss'],
    imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, EightBitButtonComponent, MatTooltip],
})
export class CharacterCreationDialogComponent {
    characterName: string = '';
    selectedSkin: Skin | null = null;
    bonus: string = '';
    d6Attribute: string = 'damage';
    d4Attribute: string = 'defense';
    attributes = {
        health: 4,
        speed: 4,
        defense: 4,
        damage: 4,
    };
    character: Character;
    skins: WritableSignal<Skin[]>;

    constructor(
        public dialogRef: MatDialogRef<CharacterCreationDialogComponent>,
        private errorService: ErrorService,
        private joinPageService: JoinPageService,
    ) {
        this.skins = joinPageService.skins;
    }

    selectSkin(newSkin: Skin): void {
        const lastSkin: Skin | null = this.selectedSkin;
        this.selectedSkin = newSkin;
        this.joinPageService.updateSkins(newSkin, lastSkin);
    }

    selectBonus(bonus: string): void {
        if (this.bonus === bonus) {
            return;
        }

        this.bonus = bonus;

        if (this.bonus === 'health') {
            this.attributes.health = 6;
            this.attributes.speed = 4;
        } else {
            this.attributes.speed = 6;
            this.attributes.health = 4;
        }
    }

    changeAttributeDice(attribute: string): void {
        if (attribute === this.d6Attribute) {
            this.d6Attribute = this.d4Attribute;
            this.d4Attribute = attribute;
        } else {
            this.d4Attribute = this.d6Attribute;
            this.d6Attribute = attribute;
        }
    }

    onCancel(): void {
        this.dialogRef.close({ skin: this.selectedSkin });
    }

    onConfirm(): void {
        let errorList = '';

        if (!this.characterName.trim() || /\s/.test(this.characterName)) {
            errorList += CharacterCreationError.Name;
        }

        if (!this.selectedSkin) {
            errorList += CharacterCreationError.Skin;
        }

        if (!this.bonus) {
            errorList += CharacterCreationError.Bonus;
        }

        if (errorList) {
            this.errorService.showError(CharacterCreationError.Error + errorList);
            return;
        }

        this.character = {
            name: this.characterName,
            id: uuidv4(),
            skin: this.selectedSkin as Skin,
            maxHealth: this.attributes.health,
            health: this.attributes.health,
            speed: this.attributes.speed,
            defense: this.attributes.defense,
            damage: this.attributes.damage,
            d6Attribute: this.d6Attribute,
            d4Attribute: this.d4Attribute,
            isAdmin: false,
            fleeAttemptRemaining: N_FLEE_ATTEMPT,
            movementLeft: this.attributes.speed,
            actionsLeft: 1,
            inventory: [],
            playerStat: { ...MOCK_EMPTY_PLAYER_STAT },
        };

        this.dialogRef.close({ character: this.character });
    }
}
