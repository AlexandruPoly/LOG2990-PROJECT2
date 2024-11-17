import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { GameModule } from './controllers/game/game.module';
import { RoomModule } from './gateways/room/room.module';

@Module({
    imports: [
        MongooseModule.forRoot('mongodb+srv://mongo:log2990-204@mongo.geqiu.mongodb.net/gamesDB?retryWrites=true&w=majority'),
        GameModule,
        RoomModule,
        EventEmitterModule.forRoot(),
    ],
})
export class AppModule {}
