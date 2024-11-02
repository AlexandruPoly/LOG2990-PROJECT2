import { Coordinate } from "@common/coordinate";

export interface ReachableTileInfo{
    coordinate: Coordinate;
    cost: number;
    path: Coordinate[];
};