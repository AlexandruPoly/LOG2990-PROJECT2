import { TileType } from '@app/const/const-tile';
import { IsEnum, IsString } from 'class-validator';
// Import de ton enum

export class TileDto {
    @IsEnum(TileType)
    tileType: TileType; // Utilisation de l'enum ici

    @IsString()
    tileUrl: string;
}
