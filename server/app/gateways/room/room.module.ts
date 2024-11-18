import { RoomGateway } from '@app/gateways/room/room.gateway';
import { ActionManagementService } from '@app/services/action/action-management.service';
import { ActionService } from '@app/services/action/action.service';
import { AdminService } from '@app/services/admin/admin.service';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { CombatService } from '@app/services/combat/combat.service';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { GameUtils } from '@app/services/game-utils/game-utils.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby/lobby-management.service';
import { LobbyService } from '@app/services/lobby/lobby.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { VirtualPlayerDispatchService } from '@app/services/virtual-player/virtual-player-dispatch.service';
import { VirtualPlayerLobbyService } from '@app/services/virtual-player/virtual-player-lobby/virtual-player-lobby.service';
import { VirtualPlayerManagementService } from '@app/services/virtual-player/virtual-player-management.service';
import { Module } from '@nestjs/common';

@Module({
    providers: [
        RoomGateway,
        LobbyService,
        AdminService,
        GameDataService,
        DisconnectionManagerService,
        CombatService,
        TimerService,
        CombatManagementService,
        GameViewManagementService,
        LobbyManagementService,
        TurnManagementService,
        MovementService,
        ActionService,
        ActionManagementService,
        VirtualPlayerLobbyService,
        VirtualPlayerManagementService,
        GameUtils,
        VirtualPlayerDispatchService,
    ],
})
export class RoomModule {}
