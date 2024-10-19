"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const game_view_service_1 = require("../game-view/game-view.service");
const room_service_1 = require("../room/room.service");
const common_1 = require("@nestjs/common");
let AdminService = exports.AdminService = class AdminService {
    constructor(roomService, gameViewService) {
        this.roomService = roomService;
        this.gameViewService = gameViewService;
    }
    lockRoom(adminId, accessCode) {
        const room = this.roomService.getRoom(accessCode);
        if (room && room.organizerId === adminId) {
            room.isLocked = true;
            return { success: true };
        }
        return { success: false };
    }
    unlockRoom(adminId, accessCode) {
        const room = this.roomService.getRoom(accessCode);
        if (room && room.organizerId === adminId) {
            if (room.players.length < room.maxPlayers) {
                room.isLocked = false;
                return { success: true };
            }
            else {
                return { success: false, reason: 'Erreur lors du dévérouillement, la salle est pleine.' };
            }
        }
    }
    kickPlayer(adminId, accessCode, playerId) {
        const room = this.roomService.getRoom(accessCode);
        if (room && room.organizerId === adminId) {
            const playerToKick = room.players.find((p) => p.id === playerId);
            if (playerToKick) {
                this.roomService.removePlayerFromRoom(accessCode, playerId);
                return { success: true, playerSocketId: playerToKick.socketId };
            }
            else {
                return { success: false };
            }
        }
        return { success: false };
    }
    startGame(adminId, accessCode) {
        const room = this.roomService.getRoom(accessCode);
        if (room && room.organizerId === adminId) {
            if (room.isLocked && room.players.length > 1) {
                room.isStarted = true;
                this.gameViewService.setCharacters(room.players);
                return { success: true };
            }
            else if (!room.isLocked) {
                return { success: false, reason: 'Il faut vérouiller la salle pour commencer la partie.' };
            }
            else if (room.players.length <= 1) {
                return { success: false, reason: 'Il faut au moins un joueur de plus pour commencer la partie.' };
            }
        }
    }
};
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [room_service_1.RoomService,
        game_view_service_1.GameViewService])
], AdminService);
//# sourceMappingURL=admin.service.js.map