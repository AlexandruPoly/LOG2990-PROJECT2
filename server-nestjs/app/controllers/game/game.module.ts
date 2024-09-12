import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GameController } from './game.controller';
import { GameService } from '../../services/game.service';
import { Game, GameSchema } from '../../model/schema/game.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Game.name, schema: GameSchema }])
  ],
  controllers: [GameController],
  providers: [GameService],
})
export class GameModule {}
