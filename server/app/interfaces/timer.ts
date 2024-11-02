export interface Timer {
    countDown: number;
    interval: NodeJS.Timeout | null;
    expirationEvent: string;
}
