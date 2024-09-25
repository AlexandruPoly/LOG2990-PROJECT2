import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';

import { GameMapModel } from '@app/model/schema/game-map.schema';
import { GameService } from '@app/services/game.service';
import { CreateGameDto } from './dto/create-game.dto';

@Controller('games')
export class GameController {
    constructor(private readonly gameService: GameService) {}

    @Get()
    async getAllGames(): Promise<GameMapModel[]> {
        return this.gameService.findAll();
    }

    @Post()
    async createGame(@Body() createGameDto: CreateGameDto): Promise<GameMapModel> {
        return this.gameService.create(createGameDto);
    }

    @Put(':id')
    async updateOrCreateGame(@Param('id') id: string, @Body() updateGameDto: CreateGameDto): Promise<GameMapModel> {
        return this.gameService.updateOrCreate(id, updateGameDto);
    }

    @Delete(':id')
    async deleteGame(@Param('id') id: string): Promise<void> {
        return this.gameService.delete(id);
    }
}
