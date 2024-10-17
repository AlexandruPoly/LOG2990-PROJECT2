import { TestBed } from '@angular/core/testing';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';
import { LoadingPageComponent } from './loading-page.component';

describe('LoadingPageComponent', () => {
    let component: LoadingPageComponent;
    let loadingPageServiceSpy: jasmine.SpyObj<LoadingPageService>;

    beforeEach(() => {
        const loadingPageServiceMock = jasmine.createSpyObj('LoadingPageService', ['connect', 'disconnect']);

        TestBed.configureTestingModule({
            providers: [LoadingPageComponent, { provide: LoadingPageService, useValue: loadingPageServiceMock }],
        });

        component = TestBed.inject(LoadingPageComponent);
        loadingPageServiceSpy = TestBed.inject(LoadingPageService) as jasmine.SpyObj<LoadingPageService>;
    });

    it('should be created', () => {
        expect(component).toBeTruthy();
    });

    it('should call connect on ngOnInit', () => {
        component.ngOnInit();
        expect(loadingPageServiceSpy.connect).toHaveBeenCalled();
    });

    it('should call disconnect on ngOnDestroy', () => {
        component.ngOnDestroy();
        expect(loadingPageServiceSpy.disconnect).toHaveBeenCalled();
    });
});
