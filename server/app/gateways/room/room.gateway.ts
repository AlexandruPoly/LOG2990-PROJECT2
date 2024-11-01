import { GameMap } from '@app/interfaces/game-map';
import { ChatLogManagementService } from '@app/services/chat-log-management/chat-log-management.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { SocketDisconnectManagementService } from '@app/services/socket-disconnect-management/socket-disconnect-management.service';
import { TimerManagementService } from '@app/services/timer-management/timer-management.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway()
export class RoomGateway {
    @WebSocketServer()
    server: Server;

    // eslint-disable-next-line max-params
    constructor(
        private readonly timerManagementService: TimerManagementService,
        private readonly lobbyManagementService: LobbyManagementService,
        private readonly chatLogManagementService: ChatLogManagementService,
        private readonly gameViewManagementService: GameViewManagementService,
        private readonly combatManagementService: CombatManagementService,
        private readonly socketDisconnectManagementService: SocketDisconnectManagementService,
        private readonly turnManagementService: TurnManagementService,
    ) {}
    // on a besoin de ses services pour l'instant
    @SubscribeMessage(SocketEvent.StartTurn)
    handleStartTurn(client: Socket, accessCode: string) {
        this.turnManagementService.handleStartTurn(client, this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.EndTurn)
    handleEndTurn(client: Socket, accessCode: string) {
        this.turnManagementService.handleEndTurn(client, this.server, accessCode);
    }

    // TODO : supprimer timerManagementService et juste utiliser timerService
    @SubscribeMessage(SocketEvent.StartTurnTimer)
    handleStartTurnTimer() {
        this.timerManagementService.startTurnTimer(this.server);
    }

    @SubscribeMessage(SocketEvent.StopTurnTimer)
    handleStopTurnTimer() {
        this.timerManagementService.stopTurnTimer();
    }

    @SubscribeMessage(SocketEvent.ResumeTimer)
    handleResumeTimer() {
        this.timerManagementService.resumeTimer(this.server);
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
    handleIsRoomJoinable(client: Socket, accessCode: string) {
        return this.lobbyManagementService.isRoomJoinable(accessCode);
    }

    @SubscribeMessage(SocketEvent.JoinRoom)
    handleJoinRoom(client: Socket, data: { accessCode: string; character: Character }) {
        this.lobbyManagementService.joinRoom(client, data, this.server);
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
        this.chatLogManagementService.sendRoomMessage(client, data, this.server);
    }

    @SubscribeMessage(SocketEvent.GameViewInit)
    gameViewInit(client: Socket, gameMap: GameMap) {
        this.gameViewManagementService.initializeGameView(client, gameMap);
    }

    @SubscribeMessage(SocketEvent.CombatStart)
    combatStart(client: Socket, data: { accessCode: string; playerOne: Character; playerTwo: Character; gameMap: GameMap }) {
        this.combatManagementService.handleCombatStart(client, data, this.server);
    }

    @SubscribeMessage(SocketEvent.PlayerAttack)
    playerAttack() {
        this.combatManagementService.handlePlayerAttack(this.server);
    }

    @SubscribeMessage(SocketEvent.PlayerFlee)
    playerFlee() {
        this.combatManagementService.handlePlayerFlee(this.server);
    }

    @SubscribeMessage(SocketEvent.PlayerList)
    playerList(client: Socket, accessCode: string) {
        this.gameViewManagementService.getPlayerList(accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.GetPossibleMoves)
    getPossibleMoves(client: Socket, data: { accessCode: string; character: Character }) {
        this.gameViewManagementService.getPossibleMoves(client, data.character.id);
    }

    handleDisconnect(client: Socket) {
        this.socketDisconnectManagementService.handleDisconnect(client, this.server);
    }
}
