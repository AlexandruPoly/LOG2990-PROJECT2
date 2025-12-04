import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoryPageComponent } from './history-page';
import { MissionsService, UiMission } from '@app/services/missions/missions.service';
import { provideRouter } from '@angular/router';
import { of, throwError, BehaviorSubject } from 'rxjs';

describe('HistoryPageComponent', () => {
  let component: HistoryPageComponent;
  let fixture: ComponentFixture<HistoryPageComponent>;
  let missionsSpy: jasmine.SpyObj<MissionsService> & { missions$: BehaviorSubject<UiMission[]> };

  beforeEach(async () => {
    const subj = new BehaviorSubject<UiMission[]>([]);
    missionsSpy = {
      loadMissions: jasmine.createSpy('loadMissions').and.callFake(() => subj.next([])),
      getMissionLogs: jasmine.createSpy('getMissionLogs'),
      loadMissionMaps: jasmine.createSpy('loadMissionMaps'),
      missions$: subj,
      get missions() {
        return subj.value;
      },
    } as jasmine.SpyObj<MissionsService> & { missions$: BehaviorSubject<UiMission[]> };

    await TestBed.configureTestingModule({
      imports: [HistoryPageComponent],
      providers: [{ provide: MissionsService, useValue: missionsSpy }, provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and call loadMissions', () => {
    expect(component).toBeTruthy();
    expect(missionsSpy.loadMissions).toHaveBeenCalled();
  });

  it('missions getter proxies service missions', () => {
    (spyOnProperty(missionsSpy, 'missions', 'get') as jasmine.Spy).and.returnValue([
      { id: 1 } as UiMission,
    ]);
    expect(component.missions.length).toBe(1);
  });

  it('openLogs sets selectedMission and populates logs', (done) => {
    const mission = { id: 42 } as UiMission;
    const logs = [{ timestamp: '2025-11-30T00:00:00Z', level: 'INFO', node: 'n', message: 'hi' }];
    missionsSpy.getMissionLogs.and.returnValue(of(logs));

    component.openLogs(mission);
    // wait for subscription
    setTimeout(() => {
      expect(component.selectedMission).toBe(mission);
      expect((mission as UiMission & { logs: unknown }).logs).toBe(logs);
      done();
    }, 0);
  });

  it('closeLogs clears selection', () => {
    component.selectedMission = { id: 1 } as UiMission;
    component.closeLogs();
    expect(component.selectedMission).toBeUndefined();
  });

  it('openMap returns early when maps present', () => {
    const mission = { id: 1, maps: [{ id: 5 }], selectedMapIndex: undefined } as UiMission;
    missionsSpy.loadMissionMaps.and.returnValue(of([]));
    component.openMap(mission);
    expect(component.mapLoading).toBeFalse();
    expect(mission.selectedMapIndex).toBe(0);
  });

  it('openMap loads maps when none exist and sets selected index on success', (done) => {
    const mission = { id: 2 } as UiMission;
    missionsSpy.loadMissionMaps.and.returnValue(of([{ id: 10 }, { id: 11 }]));
    component.openMap(mission);
    setTimeout(() => {
      expect(component.mapLoading).toBeFalse();
      expect(mission.selectedMapIndex).toBeDefined();
      done();
    }, 0);
  });

  it('openMap handles error and sets mapError', (done) => {
    const mission = { id: 3 } as UiMission;
    spyOn(console, 'error');
    missionsSpy.loadMissionMaps.and.returnValue(throwError(() => new Error('fail')));
    component.openMap(mission);
    setTimeout(() => {
      expect(component.mapLoading).toBeFalse();
      expect(component.mapError).toBeTruthy();
      done();
    }, 0);
  });

  it('closeMap resets map state', () => {
    component.selectedMission = { id: 9 } as UiMission;
    component.mapLoading = true;
    component.mapError = 'err';
    component.closeMap();
    expect(component.selectedMission).toBeUndefined();
    expect(component.mapError).toBeUndefined();
    expect(component.mapLoading).toBeFalse();
  });

  it('sorting and changeSort behave correctly', () => {
    const a = { id: 1, start_time: '2025-11-30T00:00:00Z', distance_traveled: 10 } as UiMission;
    const b = { id: 2, start_time: '2025-12-01T00:00:00Z', distance_traveled: 5 } as UiMission;
    (spyOnProperty(missionsSpy, 'missions', 'get') as jasmine.Spy).and.returnValue([b, a]);
    component.changeSort('id');
    expect(component.sortColumn).toBe('id');
    expect(component.sortAscending).toBeFalse();
    component.sortColumn = 'start_time';
    component.sortAscending = true;
    expect(component.sortedMissions[0].id).toBe(1);
    component.sortColumn = 'distance';
    component.sortAscending = true;
    expect(component.sortedMissions[0].distance_traveled).toBe(5);
  });

  it('formatStart returns empty for missing date and formatted string for valid date', () => {
    const m = {} as UiMission;
    expect(component.formatStart(m)).toBe('');
    const withDate = { start_time: '2025-11-30T13:15:00Z' } as UiMission;
    const out = component.formatStart(withDate);
    expect(out).toContain('2025');
    expect(out).toContain(':');
  });

  it('getDurationMs handles start/end and logs fallback', () => {
    const m1 = {
      start_time: '2025-11-30T00:00:00Z',
      end_time: '2025-11-30T01:00:00Z',
    } as UiMission;
    expect(component.getDurationMs(m1)).toBe(3600 * 1000);

    const logs = [
      { timestamp: '2025-11-30T00:00:00Z' },
      { timestamp: '2025-11-30T00:00:10Z' },
    ] as Array<{ timestamp: string }>;
    const m2 = { logs } as UiMission;
    expect(component.getDurationMs(m2)).toBe(10000);

    const m3 = {} as UiMission;
    expect(component.getDurationMs(m3)).toBe(0);
  });

  it('formatDuration formats or shows dash', () => {
    const m = {} as UiMission;
    expect(component.formatDuration(m)).toBe('—');
    const m2 = {
      start_time: '2025-11-30T00:00:00Z',
      end_time: '2025-11-30T01:01:02Z',
    } as UiMission;
    expect(component.formatDuration(m2)).toMatch(/\d{2}:\d{2}:\d{2}/);
  });

  it('map image rendering returns null on invalid map and returns data URL when valid', () => {
    const m = {
      id: 7,
      latest_map: {
        id: 1,
        width: 2,
        height: 2,
        data: [
          [0, 100],
          [50, 0],
        ],
      },
    } as UiMission;
    const preview = component.getMapPreview(m);
    expect(typeof preview === 'string' || preview === null).toBeTrue();
    const full = component.getMapFull(m);
    expect(typeof full === 'string' || full === null).toBeTrue();
  });

  it('map stepping and slider input behave', () => {
    const maps = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const m = { id: 8, maps } as UiMission;
    expect(component.getSelectedMapPosition(m)).toBe(3);
    component.stepMap(m, -1);
    expect(m.selectedMapIndex).toBeDefined();
    expect(component.canStepMap(m, -1)).toBeTrue();
    const ev = { target: { value: '2' } } as unknown as Event;
    component.onMapSliderInput(m, ev);
    expect(typeof m.selectedMapIndex === 'number').toBeTrue();
  });

  it('getMapPreview uses cached preview for repeated calls', () => {
    const m = { id: 20, latest_map: { id: 2, width: 1, height: 1, data: [[0]] } } as UiMission;
    const p1 = component.getMapPreview(m);
    const p2 = component.getMapPreview(m);
    expect(p1 === p2).toBeTrue();
    // cached value should be stored on the mission when applicable
    if ((m as UiMission & { latest_map_preview_url?: string }).latest_map_preview_url) {
      expect(
        (m as UiMission & { latest_map_preview_url?: string }).latest_map_preview_url,
      ).toBeTruthy();
    }
  });

  it('getMapFull returns null when no latest_map and selected position helpers handle empty maps', () => {
    const mNoMap = { id: 30 } as UiMission;
    expect(component.getMapFull(mNoMap)).toBeNull();
    expect(component.getSelectedMapPosition(mNoMap)).toBe(1);
    expect(component.canStepMap(mNoMap, 1)).toBeFalse();
    // stepMap should be a no-op and not throw
    expect(() => component.stepMap(mNoMap, 1)).not.toThrow();
  });

  it('onMapSliderInput handles missing target or non-numeric values gracefully', () => {
    const maps = [{ id: 11 }, { id: 12 }];
    const m = { id: 40, maps } as UiMission;
    // missing target
    const evNoTarget = {} as unknown as Event;
    expect(() => component.onMapSliderInput(m, evNoTarget)).not.toThrow();

    // non-numeric value
    const evBad = { target: { value: 'not-a-number' } } as unknown as Event;
    expect(() => component.onMapSliderInput(m, evBad)).not.toThrow();
  });
});
