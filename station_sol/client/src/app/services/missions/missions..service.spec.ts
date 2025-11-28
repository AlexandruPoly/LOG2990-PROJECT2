/*
import { TestBed } from '@angular/core/testing';
import { MissionsService } from './missions.service';
import { Requests } from '../requests/requests.service';
import { of, throwError } from 'rxjs';
import type { WsLogMessage } from 'types/websocket';
import { Mission } from '@app/models/api-types';

describe('MissionsService', () => {
  let service: MissionsService;
  let requestsSpy: jasmine.SpyObj<Requests>;

  beforeEach(() => {
    requestsSpy = jasmine.createSpyObj<Requests>('Requests', ['get', 'post', 'put', 'delete']);
    TestBed.configureTestingModule({
      providers: [{ provide: Requests, useValue: requestsSpy }],
    });
    service = TestBed.inject(MissionsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loadMissions should transform API robots CSV into Robot[]', () => {
    const api = [
      {
        id: 1,
        start_time: 's',
        end_time: null,
        distance: 1,
        is_simulation: true,
        robots: 'limo1, limo2',
      },
      {
        id: 2,
        start_time: 's2',
        end_time: null,
        distance: 2,
        is_simulation: false,
        robots: 'limo3',
      },
    ] as unknown as Mission[];
    requestsSpy.get.and.returnValue(of(api));

    service.loadMissions();

    const missions = service.missions;
    expect(missions.length).toBe(2);
    expect(missions[0].robots.length).toBe(2);
    expect(missions[0].robots[0].robot_id).toBe('limo1');
    expect(missions[1].robots[0].robot_id).toBe('limo3');
  });

  it('loadMissions should handle error path gracefully', () => {
    spyOn(console, 'error');
    requestsSpy.get.and.returnValue(throwError(() => new Error('boom')));
    service.loadMissions();
    expect(console.error).toHaveBeenCalled();
  });

  it('add/remove/update mission should mutate list', () => {
    const initialLen = service.missions.length;
    const m = {
      id: 42,
      start_time: null,
      end_time: null,
      distance: null,
      is_simulation: null,
      robots: [],
    };
    service.addMission(m);
    expect(service.missions.length).toBe(initialLen + 1);

    service.updateMission({ ...m, distance: 10 });
    expect(service.missions.find((x) => x.id === 42)?.distance).toBe(10);

    service.removeMission(42);
    expect(service.missions.find((x) => x.id === 42)).toBeUndefined();
  });

  it('updateMission with unknown id leaves list unchanged', () => {
    const before = [...service.missions];
    service.updateMission({
      id: 999,
      start_time: null,
      end_time: null,
      distance: 0,
      is_simulation: false,
      robots: [],
    });
    expect(service.missions).toEqual(before);
  });

  it('removeMission with unknown id leaves list size unchanged', () => {
    const len = service.missions.length;
    service.removeMission(999);
    expect(service.missions.length).toBe(len);
  });

  it('getMissionLogs returns existing mission logs after successful fetch', () => {
    // Ensure mission exists before calling getMissionLogs
    service.addMission({
      id: 1,
      start_time: null,
      end_time: null,
      distance: null,
      is_simulation: null,
      robots: [],
    });
    const logs = [{ level: 'info', message: 'log1' }] as unknown as WsLogMessage[];
    (requestsSpy.get as jasmine.Spy).and.returnValue(of(logs));
    const returned = service.getMissionLogs(1);
    const mission = service.missions.find((m) => m.id === 1);
    expect(mission).toBeDefined();
    if (mission && mission.logs) {
      expect(returned).toEqual(mission.logs as WsLogMessage[]);
    }
  });

  it('getMissionLogs returns empty array when mission not found', () => {
    (requestsSpy.get as jasmine.Spy).and.returnValue(of([]));
    const result = service.getMissionLogs(12345);
    expect(result).toEqual([]);
  });

  it('getMissionLogs logs error on request failure', () => {
    // Ensure mission exists before calling getMissionLogs
    service.addMission({
      id: 1,
      start_time: null,
      end_time: null,
      distance: null,
      is_simulation: null,
      robots: [],
    });
    spyOn(console, 'error');
    (requestsSpy.get as jasmine.Spy).and.returnValue(throwError(() => new Error('logs fail')));
    const res = service.getMissionLogs(1);
    const mission = service.missions.find((m) => m.id === 1);
    expect(mission).toBeDefined();
    if (mission && mission.logs) {
      expect(res).toEqual(mission.logs as WsLogMessage[]);
    }
    expect(console.error).toHaveBeenCalled();
  });

  it('loadMissions handles irregular CSV formatting', () => {
    const api = [
      {
        id: 10,
        start_time: 's',
        end_time: null,
        distance: 1,
        is_simulation: false,
        robots: '  limo1 , , limo2  , ',
      },
    ] as unknown as Mission[];
    requestsSpy.get.and.returnValue(of(api));
    service.loadMissions();
    const mission = service.missions.find((m) => m.id === 10)!;
    expect(mission.robots.map((r) => r.robot_id)).toEqual(['limo1', 'limo2']);
  });
});
*/
