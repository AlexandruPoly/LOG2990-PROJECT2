import { GameViewService } from '@app/services/game-view/game-view.service';
import { RoomService } from '@app/services/room/room.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminService {
    constructor(
        private readonly roomService: RoomService,
        private readonly gameViewService: GameViewService,
    ) {}

    lockRoom(adminId: string, accessCode: string): { success: boolean } {
        const room = this.roomService.getRoom(accessCode);
        if (room && room.organizerId === adminId) {
            room.isLocked = true;
            return { success: true };
        }
        return { success: false };
    }

    unlockRoom(adminId: string, accessCode: string): { success: boolean; reason?: string } {
        const room = this.roomService.getRoom(accessCode);
        if (room && room.organizerId === adminId) {
            if (room.players.length < room.maxPlayers) {
                room.isLocked = false;
                return { success: true };
            } else {
                return { success: false, reason: 'Erreur lors du dévérouillement, la salle est pleine.' };
            }
        }
    }

    kickPlayer(adminId: string, accessCode: string, playerId: string): { success: boolean; playerSocketId?: string } {
        const room = this.roomService.getRoom(accessCode);

        if (room && room.organizerId === adminId) {
            const playerToKick = room.players.find((p) => p.id === playerId);
            if (playerToKick) {
                this.roomService.removePlayerFromRoom(accessCode, playerId);
                return { success: true, playerSocketId: playerToKick.socketId };
            } else {
                return { success: false };
            }
        }
        return { success: false };
    }

    startGame(adminId: string, accessCode: string): { success: boolean; reason?: string } {
        const room = this.roomService.getRoom(accessCode);
        if (room && room.organizerId === adminId) {
            if (room.isLocked && room.players.length > 1) {
                room.isStarted = true;
                this.roomService.determinePlayersTurn(room);
                this.gameViewService.setPlayerList(accessCode, room.players);
                return { success: true };
            } else if (!room.isLocked) {
                return { success: false, reason: 'Il faut vérouiller la salle pour commencer la partie.' };
            } else if (room.players.length <= 1) {
                return { success: false, reason: 'Il faut au moins un joueur de plus pour commencer la partie.' };
            }
        }
    }
}
