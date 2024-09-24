import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { Tile } from '@app/interfaces/tile';
import { Tools } from '@app/pages/edition-page/edition-page.component';
import * as htmlToImage from 'html-to-image';
import { TileType } from 'src/const/const-tile';
import { TileService } from './tile/tile.service';
@Injectable()
export class EditionPageService {
    constructor(private tileService: TileService) {}

    changeTileType(tile: Tile, tools: Tools) {
        switch (tools) {
            case Tools.Eau:
                this.tileService.changeTileType(tile, TileType.Water);
                break;
            case Tools.Glace:
                this.tileService.changeTileType(tile, TileType.Ice);
                break;
            case Tools.Mur:
                this.tileService.changeTileType(tile, TileType.Wall);
                break;
            case Tools.Porte:
                this.tileService.changeTileType(tile, TileType.ClosedDoor);
                break;
            case Tools.Supprimer:
                this.tileService.changeTileType(tile, TileType.Ground);
                break;
        }
    }
    async mapToImage(node: HTMLElement, gameMap: GameMap) {
        await htmlToImage
            .toPng(node, { fontEmbedCSS: 'false' })
            .then((dataUrl) => {
                gameMap.mapImage = dataUrl;
            })
            .catch((error) => {
                error("Erreur lors de la capture de l'image:", error);
            });
    }
}
