import { Character } from "@common/character";
import { Injectable } from "@nestjs/common";
import { LobbyManagementService } from "@app/services/lobby/lobby-management.service";
import { ReachableTileInfo } from "@common/reachable-tile-info";
import { Tile } from "@common/tile";
import { Coordinate } from "@common/coordinate";
import { MIN_TIME_BEFORE_ACTION, MAX_TIME_BEFORE_ACTION, CHANCE_OF_SKIPPING_TURN } from "@app/const/virtual-player-chances";

@Injectable()
export class VirtualPlayerService {
    private virtualPlayers: Character[] = [];
    private isAgressive: boolean = false;
    private possibleMoves: ReachableTileInfo[] = [];
    private possibleActions: Coordinate[] = [];
    private gameMap: Tile[][] = [];
    private characters: Character[] = [];

    constructor(
        // private readonly lobbyManagementSerivce: LobbyManagementService
    ) {}

    addVirtualPlayer(player: Character) {
        this.virtualPlayers.push(player);
    }
    
    movementVirtualPlayer() {
        let destination: Coordinate = { x: -1, y: -1 };
        if (this.isAgressive) {
            destination = this.mouvementAgressive();
        }else {
            destination = this.mouvementDefensive();
        }

        if (destination.x === -1 && destination.y === -1) {
            const index = this.getRandomNumber(0, this.possibleMoves.length - 1);
            destination = this.possibleMoves[index].coordinate;
        }

        const timeBeforeAction = this.getRandomNumber(MIN_TIME_BEFORE_ACTION, MAX_TIME_BEFORE_ACTION);
        //delay
        const skipTurn = this.getRandomNumber(0, CHANCE_OF_SKIPPING_TURN) === 0 ? true : false;
        //skip turn

        //effectuer le mouvement
    }

    mouvementAgressive(): Coordinate {
       const possibleAttacks = this.getCharacterAdjacentList();
       this.possibleMoves.forEach((reachableTileInfo) => {
           if (possibleAttacks.find((attack) => attack.x === reachableTileInfo.coordinate.x && attack.y === reachableTileInfo.coordinate.y)) {
               return reachableTileInfo.coordinate;
           }
       });
       return { x: -1, y: -1 };
    }

    mouvementDefensive(): Coordinate {
        const possibleItems = this.getItemsLocation();
        possibleItems.forEach((item) => {
            this.possibleMoves.forEach((reachableTileInfo) => {
                if (item.x === reachableTileInfo.coordinate.x && item.y === reachableTileInfo.coordinate.y) {
                    return reachableTileInfo.coordinate;
                }
            });
        });
        return { x: -1, y: -1 };
    }

    getRandomNumber(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    getCharacterAdjacentList(): Coordinate[] {
        let adjacentList: Coordinate[] = [];
        const directions = [ { x: 0, y: 1 }, { x: 0, y: -1 }, { x: 1, y: 0 }, { x: -1, y: 0 } ];

        this.characters.forEach((character) => {
            directions.forEach((direction) => {
                let adjacent: Coordinate = { x: character.position.x + direction.x, y: character.position.y + direction.y };
                    adjacentList.push(adjacent);
            });
        });
        return adjacentList;
    }

    getItemsLocation(): Coordinate[] {
        let itemsLocation: Coordinate[] = [];
        this.gameMap.forEach((row, x) => {
            row.forEach((tile, y) => {
                if (tile.itemType) {
                    itemsLocation.push({ x, y });
                }
            });
        });
        return itemsLocation;
    }

}