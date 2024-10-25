import { RoomService } from './room.service';
export declare class PlayerService {
    private readonly roomService;
    constructor(roomService: RoomService);
    handlePlayerDisconnect(accessCode: string, playerId: string): boolean;
}
