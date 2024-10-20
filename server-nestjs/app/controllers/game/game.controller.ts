import { GameMapModel } from '@app/model/schema/game-map.schema';
import { GameService } from '@app/services/game-maps/game.service';
import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { CreateGameDto } from './dto/create-game.dto';

@Controller('games')
export class GameController {
    constructor(private readonly gameService: GameService) {}

    @Get('summary')
    async getGameSummaries(): Promise<Partial<GameMapModel>[]> {
        return this.gameService.getGameSummaries();
    }

    @Get(':id')
    async getGameById(@Param('id') id: string): Promise<GameMapModel> {
        return this.gameService.findGameById(id);
    }

    @Post()
    async createGame(@Body() createGameDto: CreateGameDto): Promise<GameMapModel> {
        return this.gameService.create(createGameDto);
    }

    @Put(':id')
    async updateOrCreateGame(@Param('id') id: string, @Body() updateGameDto: CreateGameDto): Promise<GameMapModel> {
        return this.gameService.updateOrCreate(id, updateGameDto);
    }

    @Patch(':id/visibility')
    async updateVisibility(@Param('id') id: string, @Body() updateGameDto: { isVisible: boolean }): Promise<void> {
        return this.gameService.updateVisibility(id, updateGameDto.isVisible);
    }

    @Delete(':id')
    async deleteGame(@Param('id') id: string): Promise<void> {
        return this.gameService.delete(id);
    }
}
