import { END_GAME_DURATION } from '@app/const/const-values';
import { GameMap } from '@app/interfaces/game-map';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { Skin } from '@common/skin';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway()
export class RoomGateway {
    @WebSocketServer()
    server: Server;
    // Le Gateway a tous les socketEvent et les redirige vers les autres classes

    // eslint-disable-next-line max-params
    constructor(
        private readonly timerService: TimerService,
        private readonly lobbyManagementService: LobbyManagementService,
        private readonly gameViewManagementService: GameViewManagementService,
        private readonly combatManagementService: CombatManagementService,
        private readonly turnManagementService: TurnManagementService,
        private readonly disconnectionManagerService: DisconnectionManagerService,
        private readonly actionService: ActionService,
    ) {}

    @SubscribeMessage(SocketEvent.CombatTimerExpired)
    handleCombatTimerExpired(client: Socket, accessCode: string) {
        this.combatManagementService.handlePlayerAttack(this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.StartTurn)
    handleStartTurn(client: Socket, accessCode: string) {
        this.turnManagementService.handleStartTurn(client, this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.EndTurn)
    handleEndTurn(client: Socket, accessCode: string) {
        this.turnManagementService.handleEndTurn(client, this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.StartBreak)
    handleStartBreak(client: Socket, accessCode: string) {
        this.turnManagementService.handleStartBreak(client, this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.StartTurnTimer)
    handleStartTurnTimer(client: Socket, accessCode: string) {
        this.timerService.startTurnTimer(accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.StopTurnTimer)
    handleStopTurnTimer(client: Socket, accessCode: string) {
        this.timerService.stopTimer(accessCode);
    }

    @SubscribeMessage(SocketEvent.ResumeTimer)
    handleResumeTimer(client: Socket, accessCode: string) {
        this.timerService.resumeTimer(accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.KickPlayer)
    handleKickPlayer(client: Socket, data: { accessCode: string; playerId: string }) {
        this.lobbyManagementService.kickPlayer(client, data, this.server);
    }

    @SubscribeMessage(SocketEvent.CreateRoom)
    handleCreateRoom(client: Socket, data: { maxPlayers: number; character: Character }) {
        this.lobbyManagementService.createRoom(client, data, this.server);
    }

    @SubscribeMessage(SocketEvent.IsRoomJoinable)
    async handleIsRoomJoinable(client: Socket, accessCode: string) {
        return await this.lobbyManagementService.isRoomJoinable(client, this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.JoinRoom)
    async handleJoinRoom(client: Socket, data: { accessCode: string; character: Character }) {
        return await this.lobbyManagementService.joinRoom(client, data, this.server);
    }

    @SubscribeMessage(SocketEvent.SkinSelected)
    handleSkinSelected(client: Socket, data: { accessCode: string; newSkin: Skin; oldSkin: Skin }) {
        this.lobbyManagementService.selectSkin(data, this.server);
    }

    @SubscribeMessage(SocketEvent.LockRoom)
    handleLockRoom(client: Socket, accessCode: string) {
        this.lobbyManagementService.lockRoom(client, accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.UnlockRoom)
    handleUnlockRoom(client: Socket, accessCode: string) {
        this.lobbyManagementService.unlockRoom(client, accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.StartGame)
    handleStartGame(client: Socket, accessCode: string) {
        this.lobbyManagementService.startGame(client, accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.RoomMessage)
    roomMessage(client: Socket, data: { accessCode: string; message: string; userName: string }) {
        this.lobbyManagementService.sendRoomMessage(client, data, this.server);
    }

    @SubscribeMessage(SocketEvent.GameViewInit)
    gameViewInit(client: Socket, data: { gameMap: GameMap; accessCode: string }) {
        this.gameViewManagementService.initializeGameData(client, data.accessCode, data.gameMap);
    }

    @SubscribeMessage(SocketEvent.PlayerAttack)
    playerAttack(socket: Socket, accessCode: string) {
        this.combatManagementService.handlePlayerAttack(this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.PlayerFlee)
    playerFlee(socket: Socket, accessCode: string) {
        this.combatManagementService.handlePlayerFlee(this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.PlayerList)
    playerList(client: Socket, accessCode: string) {
        this.gameViewManagementService.getPlayerList(accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.GetPossibleMoves)
    getPossibleMoves(client: Socket, data: { accessCode: string; character: Character; isActionLeft: boolean }) {
        this.gameViewManagementService.getPossibleMoves(client, data.accessCode, this.server, data.character.id, data.isActionLeft);
    }
    @SubscribeMessage(SocketEvent.GameEnded)
    gameEnded(client: Socket, accessCode: string) {
        this.timerService.startEndGameTimer(accessCode, this.server, END_GAME_DURATION);
    }

    @SubscribeMessage(SocketEvent.PlayerMoved)
    playerMoves(client: Socket, data: { accessCode: string; character: Character; destination: Coordinate }) {
        this.gameViewManagementService.setPlayerMove(client, this.server, data.accessCode, data.character.id, data.destination);
    }

    @SubscribeMessage(SocketEvent.actionClicked)
    actionClicked(client: Socket, data: { accessCode: string; destination: Coordinate; character: Character }) {
        this.actionService.actionPerformedOn(this.server, data.accessCode, data.destination, data.character);
    }

    handleDisconnect(client: Socket) {
        this.disconnectionManagerService.handleDisconnect(client, this.server);
    }
}
