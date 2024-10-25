import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { GAME_MAP_SCHEMA, GameMapModel } from '@app/model/schema/game-map.schema';

import { GameService } from '@app/services/game-maps/game.service';
import { GameController } from './game.controller';

@Module({
    imports: [MongooseModule.forFeature([{ name: GameMapModel.name, schema: GAME_MAP_SCHEMA }])],
    controllers: [GameController],
    providers: [GameService],
})
export class GameModule {}
