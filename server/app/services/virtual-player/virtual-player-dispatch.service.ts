import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Coordinate } from '@common/coordinate';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable()
export class VirtualPlayerDispatchService {
    constructor() {
        
    }

    //    ACTION DE JV 
    //----------------------
    @OnEvent(SocketEvent.PlayerMoved)
    handlePlayerMoved(data: { accessCode: string; playerId: string; coordinate: Coordinate }) {
        // Dispatch the player moved event
    }

    @OnEvent(SocketEvent.EndTurn + 'JV')

    //   EVENT POUR JV
    //----------------------
    @OnEvent(SocketEvent.StartTurn)
    handleStartTurn(data: { accessCode: string; playerId: string }) {
        // Dispatch the start turn event
    }

    @OnEvent(SocketEvent.EndTurn)
    handleEndTurn(data: { accessCode: string; playerId: string }) {
        // Dispatch the end turn event
    }


}
