export const mockAdminService = {
    kickPlayer: jest.fn().mockReturnValue({ success: true, playerSocketId: 'player-socket-id' }),
    lockRoom: jest.fn().mockReturnValue({ success: true }),
    unlockRoom: jest.fn().mockReturnValue({ success: true }),
    startGameAdmin: jest.fn().mockReturnValue({ success: true }),
};
