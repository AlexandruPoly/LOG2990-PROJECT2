import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';
import { RoomSocketService } from '@app/services/room-socket/room-socket.service';
import { UserService } from '@app/services/room-socket/user.service';

@Component({
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent, ChatAndLogsComponent],
})
export class LoadingPageComponent implements OnInit, OnDestroy {
    accessCode: string = '';
    isAdmin: boolean = false;
    players: Player[] = [];

    constructor(
        private router: Router,
        private roomSocketService: RoomSocketService,
        private userService: UserService,
    ) {}

    ngOnInit(): void {
        const organizerId = this.userService.getUserId();
        const maxPlayers = 4;

        const character: Character = history.state.character;
        if (!character) {
            alert('Character data is missing. Please create a character first.');
            this.router.navigate(['/creation']);
            return;
        }
        this.isAdmin = true;
        this.userService.setAdmin(true);

        const player: Player = {
            id: organizerId,
            name: character.name,
            character: character,
            isAdmin: true,
        };

        this.roomSocketService.createRoom(organizerId, maxPlayers, player);

        this.roomSocketService.onRoomCreated((data) => {
            this.accessCode = data.accessCode;
        });

        this.roomSocketService.onPlayerJoined((data) => {
            this.players.push(data.player);
            this.players.sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0));
        });

        this.roomSocketService.onRoomLocked((data) => {
            console.log(data.message);
        });

        this.roomSocketService.onGameStarted((data) => {
            console.log(history.state.gameMap);
            this.router.navigate(['/game'], {
                state: { character: history.state.character, gameMap: history.state.gameMap },
            });
        });

        this.roomSocketService.onRoomDestroyed((data) => {
            alert(data.message);
            this.router.navigate(['/']);
        });

        this.roomSocketService.onPlayerLeft((data) => {
            this.players = this.players.filter((p) => p.id !== data.playerId);
        });
    }

    ngOnDestroy(): void {
        this.roomSocketService.disconnect();
    }

    lockRoom(): void {
        if (this.isAdmin) {
            this.roomSocketService.lockRoom(this.accessCode);
        }
    }

    startGame(): void {
        if (this.isAdmin) {
            this.roomSocketService.startGame(this.accessCode);
        }
    }

    goBackToMenu(): void {
        this.roomSocketService.disconnect();
        this.router.navigate(['/']);
    }
}
