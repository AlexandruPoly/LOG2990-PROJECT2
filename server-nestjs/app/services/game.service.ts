import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CreateGameDto } from '@app/controllers/game/dto/create-game.dto';
import { GameMapModel } from '@app/model/schema/game-map.schema';

@Injectable()
export class GameService {
    constructor(@InjectModel(GameMapModel.name) private gameModel: Model<GameMapModel>) {}

    async getGameSummaries(): Promise<Partial<GameMapModel>[]> {
        return this.gameModel.find({}, 'mapName mapSize gameMode isVisible lastModified mapImage mapComment').exec();
    }

    async findGameById(id: string): Promise<GameMapModel> {
        const game = await this.gameModel.findById(id).exec();
        if (!game) {
            throw new NotFoundException(`Game with ID ${id} not found or already deleted`);
        }
        return game;
    }

    async create(createGameDto: CreateGameDto): Promise<GameMapModel> {
        const existingGame = await this.gameModel.findOne({ mapName: createGameDto.mapName }).exec();
        if (existingGame) {
            throw new ConflictException(`Game with name ${createGameDto.mapName} already exists`);
        }
        return this.gameModel.create(createGameDto);
    }

    async updateOrCreate(id: string, updateGameDto: CreateGameDto): Promise<GameMapModel> {
        const existingGame = await this.gameModel.findById(id).exec();
        if (!existingGame) {
            return this.gameModel.create(updateGameDto);
        } else if (await this.gameModel.findOne({ mapName: updateGameDto.mapName, _id: { $ne: id } }).exec()) {
            throw new ConflictException(`Game with name ${updateGameDto.mapName} already exists`);
        } else {
            return await this.gameModel.findByIdAndUpdate(id, updateGameDto, { new: true }).exec();
        }
    }

    async updateVisibility(id: string, isVisible: boolean): Promise<void> {
        await this.gameModel.findByIdAndUpdate(id, { isVisible }).exec();
    }

    async delete(id: string): Promise<void> {
        const existingGame = await this.gameModel.findById(id).exec();
        if (!existingGame) {
            throw new NotFoundException(`Game with ID ${id} not found or already deleted`);
        }
        await this.gameModel.findByIdAndDelete(id).exec();
    }
}
