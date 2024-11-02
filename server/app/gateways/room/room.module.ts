import { RoomGateway } from '@app/gateways/room/room.gateway';
import { AdminService } from '@app/services/admin/admin.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { CombatService } from '@app/services/combat/combat.service';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { LobbyService } from '@app/services/lobby/lobby.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerManagementService } from '@app/services/timer-management/timer-management.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Module } from '@nestjs/common';

@Module({
    providers: [
        RoomGateway,
        LobbyService,
        AdminService,
        GameViewService,
        DisconnectionManagerService,
        CombatService,
        TimeService,
        TimerService,
        CombatManagementService,
        GameViewManagementService,
        LobbyManagementService,
        TimerManagementService,
        TurnManagementService,
        MovementService,
    ],
})
export class RoomModule {}
