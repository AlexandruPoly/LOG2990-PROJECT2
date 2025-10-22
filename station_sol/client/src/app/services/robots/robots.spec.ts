import { TestBed } from '@angular/core/testing';

import { Robots } from './robots';

describe('Robots', () => {
  let service: Robots;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Robots);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
