import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Coordinate } from '@common/coordinate';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable()
export class VirtualPlayerDispatchService {
    
    //    ACTION DE JV 
    //----------------------
    @OnEvent(SocketEvent.PlayerMoved)
    handlePlayerMoved(data: { accessCode: string; playerId: string; coordinate: Coordinate }) {
        // Dispatch the player moved event
    }

    //   EVENT POUR JV
    //----------------------
    

}
