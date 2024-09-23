import { TileType } from '@app/const/const-tile';
import { Type } from 'class-transformer';
import { IsEnum, IsString, ValidateNested } from 'class-validator';
import { CoordinateDto } from './coordinate.dto';
// Import de ton enum

export class TileDto {
    @IsEnum(TileType)
    tileType: TileType; // Utilisation de l'enum ici

    @IsString()
    tileUrl: string;

    @ValidateNested({ each: true })
    @Type(() => CoordinateDto)
    tileCoord: CoordinateDto;
}
