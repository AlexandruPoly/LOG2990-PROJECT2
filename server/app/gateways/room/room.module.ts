import { Module } from '@nestjs/common';
import { RoomGateway } from '@app/gateways/room/room.gateway';
import { AdminService } from '@app/services/admin/admin.service';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { PlayerService } from '@app/services/player/player.service';
import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { ChatLogManagementService } from '@app/services/chat-log-management/chat-log-management.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { SocketDisconnectManagementService } from '@app/services/socket-disconnect-management/socket-disconnect-management.service';
import { TimerManagementService } from '@app/services/timer-management/timer-management.service';

@Module({
    providers: [
        RoomGateway,
        RoomService,
        PlayerService,
        AdminService,
        GameViewService,
        CombatService,
        TimeService,
        TimerService,
        ChatLogManagementService,
        CombatManagementService,
        GameViewManagementService,
        LobbyManagementService,
        SocketDisconnectManagementService,
        TimerManagementService,
    ],
})
export class RoomModule {}
