/* eslint-disable */
type CallbackSignature = (params: any) => {};

export class SocketTestHelper {
    //on ignore les lint car c'est une classe qui permet de tester les services qui utilisent des sockets

    on(event: string, callback: CallbackSignature): void {
        if (!this.callbacks.has(event)) {
            this.callbacks.set(event, []);
        }

        this.callbacks.get(event)!.push(callback);
    }
    emit(event: string, ...params: any): void {
        return;
    }
    disconnect(): void {
        return;
    }
    peerSideEmit(event: string, params?: any) {
        for (const callback of this.callbacks.get(event)!) {
            callback(params);
        }
    }
    private callbacks = new Map<string, CallbackSignature[]>();
}
