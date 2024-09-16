import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { GameMapModel, gameMapSchema } from '@app/model/schema/game-map.schema';

import { GameService } from '@app/services/game.service';
import { GameController } from './game.controller';

@Module({
    imports: [MongooseModule.forFeature([{ name: GameMapModel.name, schema: gameMapSchema }])],
    controllers: [GameController],
    providers: [GameService],
})
export class GameModule {}
