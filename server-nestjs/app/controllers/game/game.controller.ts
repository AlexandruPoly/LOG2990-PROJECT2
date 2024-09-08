import { Controller, Get, Post, Body } from '@nestjs/common';
import { GameService } from '../../services/game.service';
import { Game } from '../../model/schema/game.schema';
import { CreateGameDto } from './dto/create-game.dto';  // Import DTO for validation

@Controller('games')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get()
  async getAllGames(): Promise<Game[]> {
    return this.gameService.findAll();
  }

  @Post()
  async createGame(@Body() createGameDto: CreateGameDto): Promise<Game> {
    return this.gameService.create(createGameDto);  
  }
}
