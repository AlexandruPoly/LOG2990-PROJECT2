import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Game } from '../model/schema/game.schema';
import { CreateGameDto } from '../controllers/game/dto/create-game.dto';

@Injectable()
export class GameService {
  constructor(@InjectModel(Game.name) private gameModel: Model<Game>) {}

  // Fetch all games from MongoDB
  async findAll(): Promise<Game[]> {
    return this.gameModel.find().exec();
  }

  // Insert a new game into the MongoDB collection
  async create(createGameDto: CreateGameDto): Promise<Game> {
    const newGame = new this.gameModel(createGameDto);
    return newGame.save();  
  }
}
