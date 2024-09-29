export interface GameMapSummary {
    _id?: string;
    mapName: string;
    mapSize: number;
    gameMode: string;
    isVisible: boolean;
    lastModified: string;
    mapImage: string | null;
    mapComment: string;
}
