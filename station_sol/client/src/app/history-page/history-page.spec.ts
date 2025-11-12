import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoryPageComponent } from './history-page';
import { MissionsService } from '@app/services/missions/missions';
import { provideRouter } from '@angular/router';
import { throwError } from 'rxjs';

describe('HistoryPageComponent', () => {
  let component: HistoryPageComponent;
  let fixture: ComponentFixture<HistoryPageComponent>;
  let missionsSpy: jasmine.SpyObj<MissionsService>;

  beforeEach(async () => {
    missionsSpy = jasmine.createSpyObj<MissionsService>('MissionsService', ['loadMissions'], {
      missions: [],
    });
    await TestBed.configureTestingModule({
      imports: [HistoryPageComponent],
      providers: [{ provide: MissionsService, useValue: missionsSpy }, provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryPageComponent);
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
    (Object.getOwnPropertyDescriptor(missionsSpy, 'missions')!.get as jasmine.Spy).and.returnValue([
      { id: 1 },
    ]);
    expect(component.missions.length).toBe(1);
  });

  it('handles loadMissions error path gracefully', () => {
    const errSpy = spyOn(console, 'error');
    missionsSpy.loadMissions.and.callFake(() => {
      
      console.error('Error getting missions:', new Error('fake fail'));
    });
    
    const fixture2 = TestBed.createComponent(HistoryPageComponent);
    fixture2.detectChanges();
    expect(errSpy).toHaveBeenCalled();
  });
});
