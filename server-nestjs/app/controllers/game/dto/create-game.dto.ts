import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class CreateGameDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  mapSize: string;

  @IsString()
  @IsNotEmpty()
  gameMode: string;

  @IsString()
  @IsNotEmpty()
  lastModified: string;

  @IsBoolean()
  isVisible: boolean;

  @IsString()
  imageUrl: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}
