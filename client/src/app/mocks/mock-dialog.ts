import { MatDialogRef } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';

export const mockDialogRef: Partial<MatDialogRef<unknown>> = {
    close: jasmine.createSpy('close').and.callFake(() => {
        // No-op function to satisfy linter
    }),
    afterClosed: (): Observable<boolean> => of(true),
};
