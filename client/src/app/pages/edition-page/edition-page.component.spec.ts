// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { EditionPageComponent } from './edition-page.component';

// describe('EditionPageComponent', () => {
//     let component: EditionPageComponent;
//     let fixture: ComponentFixture<EditionPageComponent>;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             imports: [EditionPageComponent],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(EditionPageComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });
// });
// it('should navigate back to the main menu when goBackToAdmin is called', () => {
//     const req = httpTestingController.expectOne('http://localhost:3000/api/games');
//     expect(req.request.method).toBe('GET');
//     req.flush({});

//     const routerSpy = spyOn(router, 'navigate');

//     component.goBackToAdmin();

//     expect(routerSpy).toHaveBeenCalledWith(['/admin']);
// });
