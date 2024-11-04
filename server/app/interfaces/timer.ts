export interface Timer {
    countDown: number;
    timeStamp: number;
    interval: NodeJS.Timeout | null;
    expirationEvent: string;
}
