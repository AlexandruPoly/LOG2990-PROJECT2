import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { GameMapModel, GameMapSchema } from '@app/model/schema/game-map.schema';

import { GameService } from '@app/services/game.service';
import { GameController } from './game.controller';

@Module({
    imports: [MongooseModule.forFeature([{ name: GameMapModel.name, schema: GameMapSchema }])],
    controllers: [GameController],
    providers: [GameService],
})
export class GameModule {}
