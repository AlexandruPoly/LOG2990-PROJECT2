import { Injectable, OnDestroy, signal, computed } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { WsRobot } from "types/websocket"

@Injectable({ providedIn: 'root' })
export class RobotsService implements OnDestroy {
  // 1. Internal State: A Map allows O(1) lookup and prevents duplicates
  private robotsMap = signal<Map<string, WsRobot>>(new Map());

  // 2. Public Selector: Convert Map to Array for easy iteration in templates (@for)
  readonly robots = computed(() => Array.from(this.robotsMap().values()));

  // 3. Subscription management
  private wsSubscription?: Subscription;

  constructor(private robotsSocket: RobotsSocketService) {
    console.log('[RobotsService] Initialized');
  }

  /**
   * Connects to the socket service to start receiving updates.
   * Returns the Observable stream in case the caller needs raw events.
   */
  connect(): Observable<WsRobotStatus> {
    // If we are already subscribed, return the existing connection
    // (or re-call connect on the socket service if that's how your logic works)
    if (this.wsSubscription) {
      return this.robotsSocket.connect();
    }

    const stream$ = this.robotsSocket.connect().pipe(
      tap({
        next: (robot) => this.handleRobotUpdate(robot),
        error: (err) => console.error('[RobotsService] WebSocket error:', err),
        complete: () => console.log('[RobotsService] WebSocket closed'),
      })
    );

    // Subscribe internally so the service maintains state even if no component is subscribed
    this.wsSubscription = stream$.subscribe();

    return stream$;
  }

  /**
   * Helper to update the internal Signal Map immutably.
   * This ensures Angular detects the change and updates the UI.
   */
  private handleRobotUpdate(robot: WsRobot): void {
    if (!robot || !robot.robot_id) return;

    this.robotsMap.update((currentMap) => {
      // Create a shallow copy of the map to trigger immutability
      const newMap = new Map(currentMap);
      newMap.set(robot.robot_id, robot);
      return newMap;
    });
  }

  /**
   * Get a reactive signal for a specific robot by ID.
   * Useful for "Detail View" components.
   */
  getRobotById(id: string) {
    return computed(() => this.robotsMap().get(id));
  }

  /**
   * Clean up the internal subscription.
   */
  disconnect(): void {
    if (this.wsSubscription) {
      this.wsSubscription.unsubscribe();
      this.wsSubscription = undefined;
    }
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}