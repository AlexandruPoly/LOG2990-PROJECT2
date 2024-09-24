// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { provideRouter, Router } from '@angular/router';
// import { CreationPageComponent } from './creation-page.component';

// describe('CreationPageComponent', () => {
//     let component: CreationPageComponent;
//     let fixture: ComponentFixture<CreationPageComponent>;
//     let router: Router;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             imports: [CreationPageComponent],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(CreationPageComponent);
//         component = fixture.componentInstance;
//         router = TestBed.inject(Router);

//         fixture.detectChanges();
//     });

//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should have a selectedmap property', () => {
//         expect(component.selectedmap).toBeDefined();
//     });

//     it('should have a showErrorBox property', () => {
//         expect(component.showErrorBox).toBeDefined();
//     });

//     it('should have an errorMessage property', () => {
//         expect(component.errorMessage).toBeDefined();
//     });

//     it('should have a chooseCharacter method', () => {
//         expect(component.chooseCharacter).toBeDefined();
//     });

//     it('should have an onMapSelected method', () => {
//         expect(component.onMapSelected).toBeDefined();
//     });

//     it('should set showErrorBox to true if no map is selected', () => {
//         component.chooseCharacter();
//         expect(component.showErrorBox).toBeTrue();
//     });

//     it('should have a onClearError method', () => {
//         expect(component.onClearError).toBeDefined();
//     });

//     it('should have a goBackToMenu method', () => {
//         expect(component.goBackToMenu).toBeDefined();
//     });

//     it('should navigate to the loading page if a map is selected', () => {
//         // component.selectedmap = { _id: "1", mapName: 'Test Map', mapImage: 'test.jpg' };
//         spyOn(router, 'navigate');

//         component.chooseCharacter();
//         expect(router.navigate).toHaveBeenCalled();
//     });

//     it('should set selectedmap when onMapSelected is called', () => {
//         // const map = { id: 1, mapName: 'Test Map', mapImage: 'test.jpg' };
//         // component.onMapSelected(map);
//         // expect(component.selectedmap).toEqual(map);
//     });

//     it('should clear the error box when onClearError is called', () => {
//         component.showErrorBox = true;
//         component.onClearError();
//         expect(component.showErrorBox).toBeFalse();
//     });

//     it('should navigate to the main menu when goBackToMenu is called', () => {
//         spyOn(router, 'navigate');
//         component.goBackToMenu();
//         expect(router.navigate).toHaveBeenCalled();
//     });

//     it('should open the character creation dialog when chooseCharacter is called', () => {
//         spyOn(component.dialog, 'open');
//         component.chooseCharacter();
//         expect(component.dialog.open).toHaveBeenCalled();
//     });

//     it('should set showErrorBox to true if no map is selected', () => {
//         component.chooseCharacter();
//         expect(component.showErrorBox).toBeTrue();
//     });
    
// });

