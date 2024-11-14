export interface PlayerStat {
    totalFight: number;
    totalFlee: number;
    totalWin: number;
    totalLose: number;
    totalDamageTaken: number;
    totalDamageDealt: number;
    totalTileExplored: Set<string>;
    totalItemPickup: Set<string>;
}
