import { CHANCE_OF_SKIPPING_TURN, MAX_TIME_BEFORE_ACTION, MIN_TIME_BEFORE_ACTION } from '@app/const/virtual-player-chances';
import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Tile } from '@common/tile';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Server } from 'socket.io';
import { GameData } from '@app/interfaces/game-data';

interface virtualPlayers {
    accessCode: string;
    gameData: GameData;
    possibleMoves: ReachableTileInfo[];
    possibleActions: Coordinate[];
}

@Injectable()
export class VirtualPlayerService {
    virtualPlayers: Map<string, virtualPlayers> = new Map();
    server: Server;

    //A enlevé
    private isAgressive: boolean = false;
    private characters: Character[] = [];
    private gameMap: Tile[][] = [];
    private possibleMoves: ReachableTileInfo[] = [];
    private possibleActions: Coordinate[] = [];
    // private virtualPlayers: Character[] = [];

    constructor(
        server: Server,
        private eventEmitter: EventEmitter2,
    ) {
        this.server = server;
    }

    addVirtualPlayer(characterId: string, accessCode: string, gameData: GameData) {
        this.virtualPlayers.set(characterId, {
            accessCode,
            gameData,
            possibleMoves: [],
            possibleActions: [],
        });
    }

    movementVirtualPlayer() {
        let destination: Coordinate = { x: -1, y: -1 };
        if (this.isAgressive) {
            destination = this.mouvementAgressive();
        } else {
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
        const directions = [
            { x: 0, y: 1 },
            { x: 0, y: -1 },
            { x: 1, y: 0 },
            { x: -1, y: 0 },
        ];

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
