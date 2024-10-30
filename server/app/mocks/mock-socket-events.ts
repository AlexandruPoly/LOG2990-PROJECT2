import { SocketEvent } from '@common/cons-socket-events';

export const mockSocketEvents = {
    kickPlayer: SocketEvent.KickPlayer,
    playerKicked: SocketEvent.PlayerKicked,
    adminFailed: SocketEvent.AdminFailed,
    roomCreated: SocketEvent.RoomCreated,
    playerJoined: SocketEvent.PlayerJoined,
    roomLocked: SocketEvent.RoomLocked,
    roomUnlocked: SocketEvent.RoomUnlocked,
    gameStarted: SocketEvent.GameStarted,
    gameViewInitialized: SocketEvent.GameViewInitialized,
};
