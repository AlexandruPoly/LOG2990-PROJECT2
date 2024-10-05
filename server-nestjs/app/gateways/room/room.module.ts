import { Module } from '@nestjs/common';
import { RoomGateway } from "@app/gateways/room/room.gateway";
import { RoomService } from '@app/services/room.service';


@Module({
  providers: [RoomGateway, RoomService],
})
export class RoomModule {}
