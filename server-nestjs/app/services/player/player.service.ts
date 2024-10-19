import { RoomService } from '@app/services/room/room.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PlayerService {
    constructor(private readonly roomService: RoomService) {}

    handlePlayerDisconnect(accessCode: string, playerId: string): boolean {
        const room = this.roomService.getRoom(accessCode);
        if (room) {
            if (room.organizerId === playerId) {
                this.roomService.deleteRoom(accessCode);
                return true;
            } else {
                this.roomService.removePlayerFromRoom(accessCode, playerId);
                return false;
            }
        }
        return false;
    }
}
