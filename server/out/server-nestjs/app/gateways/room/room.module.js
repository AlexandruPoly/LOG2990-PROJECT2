"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomModule = void 0;
const room_gateway_1 = require("./room.gateway");
const admin_service_1 = require("../../services/admin/admin.service");
const combat_service_1 = require("../../services/combat/combat.service");
const game_view_service_1 = require("../../services/game-view/game-view.service");
const player_service_1 = require("../../services/player/player.service");
const room_service_1 = require("../../services/room/room.service");
const common_1 = require("@nestjs/common");
let RoomModule = exports.RoomModule = class RoomModule {
};
exports.RoomModule = RoomModule = __decorate([
    (0, common_1.Module)({
        providers: [room_gateway_1.RoomGateway, room_service_1.RoomService, player_service_1.PlayerService, admin_service_1.AdminService, game_view_service_1.GameViewService, combat_service_1.CombatService],
    })
], RoomModule);
//# sourceMappingURL=room.module.js.map