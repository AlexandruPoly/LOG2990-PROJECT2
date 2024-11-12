import { Character } from "@common/character";
import { Injectable } from "@nestjs/common";
import { LobbyManagementService } from "@app/services/lobby/lobby-management.service";
import { ReachableTileInfo } from "@common/reachable-tile-info";
import { Tile } from "@common/tile";

@Injectable()
export class VirtualPlayerService {
    private virtualPlayers: Character[] = [];
    private isAgressive: boolean = false;
    private possibleMoves: ReachableTileInfo[] = [];
    private gameMap: Tile[][] = [];

    constructor(
        // private readonly lobbyManagementSerivce: LobbyManagementService
    ) {}

    addVirtualPlayer(player: Character) {
        this.virtualPlayers.push(player);
    }
    
    

}