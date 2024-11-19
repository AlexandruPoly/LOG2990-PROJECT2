import { GameMap } from '@app/interfaces/game-map';
import { ActionManagementService } from '@app/services/action/action-management.service';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby/lobby-management.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { Skin } from '@common/skin';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { VirtualPlayerDispatchService } from '@app/services/virtual-player/virtual-player-dispatch.service';

@WebSocketGateway()
export class RoomGateway {
    @WebSocketServer()
    server: Server;
    // Le Gateway a tous les socketEvent et les redirige vers les autres classes

    // eslint-disable-next-line max-params
    constructor(
        private readonly lobbyManagementService: LobbyManagementService,
        private readonly gameViewManagementService: GameViewManagementService,
        private readonly combatManagementService: CombatManagementService,
        private readonly turnManagementService: TurnManagementService,
        private readonly disconnectionManagerService: DisconnectionManagerService,
        private readonly actionManagementService: ActionManagementService,
        private readonly virtualPlayerDispatchService: VirtualPlayerDispatchService,
    ) {}

    @SubscribeMessage(SocketEvent.ChangeDebugState)
    handleChangeDebugState(client: Socket, accessCode: string) {
        this.gameViewManagementService.changeDebugState(accessCode, this.server);
    }

    @SubscribeMessage(SocketEvent.PlayerTeleported)
    handlePlayerTeleported(client: Socket, data: { accessCode: string; destination: Coordinate; character: Character }) {
        this.actionManagementService.teleportPlayer(this.server, data.accessCode, data.destination, data.character.id);
    }

    @SubscribeMessage(SocketEvent.StartFirstTurn)
    handleStartFirstTurn(client: Socket, accessCode: string) {
        this.turnManagementService.startBreak(this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.CombatTimerExpired)
    handleCombatTimerExpired(client: Socket, accessCode: string) {
        this.combatManagementService.handlePlayerAttack(this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.EndTurn)
    handleEndTurn(client: Socket, accessCode: string) {
        this.turnManagementService.endTurn(this.server, accessCode);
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

    @SubscribeMessage(SocketEvent.GameMapInit)
    handleGameMapInit(client: Socket, data: { gameMap: GameMap; accessCode: string }) {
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
    @SubscribeMessage(SocketEvent.PossibleActions)
    getActionsAvailable(client: Socket, accessCode: string) {
        this.actionManagementService.getActionsAvailable(this.server, accessCode);
    }

    @SubscribeMessage(SocketEvent.ActionPerformed)
    handleAction(client: Socket, data: { accessCode: string; destination: Coordinate; character: Character }) {
        this.actionManagementService.handleAction(this.server, data.accessCode, data.character.id, data.destination);
    }
    @SubscribeMessage(SocketEvent.PlayerMoved)
    playerMoved(client: Socket, data: { accessCode: string; destination: Coordinate; character: Character }) {
        this.actionManagementService.handlePlayerMoved(this.server, data.accessCode, data.character.id, data.destination);
    }
    @SubscribeMessage(SocketEvent.ItemDropped)
    itemDropped(client: Socket, data: { accessCode: string; character: Character; item: string }) {
        this.actionManagementService.handleItemDropped(this.server, data.accessCode, data.character, data.item);
    }

    handleDisconnect(client: Socket) {
        this.disconnectionManagerService.handleDisconnect(client, this.server);
    }

    afterInit() {
        this.virtualPlayerDispatchService.server = this.server;
    }
}
