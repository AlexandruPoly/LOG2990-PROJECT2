import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Signal } from '@angular/core';
import { TileInfosService } from '@app/services/tile-infos-service/tile-infos.service';
import { Character } from '@common/character';
import { TileType } from '@common/const-tile';
import { Tile } from '@common/tile';
import { TileEffect } from 'src/const/const-time-effect';

@Component({
    selector: 'app-tile-infos-viewer',
    templateUrl: './tile-infos-viewer.component.html',
    styleUrls: ['./tile-infos-viewer.component.scss'],
    imports: [CommonModule],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TileInfosViewerComponent {
    currentTile: Signal<Tile | null>;
    currentCharacter: Signal<Character | null>;

    private tileEffects: { [key in TileType]: string } = {
        [TileType.Ground]: TileEffect.GroundEffect,
        [TileType.Water]: TileEffect.WaterEffect,
        [TileType.Ice]: TileEffect.IceEffect,
        [TileType.Wall]: TileEffect.WallEffect,
        [TileType.ClosedDoor]: TileEffect.DoorEffect,
        [TileType.OpenedDoor]: TileEffect.DoorEffect,
    };

    constructor(private tileInfosService: TileInfosService) {
        this.currentTile = this.tileInfosService.tile;
        this.currentCharacter = this.tileInfosService.character;
    }

    getEffect(tileType: TileType | null): string {
        return tileType !== null ? this.tileEffects[tileType] : TileEffect.DefaultEffect;
    }

    getTile(): Tile | null {
        return this.tileInfosService.tile() || ({ tileUrl: 'assets/ITEM_FRAME.png' } as Tile);
    }

    getCharacter(): Character | null {
        return this.tileInfosService.character();
    }
}
