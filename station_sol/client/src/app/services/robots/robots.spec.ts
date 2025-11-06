import { TestBed } from '@angular/core/testing';
import { RobotsService } from './robots';
// Note: webSocket is not easily mockable in ES modules without extra tooling;
// we cover creation here.

describe('RobotsService', () => {
  let service: RobotsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RobotsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // Additional behavior is covered indirectly in MapPage tests.
});
