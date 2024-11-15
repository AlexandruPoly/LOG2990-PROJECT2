import { CHANCE_OF_SKIPPING_TURN, MAX_CHANCE_OF_SKIPPING_TURN, MAX_TIME_BEFORE_ACTION, MIN_TIME_BEFORE_ACTION } from '@app/const/virtual-player-chances';
import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Tile } from '@common/tile';
import { Injectable } from '@nestjs/common';

@Injectable()
export class VirtualPlayerService {

    private _accessCode: string;
    private _characters: Character[];
    private _character: Character;
    private _gameMap: Tile[][];
    private _possibleMoves: ReachableTileInfo[];
    private _possibleActions: Coordinate[];
    private _isAgressive: boolean;

    set accessCode(value: string) {
        this._accessCode = value;
    }

    set characters(value: Character[]) {
        this._characters = value;
    }

    set character(value: Character) {
        this._character = value;
    }

    set gameMap(value: Tile[][]) {
        this._gameMap = value;
    }

    set possibleMoves(value: ReachableTileInfo[]) {
        this._possibleMoves = value;
    }

    set possibleActions(value: Coordinate[]) {
        this._possibleActions = value;
    }

    set isAgressive(value: boolean) {
        this._isAgressive = value;
    }

    get accessCode(): string {
        return this._accessCode;
    }

    get possibleMoves(): ReachableTileInfo[] {
        return this._possibleMoves;
    }

    get possibleActions(): Coordinate[] {
        return this._possibleActions;
    }

    get character(): Character {
        return this._character;
    }

    randomTimeBeforeAction(): number{
        return this.getRandomNumber(MIN_TIME_BEFORE_ACTION, MAX_TIME_BEFORE_ACTION);
    }

    skipTurn(): boolean {
        return this.getRandomNumber(0, MAX_CHANCE_OF_SKIPPING_TURN) < CHANCE_OF_SKIPPING_TURN;
    }

    movementVirtualPlayer(): Coordinate{
        let destination: Coordinate = { x: -1, y: -1 };
        if (this._isAgressive) {
            destination = this.mouvementAgressive();
        } else {
            destination = this.mouvementDefensive();
        }

        if (destination.x === -1 && destination.y === -1) {
            const index = this.getRandomNumber(0, this._possibleMoves.length - 1);
            destination = this._possibleMoves[index].coordinate;
        }

        return destination;
    }

    mouvementAgressive(): Coordinate {
        const possibleAttacks = this.getCharacterAdjacentList();
        this._possibleMoves.forEach((reachableTileInfo) => {
            if (possibleAttacks.find((attack) => attack.x === reachableTileInfo.coordinate.x && attack.y === reachableTileInfo.coordinate.y)) {
                return reachableTileInfo.coordinate;
            }
        });
        return { x: -1, y: -1 };
    }

    mouvementDefensive(): Coordinate {
        const possibleItems = this.getItemsLocation();
        possibleItems.forEach((item) => {
            this._possibleMoves.forEach((reachableTileInfo) => {
                if (item.x === reachableTileInfo.coordinate.x && item.y === reachableTileInfo.coordinate.y) {
                    return reachableTileInfo.coordinate;
                }
            });
        });
        return { x: -1, y: -1 };
    }

    actionVirtualPlayer() {
        let actionOn: Coordinate = { x: -1, y: -1 };
        if (this._possibleActions.length > 0) {
            if (this._isAgressive) {
                actionOn = this.actionAgressive();
            }
            if (actionOn.x === -1 && actionOn.y === -1) {
                if (this.getRandomNumber(0, MAX_CHANCE_OF_SKIPPING_TURN) < CHANCE_OF_SKIPPING_TURN) {
                    return { x: -1, y: -1 };
                }
                const index = this.getRandomNumber(0, this._possibleActions.length - 1);
                actionOn = this._possibleActions[index];
            }
        }
        return actionOn;
    }

    actionAgressive(): Coordinate {
        this._possibleActions.forEach((action) => {
            this._characters.forEach((character) => {
                if (action.x === character.position.x && action.y === character.position.y) {
                    return action;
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

        this._characters.forEach((character) => {
            directions.forEach((direction) => {
                let adjacent: Coordinate = { x: character.position.x + direction.x, y: character.position.y + direction.y };
                adjacentList.push(adjacent);
            });
        });
        return adjacentList;
    }

    getItemsLocation(): Coordinate[] {
        let itemsLocation: Coordinate[] = [];
        this._gameMap.forEach((row, x) => {
            row.forEach((tile, y) => {
                if (tile.itemType) {
                    itemsLocation.push({ x, y });
                }
            });
        });
        return itemsLocation;
    }
}
