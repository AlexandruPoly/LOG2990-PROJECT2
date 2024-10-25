import { RoomService } from './room.service';
export declare class AdminService {
    private readonly roomService;
    constructor(roomService: RoomService);
    lockRoom(adminId: string, accessCode: string): {
        success: boolean;
    };
    unlockRoom(adminId: string, accessCode: string): {
        success: boolean;
        reason?: string;
    };
    kickPlayer(adminId: string, accessCode: string, playerId: string): {
        success: boolean;
        playerSocketId?: string;
    };
    startGame(adminId: string, accessCode: string): {
        success: boolean;
        reason?: string;
    };
}
