import { TestBed } from '@angular/core/testing';
import { ErrorService } from './error.service';

describe('ErrorService', () => {
    let service: ErrorService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(ErrorService);

        service.errorMessage.set(null);
    });

    it('should create', () => {
        expect(service).toBeTruthy();
    });

    it('should set an error message', () => {
        service.showError('test error message');
        expect(service.errorMessage()).toEqual('test error message');
    });

    it('should clear the error message', () => {
        service.showError('test error message');
        service.onClearError();
        expect(service.errorMessage()).toBeNull();
    });
});
