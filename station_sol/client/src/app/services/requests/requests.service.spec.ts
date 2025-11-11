import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Requests } from './requests.service';

describe('Requests service', () => {
  let service: Requests;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(Requests);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should GET with correct URL', () => {
    service.get<any>('missions').subscribe();
    const req = httpMock.expectOne((r) => /http:\/\/.*:8000\/missions/.test(r.url));
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should POST with correct URL and body', () => {
    service.post<any>('robots/start', { robot_ids: ['all'] }).subscribe();
    const req = httpMock.expectOne((r) => /http:\/\/.*:8000\/robots\/start/.test(r.url));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ robot_ids: ['all'] });
    req.flush({});
  });

  it('should PUT with correct URL and body', () => {
    service.put<any>('missions/1', { a: 1 }).subscribe();
    const req = httpMock.expectOne((r) => /http:\/\/.*:8000\/missions\/1/.test(r.url));
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ a: 1 });
    req.flush({});
  });

  it('should DELETE with correct URL', () => {
    service.delete<any>('missions/1').subscribe();
    const req = httpMock.expectOne((r) => /http:\/\/.*:8000\/missions\/1/.test(r.url));
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });
});
