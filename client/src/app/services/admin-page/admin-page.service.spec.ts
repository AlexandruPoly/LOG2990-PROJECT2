import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import {  } from '@app/mocks/mock-games';
import { AdminPageService } from './admin-page.service';

describe('AdminPageService', () => {
    let service: AdminPageService;
    let mockDialog: jasmine.SpyObj<MatDialog>;
    let mockRouter: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [MatDialogModule],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: Router, useValue: mockRouter },
            ],
        }).compileComponents();
        
        service = TestBed.inject(AdminPageService);
    });

    it('should create the service', () => {   
        expect(service).toBeTruthy();
    });

    it('should create a new game', () => {
        const mockDialogRef = {
            afterClosed: () =>
                of({ mapSize: '15', gameMode: 'Capture de drapeau' }),
        } as MatDialogRef<unknown>;

        mockDialog.open.and.returnValue(mockDialogRef);
        
        service.createNewGame();

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/edition'], {
            state: jasmine.objectContaining({
                gameMap: jasmine.objectContaining({
                    mapSize: 15,
                    gameMode: 'Capture de drapeau',
                    mapGrid: jasmine.any(Array),
                }),
            }),
        });
    });
});