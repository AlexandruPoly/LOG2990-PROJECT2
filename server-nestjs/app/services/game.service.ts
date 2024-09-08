import { Injectable, NotFoundException } from '@nestjs/common';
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

  // Update a game by ID
  async update(id: string, updateGameDto: CreateGameDto): Promise<Game> {
    const existingGame = await this.gameModel.findByIdAndUpdate(id, updateGameDto, { new: true }).exec();
    if (!existingGame) {
      throw new NotFoundException(`Game with ID ${id} not found`);
    }
    return existingGame;
  }

  // Delete a game by ID
  async delete(id: string): Promise<void> {
    const result = await this.gameModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Game with ID ${id} not found`);
    }
  }
}
