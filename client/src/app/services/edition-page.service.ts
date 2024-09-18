
import { Tile } from '@app/interfaces/tile';
import { Tools } from '@app/pages/edition-page/edition-page.component';
import { TileType } from 'src/const/const-tile';
import { TileService } from './tile.service';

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
}
