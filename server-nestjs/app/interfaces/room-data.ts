import { Player } from "./player";

export interface RoomData {
    accessCode: string;
    organizerId: string;
    isLocked: boolean;
    isStarted: boolean;
    players: Player[];
    maxPlayers: number;
  }