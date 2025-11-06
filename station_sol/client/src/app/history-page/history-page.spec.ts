import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoryPage } from './history-page';
import { Missions } from '@app/services/missions/missions';
import { provideRouter } from '@angular/router';

describe('HistoryPage', () => {
  let component: HistoryPage;
  let fixture: ComponentFixture<HistoryPage>;
  let missionsSpy: jasmine.SpyObj<Missions>;

  beforeEach(async () => {
    missionsSpy = jasmine.createSpyObj<Missions>('Missions', ['loadMissions'], { missions: [] });
    await TestBed.configureTestingModule({
      imports: [HistoryPage],
      providers: [{ provide: Missions, useValue: missionsSpy }, provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadMissions on construction', () => {
    expect(missionsSpy.loadMissions).toHaveBeenCalled();
  });

  it('getter missions should proxy service data', () => {
    (Object.getOwnPropertyDescriptor(missionsSpy, 'missions')!.get as any).and.returnValue([{ id: 1 }]);
    expect(component.missions.length).toBe(1);
  });
});
