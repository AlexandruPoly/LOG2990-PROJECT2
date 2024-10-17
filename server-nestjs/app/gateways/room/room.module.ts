import { Module } from '@nestjs/common';
import { RoomGateway } from '@app/gateways/room/room.gateway';
import { RoomService } from '@app/services/room.service';
import { PlayerService } from '@app/services/player.service';
import { AdminService } from '@app/services/admin.service';

@Module({
    providers: [RoomGateway, RoomService, PlayerService, AdminService],
})
export class RoomModule {}
