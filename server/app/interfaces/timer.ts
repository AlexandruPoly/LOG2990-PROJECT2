export interface Timer {
    countDown: number;
    turnTimeStamp: number;
    interval: NodeJS.Timeout | null;
    expirationEvent: string;
}
