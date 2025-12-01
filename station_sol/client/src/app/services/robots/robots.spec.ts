// import { TestBed } from '@angular/core/testing';
// import { RobotsService } from './robots';
// import { WebSocketManagerService } from '@app/services/websocket/websocket-manager.service';
// import { Subject } from 'rxjs';
// import { RobotState, Robot } from '@app/models/robot.model';
// import { WsRobotStatus } from 'types/websocket';

// class MockWsManager {
//   subj = new Subject<Robot>();
//   connect<T>() {
//     return this.subj as unknown as Subject<T>;
//   }
// }

// describe('RobotsService', () => {
//   let service: RobotsService;

//   let ws: MockWsManager;

//   beforeEach(() => {
//     ws = new MockWsManager();
//     TestBed.configureTestingModule({
//       providers: [{ provide: WebSocketManagerService, useValue: ws }],
//     });
//     service = TestBed.inject(RobotsService);
//   });

//   it('should be created', () => {
//     expect(service).toBeTruthy();
//   });

//   it('assigns limo1 and limo2 robots into array via tap', () => {
//     const r1: Robot = { robot_id: 'limo1', state: RobotState.Waiting };
//     const r2: Robot = { robot_id: 'limo2', state: RobotState.InMission };
//     const received: WsRobotStatus[] = [];
//     service.connect().subscribe((r) => received.push(r));
//     ws.subj.next(r1);
//     ws.subj.next(r2);
//     expect(service.robots[0]).toEqual(r1);
//     expect(service.robots[1]).toEqual(r2);
//     expect(received.length).toBe(2);
//   });

//   it('ignores robot with unknown id', () => {
//     const other: Robot = { robot_id: 'other', state: RobotState.Waiting };
//     service.connect().subscribe();
//     ws.subj.next(other);
//     expect(service.robots[0]).toBeUndefined();
//     expect(service.robots[1]).toBeUndefined();
//   });

//   it('logs error without modifying array when stream errors', () => {
//     const errorSpy = spyOn(console, 'error');
//     service.connect().subscribe({ error: () => {} });
//     ws.subj.error(new Error('ws boom'));
//     expect(errorSpy).toHaveBeenCalled();
//     expect(service.robots.length).toBe(0);
//   });

//   it('logs completion on stream complete', () => {
//     const completeSpy = spyOn(console, 'log');
//     service.connect().subscribe();
//     ws.subj.complete();
//     expect(completeSpy).toHaveBeenCalledWith('[RobotsService] WebSocket closed');
//   });

//   it('ngOnDestroy triggers disconnect without error', () => {
//     const connectSpy = spyOn(service, 'connect').and.callThrough();
//     service.connect().subscribe();
//     service.ngOnDestroy();
//     expect(connectSpy).toHaveBeenCalled();
//   });
// });
