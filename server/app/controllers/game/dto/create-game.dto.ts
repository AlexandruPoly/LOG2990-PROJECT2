import { Tile } from '@app/interfaces/tile';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNotEmpty, IsNumber, IsString, ValidateNested } from 'class-validator';
import { TileDto } from './tile.dto';

export class CreateGameDto {
    @IsString()
    @IsNotEmpty()
    mapName: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TileDto)
    mapGrid: Tile[][];

    @IsNumber()
    @IsNotEmpty()
    mapSize: number;

    @IsString()
    @IsNotEmpty()
    gameMode: string;

    @IsBoolean()
    isVisible: boolean;

    @IsString()
    @IsNotEmpty()
    lastModified: string;

    @IsString()
    @IsNotEmpty()
    mapImage: string;
}
