import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNotEmpty, IsNumber, IsString, ValidateNested } from 'class-validator';
import { CoordinateDto } from './coordinate.dto';
import { TileDto } from './tile.dto';

export class CreateGameDto {
    @IsString()
    @IsNotEmpty()
    mapName: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TileDto)
    mapGrid: TileDto[][];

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
    mapComment: string;

    @IsNumber()
    @IsNotEmpty()
    spawnPointNumber: number;

    @IsNumber()
    @IsNotEmpty()
    randomObjectNumber: number;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CoordinateDto)
    spawnPointCoord: CoordinateDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CoordinateDto)
    objectCoord: CoordinateDto[];

    @IsString()
    @IsNotEmpty()
    lastModified: string;

    @IsString()
    mapImage: string;
}
