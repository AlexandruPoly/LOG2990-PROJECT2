
import { Tile } from '@app/interfaces/tile';
import { Tools } from '@app/pages/edition-page/edition-page.component';
import { TileType } from 'src/const/const-tile';
import { TileService } from './tile.service';
import * as htmlToImage from 'html-to-image';
import { GameMap } from '@app/interfaces/game-map';
import { Injectable } from '@angular/core';
@Injectable()
export class EditionPageService {

    TileService: TileService = new TileService();


    changeTileType(tile: Tile, tools: Tools) {
        switch (tools) {
            case Tools.Eau:
                tile.tileType = TileType.Water;
                // tile.tileUrl = TileService.getTileUrl(TileType.Water);
                break;
        }
    
    }
    mapToImage(node: HTMLElement, gameMap:GameMap) {
        // const gameMapElement = this.gameMapComponent.nativeElement;
        if (node) {
            htmlToImage.toPng(node, { fontEmbedCSS: "false"})
                .then((dataUrl) => {
                    gameMap.mapImage = dataUrl;
                })
                .catch((error) => {
                    console.error('Erreur lors de la capture de l\'image:', error);
                });
        }
    }
}
