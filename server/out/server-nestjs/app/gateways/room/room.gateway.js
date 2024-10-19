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
exports.RoomGateway = void 0;
const admin_service_1 = require("../../services/admin/admin.service");
const combat_service_1 = require("../../services/combat/combat.service");
const game_view_service_1 = require("../../services/game-view/game-view.service");
const player_service_1 = require("../../services/player/player.service");
const room_service_1 = require("../../services/room/room.service");
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const zlib = require("zlib");
let RoomGateway = exports.RoomGateway = class RoomGateway {
    constructor(roomService, playerService, adminService, gameViewService, combatService) {
        this.roomService = roomService;
        this.playerService = playerService;
        this.adminService = adminService;
        this.gameViewService = gameViewService;
        this.combatService = combatService;
    }
    handleKickPlayer(client, data) {
        const adminId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.kickPlayer(adminId, data.accessCode, data.playerId);
        if (result.success && result.playerSocketId) {
            this.server.to(data.accessCode).emit('kickPlayer', data.playerId);
            this.server.to(result.playerSocketId).emit('playerKicked', 'Vous avez été exclus de la partie.');
        }
        else {
            client.emit('adminFailed', 'Joueur non-existant dans la salle');
        }
    }
    handleCreateRoom(client, data) {
        const { room, success } = this.roomService.createRoomWithAdmin(data.character.id, data.maxPlayers, Object.assign(Object.assign({}, data.character), { socketId: client.id }));
        if (success) {
            client.join(room.accessCode);
            client.emit('roomCreated', room.accessCode);
            const players = this.roomService.getPlayersInRoom(room.accessCode);
            this.server.to(room.accessCode).emit('playerJoined', players);
        }
        else {
            client.emit('adminFailed', 'Erreur lors de la création de la salle');
        }
    }
    handleIsRoomJoinable(client, accessCode) {
        const result = this.roomService.isRoomJoinable(accessCode);
        return result;
    }
    handleJoinRoom(client, data) {
        const player = Object.assign(Object.assign({}, data.character), { socketId: client.id, isAdmin: false });
        client.join(data.accessCode);
        this.roomService.addPlayerToRoom(data.accessCode, player);
        const players = this.roomService.getPlayersInRoom(data.accessCode);
        this.server.to(data.accessCode).emit('playerJoined', players);
        return;
    }
    handleLockRoom(client, accessCode) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.lockRoom(playerId, accessCode);
        if (result.success) {
            this.server.to(accessCode).emit('roomLocked', "La salle a été vérouillée par l'administrateur.");
        }
    }
    handleUnlockRoom(client, accessCode) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.unlockRoom(playerId, accessCode);
        if (result.success) {
            this.server.to(accessCode).emit('roomUnlocked', "La salle a été dévérouillée par l'administrateur.");
        }
        else {
            client.emit('adminFailed', result.reason);
        }
    }
    handleStartGame(client, compressedData) {
        zlib.inflate(compressedData, (err, buffer) => {
            if (!err) {
                const data = JSON.parse(buffer.toString());
                const playerId = this.roomService.getPlayerIdBySocketId(client.id);
                const result = this.adminService.startGame(playerId, data.accessCode);
                if (result.success) {
                    this.server.to(data.accessCode).emit('gameStarted', 'La partie est déjà commencée.');
                }
                else {
                    client.emit('adminFailed', result.reason);
                }
            }
        });
    }
    roomMessage(client, data) {
        const sentTime = new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        });
        this.server.to(data.accessCode).emit('roomMessage', { message: data.message, username: data.username, sentTime });
    }
    gameViewInit(client, data) {
        if (data.gameMap) {
            this.gameViewService.setGameMap(data.gameMap);
        }
        client.emit('gameViewInitialized', this.gameViewService.getGameMap());
    }
    combatStart(client, data) {
        this.combatService.startCombatInitialize(data.playerOne, data.playerTwo, data.playerOnePosition, data.playerTwoPosition);
        client.emit('combatStarted', {});
    }
    playerAttack(client) {
        const result = this.combatService.attack();
        if (result) {
            client.emit('playerAttacked', result);
        }
    }
    handleDisconnect(client) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        if (playerData) {
            const { accessCode, playerId } = playerData;
            const roomDeleted = this.playerService.handlePlayerDisconnect(accessCode, playerId);
            if (roomDeleted) {
                this.server.to(accessCode).emit('roomDestroyed', "L'administrateur à quitté la partie.");
                this.server.in(accessCode).socketsLeave(accessCode);
            }
            else {
                this.server.to(accessCode).emit('playerLeft', playerId);
            }
        }
    }
};
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], RoomGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('kickPlayer'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "handleKickPlayer", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('createRoom'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "handleCreateRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('isRoomJoinable'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "handleIsRoomJoinable", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('joinRoom'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "handleJoinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('lockRoom'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "handleLockRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('unlockRoom'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "handleUnlockRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('startGame'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Buffer]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "handleStartGame", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('roomMessage'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "roomMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('gameViewInit'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "gameViewInit", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('combatStart'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "combatStart", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('playerAttack'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], RoomGateway.prototype, "playerAttack", null);
exports.RoomGateway = RoomGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: 'http://localhost:4200',
            credentials: true,
        },
    }),
    (0, websockets_1.WebSocketGateway)({ cors: true }),
    __metadata("design:paramtypes", [room_service_1.RoomService,
        player_service_1.PlayerService,
        admin_service_1.AdminService,
        game_view_service_1.GameViewService,
        combat_service_1.CombatService])
], RoomGateway);
//# sourceMappingURL=room.gateway.js.map