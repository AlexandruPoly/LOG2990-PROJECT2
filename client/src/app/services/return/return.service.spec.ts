import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ReturnService } from './return.service';

describe('ReturnService', () => {
    let service: ReturnService;
    let mockRouter: jasmine.SpyObj<Router>;

    beforeEach(() => {
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);
        TestBed.configureTestingModule({
            providers: [{ provide: Router, useValue: mockRouter }],
        });
        service = TestBed.inject(ReturnService);
    });

    it('should create', () => {
        expect(service).toBeTruthy();
    });

    it('should go back to the menu', () => {
        service.goBackToMenu();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    });

    it('should go back to the admin page', () => {
        service.goBackToAdmin();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });
    it('should go back to the join page', () => {
        service.goBackToJoin();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/join']);
    });
});
