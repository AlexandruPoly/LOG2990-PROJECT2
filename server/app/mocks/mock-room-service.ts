export const mockRoomAccessCode = 'room-123';

export const mockRoomService = {
    getPlayerIdBySocketId: jest.fn().mockReturnValue('admin-id'),
    createRoomWithAdmin: jest.fn().mockReturnValue({ room: { accessCode: mockRoomAccessCode }, success: true }),
    getPlayersInRoom: jest.fn().mockReturnValue(['player1', 'player2']),
    addPlayerToRoom: jest.fn(),
    isRoomJoinable: jest.fn().mockReturnValue({ success: true }),
    getRoom: jest.fn(),
    removePlayerFromRoom: jest.fn(),
    deleteRoom: jest.fn(),
};
