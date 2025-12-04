import { TestBed } from '@angular/core/testing';
import { MissionsService, UiMission } from './missions.service';
import { MissionsApiService } from '../api/missions-api.service';
import { of, throwError, BehaviorSubject } from 'rxjs';
import { Mission as ApiMission, Log, Map } from '@app/models/api-types';

describe('MissionsService', () => {
  let service: MissionsService;
  let apiSpy: jasmine.SpyObj<MissionsApiService>;

  beforeEach(() => {
    apiSpy = jasmine.createSpyObj<MissionsApiService>('MissionsApiService', [
      'getAll',
      'getLogs',
      'getMaps',
    ]);
    apiSpy.getAll.and.returnValue(of([]));
    apiSpy.getMaps.and.returnValue(of([]));
    apiSpy.getLogs.and.returnValue(of([]));
    TestBed.configureTestingModule({
      providers: [{ provide: MissionsApiService, useValue: apiSpy }],
    });
    service = TestBed.inject(MissionsService);
  });

  it('should be created and call loadMissions', () => {
    expect(service).toBeTruthy();
  });

  it('loadMissions processes missions and fetches maps/logs', (done) => {
    const apiResp = [
      {
        id: 1,
        start_time: 's1',
        end_time: null,
        distance_traveled: 1,
        is_simulation: false,
        robot1_name: 'r1',
      },
    ];
    apiSpy.getAll.and.returnValue(of(apiResp as ApiMission[]));
    apiSpy.getMaps.and.returnValue(of([{ id: 100 }] as Map[]));
    apiSpy.getLogs.and.returnValue(
      of([{ id: 1, timestamp: 't', level: 'INFO', node: 'n', message: 'm' }] as Log[]),
    );

    service.loadMissions();

    // missionsSubject is updated asynchronously after inner subscribes
    setTimeout(() => {
      const missions = service.missions;
      expect(missions.length).toBe(1);
      expect(missions[0].latest_map).toBeDefined();
      expect(apiSpy.getMaps).toHaveBeenCalledWith(1);
      expect(apiSpy.getLogs).toHaveBeenCalledWith(1);
      done();
    }, 0);
  });

  it('loadMissions handles API error gracefully', () => {
    spyOn(console, 'error');
    apiSpy.getAll.and.returnValue(throwError(() => new Error('nope')));
    service.loadMissions();
    expect(console.error).toHaveBeenCalled();
  });

  it('add/remove/update mission should mutate list appropriately', () => {
    const m: UiMission = { id: 42 } as UiMission;
    const before = service.missions.length;
    service.addMission(m);
    expect(service.missions.length).toBe(before + 1);

    service.updateMission({ ...m, distance_traveled: 10 } as UiMission);
    expect(service.missions.find((x) => x.id === 42)?.distance_traveled).toBe(10);

    service.removeMission(42);
    expect(service.missions.find((x) => x.id === 42)).toBeUndefined();
  });

  it('updateMission with unknown id leaves list unchanged', () => {
    const snap = [...service.missions];
    service.updateMission({ id: 999 } as UiMission);
    expect(service.missions).toEqual(snap);
  });

  it('getMissionLogs maps API logs and updates subject', (done) => {
    service.addMission({ id: 7 } as UiMission);
    // missionsSubject must contain the mission so updateLocalMissionLogs can find it
    (service as unknown as { missionsSubject: BehaviorSubject<UiMission[]> }).missionsSubject.next(
      service.missions,
    );
    const logs: Log[] = [{ id: 2, timestamp: 'x', level: 'WARN', node: 'n', message: 'hi' }];
    apiSpy.getLogs.and.returnValue(of(logs));

    service.getMissionLogs(7).subscribe((res) => {
      expect(res.length).toBe(1);
      const m = (
        service as unknown as { missionsSubject: BehaviorSubject<UiMission[]> }
      ).missionsSubject.value.find((x: UiMission) => x.id === 7)!;
      expect(m.logs).toBeDefined();
      done();
    });
  });

  it('getMissionLogs returns empty when no mission exists', (done) => {
    apiSpy.getLogs.and.returnValue(of([]));
    service.getMissionLogs(999).subscribe((res) => {
      expect(res).toEqual([]);
      done();
    });
  });

  it('loadMissionMaps returns empty when mission not found', (done) => {
    service.loadMissionMaps(123).subscribe((maps) => {
      expect(maps).toEqual([]);
      done();
    });
  });

  it('loadMissionMaps returns cached maps when present', (done) => {
    const m: UiMission = { id: 55, maps: [{ id: 10 } as Map] } as UiMission;
    service.addMission(m);
    service.loadMissionMaps(55).subscribe((maps) => {
      expect(maps.length).toBe(1);
      done();
    });
  });

  it('loadMissionMaps fetches, sorts and updates mission maps', (done) => {
    const m: UiMission = { id: 66 } as UiMission;
    service.addMission(m);
    apiSpy.getMaps.and.returnValue(of([{ id: 3 } as Map, { id: 1 } as Map]));

    service.loadMissionMaps(66).subscribe((maps) => {
      expect(maps.map((x) => x.id)).toEqual([1, 3]);
      const found = service.missions.find((x) => x.id === 66)!;
      expect(found.maps).toBeDefined();
      expect(found.latest_map).toBeDefined();
      done();
    });
  });

  it('loadMissions filters out invalid missions and still processes valid ones', (done) => {
    const apiResp = [
      { id: 'not-a-number' as unknown as number },
      {
        id: 2,
        start_time: 's2',
        end_time: null,
        distance_traveled: 0,
        is_simulation: false,
        robot1_name: 'r2',
      },
    ];
    apiSpy.getAll.and.returnValue(of(apiResp as unknown as ApiMission[]));
    apiSpy.getMaps.and.returnValue(of([]));
    apiSpy.getLogs.and.returnValue(of([]));

    service.loadMissions();
    setTimeout(() => {
      const missions = service.missions;
      expect(missions.find((m) => m.id === 2)).toBeDefined();
      expect(
        missions.find((m) => typeof (m as unknown as { id: unknown }).id !== 'number'),
      ).toBeUndefined();
      done();
    }, 0);
  });

  it('loadMissions handles getMaps error per-mission and logs it', (done) => {
    const apiResp = [{ id: 3, start_time: 's3', distance_traveled: 0 }] as unknown as ApiMission[];
    apiSpy.getAll.and.returnValue(of(apiResp));
    // make getMaps throw for this mission
    apiSpy.getMaps.and.returnValue(throwError(() => new Error('map-fail')));
    spyOn(console, 'error');

    service.loadMissions();
    setTimeout(() => {
      expect(console.error).toHaveBeenCalled();
      // missions should still be published even if maps failed
      expect(service.missions.find((m) => m.id === 3)).toBeDefined();
      done();
    }, 0);
  });
});
