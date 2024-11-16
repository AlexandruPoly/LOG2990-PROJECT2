export interface GameStats {
    totalTile: number;
    totalTileExplored: Set<string>;
    totalDoorChanged: Set<string>;
    totalDoor: number;
    FlagPickedUpBy: Set<string>;
    totalItem: number;
}
