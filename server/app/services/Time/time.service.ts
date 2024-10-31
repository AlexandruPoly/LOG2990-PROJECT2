import { Injectable } from '@nestjs/common';

@Injectable()

export class TimeService {
    getCurrentTime(): string {
        const sentTime = new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        });
        return sentTime;
    }
}
