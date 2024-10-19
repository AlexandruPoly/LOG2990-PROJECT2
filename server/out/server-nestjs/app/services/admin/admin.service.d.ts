import { GameViewService } from '@app/services/game-view/game-view.service';
import { RoomService } from '@app/services/room/room.service';
export declare class AdminService {
    private readonly roomService;
    private readonly gameViewService;
    constructor(roomService: RoomService, gameViewService: GameViewService);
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
