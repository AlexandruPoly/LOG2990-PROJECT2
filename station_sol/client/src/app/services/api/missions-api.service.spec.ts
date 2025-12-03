import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MissionsApiService } from './missions-api.service';
import { Requests } from '../requests/requests.service';

describe('MissionsApiService', () => {
  let service: MissionsApiService;
  const requestsSpy = { get: jasmine.createSpy('get').and.returnValue(of([])) };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: Requests, useValue: requestsSpy }, MissionsApiService],
    });
    service = TestBed.inject(MissionsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAll should call requests.get with "missions"', (done) => {
    service.getAll().subscribe((res) => {
      expect(requestsSpy.get).toHaveBeenCalledWith('missions');
      expect(res).toEqual([]);
      done();
    });
  });

  it('getLogs should call requests.get with logs and params', (done) => {
    service.getLogs(5).subscribe(() => {
      expect(requestsSpy.get).toHaveBeenCalledWith('logs', { params: { mission_id: 5 } });
      done();
    });
  });
});
