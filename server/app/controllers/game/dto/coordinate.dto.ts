import { IsNumber } from 'class-validator';

export class CoordinateDto {
    @IsNumber()
    x: number;

    @IsNumber()
    y: number;
}
