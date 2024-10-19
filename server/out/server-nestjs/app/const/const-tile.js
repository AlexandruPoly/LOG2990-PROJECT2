"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TileType = exports.PORT_NUMBER = exports.WALL_MOVE_COST = exports.WATER_MOVE_COST = exports.GROUND_MOVE_COST = exports.ICE_MOVE_COST = void 0;
exports.ICE_MOVE_COST = 0;
exports.GROUND_MOVE_COST = 1;
exports.WATER_MOVE_COST = 2;
exports.WALL_MOVE_COST = -1;
exports.PORT_NUMBER = 3000;
var TileType;
(function (TileType) {
    TileType[TileType["Ground"] = 1] = "Ground";
    TileType[TileType["Water"] = 2] = "Water";
    TileType[TileType["Ice"] = 0] = "Ice";
    TileType[TileType["Wall"] = -1] = "Wall";
    TileType[TileType["ClosedDoor"] = -2] = "ClosedDoor";
    TileType[TileType["OpenedDoor"] = 3] = "OpenedDoor";
})(TileType || (exports.TileType = TileType = {}));
//# sourceMappingURL=const-tile.js.map