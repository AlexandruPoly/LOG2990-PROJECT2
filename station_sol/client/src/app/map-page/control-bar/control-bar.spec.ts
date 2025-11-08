import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ControlBarComponent } from '@app/map-page/control-bar/control-bar';
import { Requests } from '@app/services/requests/requests.service';

describe('ControlBar', () => {
  let component: ControlBarComponent;
  let fixture: ComponentFixture<ControlBarComponent>;
  let requestsSpy: jasmine.SpyObj<Requests>;

  beforeEach(async () => {
    requestsSpy = jasmine.createSpyObj<Requests>('Requests', ['post']);

    await TestBed.configureTestingModule({
      imports: [ControlBarComponent],
      providers: [{ provide: Requests, useValue: requestsSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(ControlBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggleStartFinishMission should start then stop and call API', () => {
    requestsSpy.post.and.returnValue(of({} as any));
    expect(component.isRunning).toBeFalse();

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();
    expect(requestsSpy.post).toHaveBeenCalledWith('robots/start', { robot_ids: ['all'] });

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeFalse();
    expect(requestsSpy.post).toHaveBeenCalledWith('robots/stop', { robot_ids: ['all'] });
  });

  it('should revert isRunning on API error when starting', () => {
    requestsSpy.post.and.returnValue(throwError(() => new Error('nope')));
    component.isRunning = false;
    component.toggleStartFinishMission();
    expect(component.isRunning).toBeFalse();
  });
});
