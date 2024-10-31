import { RoomGateway } from '@app/gateways/room/room.gateway';
import { AdminService } from '@app/services/admin/admin.service';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { PlayerService } from '@app/services/player/player.service';
import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Module } from '@nestjs/common';

@Module({
    providers: [RoomGateway, RoomService, PlayerService, AdminService, GameViewService, CombatService, TimeService, TimerService],
})
export class RoomModule {}
