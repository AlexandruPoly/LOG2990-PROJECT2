import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { GameService } from '../../services/game.service';
import { Game } from '../../model/schema/game.schema';
import { CreateGameDto } from './dto/create-game.dto';

@Controller('games')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  // Get all games
  @Get()
  async getAllGames(): Promise<Game[]> {
    return this.gameService.findAll();
  }

  // Create a new game
  @Post()
  async createGame(@Body() createGameDto: CreateGameDto): Promise<Game> {
    return this.gameService.create(createGameDto);  
  }

  // Update a game by ID
  @Put(':id')
  async updateGame(@Param('id') id: string, @Body() updateGameDto: CreateGameDto): Promise<Game> {
    return this.gameService.update(id, updateGameDto);
  }

  // Delete a game by ID
  @Delete(':id')
  async deleteGame(@Param('id') id: string): Promise<void> {
    return this.gameService.delete(id);
  }
}
