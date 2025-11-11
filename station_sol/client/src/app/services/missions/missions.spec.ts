import { TestBed } from '@angular/core/testing';
import { MissionsService } from './missions';
import { Requests } from '../requests/requests.service';
import { of, throwError } from 'rxjs';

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
        robot_ids: 'limo3',
      },
    ] as any[];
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
});
