import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpRequest } from '@angular/common/http';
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
    service.get<void>('missions').subscribe();
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/missions/.test(r.url),
    );
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should POST with correct URL and body', () => {
    service.post<void>('robots/start', { robot_ids: ['all'] }).subscribe();
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/robots\/start/.test(r.url),
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ robot_ids: ['all'] });
    req.flush({});
  });

  it('should PUT with correct URL and body', () => {
    service.put<void>('missions/1', { a: 1 }).subscribe();
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/missions\/1/.test(r.url),
    );
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ a: 1 });
    req.flush({});
  });

  it('should DELETE with correct URL', () => {
    service.delete<void>('missions/1').subscribe();
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/missions\/1/.test(r.url),
    );
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('propagates POST error to subscriber', (done) => {
    service.post<void>('robots/start', { robot_ids: ['all'] }).subscribe({
      next: () => fail('Should not succeed'),
      error: (e) => {
        expect(e).toBeTruthy();
        done();
      },
    });
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/robots\/start/.test(r.url),
    );
    req.flush({ message: 'fail' }, { status: 500, statusText: 'Server Error' });
  });

  it('propagates GET error to subscriber', (done) => {
    service.get<void>('missions').subscribe({
      next: () => fail('Should not succeed'),
      error: (e) => {
        expect(e.status).toBe(404);
        done();
      },
    });
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/missions/.test(r.url),
    );
    req.flush({ message: 'not found' }, { status: 404, statusText: 'Not Found' });
  });

  it('forwards params and headers when provided in options for GET', () => {
    service.get<void>('missions', { params: { a: '1' }, headers: { 'X-Test': 'yes' } }).subscribe();
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/missions/.test(r.url),
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('a')).toBe('1');
    expect(req.request.headers.get('X-Test')).toBe('yes');
    req.flush({});
  });

  it('allows delete with options (params)', () => {
    service.delete<void>('missions/1', { params: { dry: true } }).subscribe();
    const req = httpMock.expectOne((r: HttpRequest<unknown>) =>
      /http:\/\/.*:8000\/missions\/1/.test(r.url),
    );
    expect(req.request.method).toBe('DELETE');
    expect(req.request.params.get('dry')).toBe('true');
    req.flush({});
  });
});
