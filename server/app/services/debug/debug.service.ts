import { Injectable } from '@nestjs/common';
import { GameDataService } from '@app/services/game-data/game-data.service';

@Injectable()
export class DebugService {
    constructor(
        private readonly gameDataService: GameDataService,
    ) {}

    enableDebugMode(accessCode: string): void {
        this.gameDataService.changeDebugState(accessCode); 
    }
}
