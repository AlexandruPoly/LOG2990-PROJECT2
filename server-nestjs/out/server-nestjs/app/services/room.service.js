"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var RoomService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomService = void 0;
const common_1 = require("@nestjs/common");
let RoomService = RoomService_1 = class RoomService {
    constructor() {
        this.rooms = new Map();
        this.socketIdToPlayerData = new Map();
    }
    createRoomWithAdmin(organizerId, maxPlayers, player) {
        const room = this.createRoom(organizerId, maxPlayers);
        const adminPlayer = Object.assign(Object.assign({}, player), { isAdmin: true });
        const success = this.addPlayerToRoom(room.accessCode, adminPlayer);
        return { room, success };
    }
    createRoom(organizerId, maxPlayers) {
        const accessCode = this.generateUniqueAccessCode();
        const room = {
            accessCode,
            organizerId,
            isLocked: false,
            isStarted: false,
            players: [],
            maxPlayers,
        };
        this.rooms.set(accessCode, room);
        return room;
    }
    getRoom(accessCode) {
        return this.rooms.get(accessCode);
    }
    isRoomJoinable(accessCode) {
        const room = this.getRoom(accessCode);
        if (!room) {
            return { success: false, reason: "La salle n'existe pas" };
        }
        if (room.maxPlayers <= room.players.length) {
            room.isLocked = true;
            return { success: false, reason: 'La salle est pleine' };
        }
        if (room.isLocked) {
            return { success: false, reason: 'La salle est vérouillé' };
        }
        const success = this.canAddPlayer(room);
        return { success };
    }
    addPlayerToRoom(accessCode, player) {
        const room = this.getRoom(accessCode);
        if (room) {
            room.players.push(player);
            this.socketIdToPlayerData.set(player.socketId, { accessCode, playerId: player.id });
            if (room.players.length >= room.maxPlayers) {
                room.isLocked = true;
            }
            return true;
        }
        return false;
    }
    removePlayerFromRoom(accessCode, playerId) {
        const room = this.getRoom(accessCode);
        if (room) {
            room.players = room.players.filter((p) => p.id !== playerId);
            const playerSocketId = this.getSocketIdByPlayerId(playerId);
            this.socketIdToPlayerData.delete(playerSocketId);
            this.autoUnlockRoomIfNeeded(room);
        }
    }
    getPlayerIdBySocketId(socketId) {
        const playerData = this.getPlayerRoomAndIdBySocketId(socketId);
        return playerData ? playerData.playerId : null;
    }
    deleteRoom(accessCode) {
        const room = this.rooms.get(accessCode);
        if (room) {
            for (const player of room.players) {
                this.socketIdToPlayerData.delete(player.socketId);
            }
            this.rooms.delete(accessCode);
        }
    }
    isOrganizer(accessCode, playerId) {
        const room = this.rooms.get(accessCode);
        return room ? room.organizerId === playerId : false;
    }
    getPlayerRoomAndIdBySocketId(socketId) {
        return this.socketIdToPlayerData.get(socketId);
    }
    getPlayersInRoom(accessCode) {
        const room = this.getRoom(accessCode);
        return room ? room.players : [];
    }
    autoUnlockRoomIfNeeded(room) {
        if (room.players.length < room.maxPlayers) {
            room.isLocked = false;
        }
    }
    generateUniqueAccessCode() {
        let code;
        do {
            code = Math.floor(RoomService_1.minAccessCode + Math.random() * RoomService_1.maxAccessCode).toString();
        } while (this.rooms.has(code));
        return code;
    }
    canAddPlayer(room) {
        return !room.isLocked && room.players.length < room.maxPlayers;
    }
    getSocketIdByPlayerId(playerId) {
        for (const [socketId, playerData] of this.socketIdToPlayerData.entries()) {
            if (playerData.playerId === playerId) {
                return socketId;
            }
        }
        return '';
    }
};
exports.RoomService = RoomService;
RoomService.minAccessCode = 1000;
RoomService.maxAccessCode = 9000;
exports.RoomService = RoomService = RoomService_1 = __decorate([
    (0, common_1.Injectable)()
], RoomService);
//# sourceMappingURL=room.service.js.map