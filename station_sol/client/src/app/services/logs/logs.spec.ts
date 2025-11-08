import { TestBed } from '@angular/core/testing';
import { LogsService } from './logs';
// Note: webSocket is not easily mockable in ES modules without extra tooling;
// we cover creation and safe disconnect behavior here.

describe('LogsService', () => {
  let service: LogsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LogsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('disconnect without connect should not throw', () => {
    expect(() => service.disconnect()).not.toThrow();
  });
});
