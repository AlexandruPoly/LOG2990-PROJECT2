import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CreateGameDto } from '@app/controllers/game/dto/create-game.dto';
import { GameMapModel } from '@app/model/schema/game-map.schema';

@Injectable()
export class GameService {
    constructor(@InjectModel(GameMapModel.name) private gameModel: Model<GameMapModel>) {}

    // Fetch all games from MongoDB
    async findAll(): Promise<GameMapModel[]> {
        return this.gameModel.find().exec();
    }

    // Insert a new game into the MongoDB collection
    async create(createGameDto: CreateGameDto): Promise<GameMapModel> {
        const newGame = new this.gameModel(createGameDto);
        return newGame.save();
    }

    // Update a game by ID
    async update(id: string, updateGameDto: CreateGameDto): Promise<GameMapModel> {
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
