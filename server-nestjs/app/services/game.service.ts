import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CreateGameDto } from '@app/controllers/game/dto/create-game.dto';
import { GameMapModel } from '@app/model/schema/game-map.schema';

@Injectable()
export class GameService {
    constructor(@InjectModel(GameMapModel.name) private gameModel: Model<GameMapModel>) {}

    async findAll(): Promise<GameMapModel[]> {
        return this.gameModel.find().exec();
    }

    async create(createGameDto: CreateGameDto): Promise<GameMapModel> {
        return this.gameModel.create(createGameDto);
    }

    async updateOrCreate(id: string, updateGameDto: CreateGameDto): Promise<GameMapModel> {
        const existingGame = await this.gameModel.findById(id).exec();

        if (!existingGame) {
            return this.gameModel.create(updateGameDto);
        } else {
            return await this.gameModel.findByIdAndUpdate(id, updateGameDto, { new: true }).exec();
        }
    }

    // Delete a game by ID
    async delete(id: string): Promise<void> {
        const existingGame = await this.gameModel.findById(id).exec();
        if (!existingGame) {
            throw new NotFoundException(`Game with ID ${id} not found or already deleted`);
        }
        await this.gameModel.findByIdAndDelete(id).exec();
    }
}
