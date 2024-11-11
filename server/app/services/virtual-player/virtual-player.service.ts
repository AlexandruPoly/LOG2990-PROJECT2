import { Character } from "@common/character";
import { Injectable } from "@nestjs/common";
import { LobbyManagementService } from "@app/services/lobby/lobby-management.service";

@Injectable()
export class VirtualPlayerService {
    private virtualPlayers: Character[] = [];

    constructor(private readonly lobbyManagementSerivce: LobbyManagementService) {}

    addVirtualPlayer(player: Character) {
        this.virtualPlayers.push(player);
    }
}