import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  let service: NotificationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [NotificationsService] });
    service = TestBed.inject(NotificationsService);
    spyOn(Swal, 'fire');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('info should call Swal.fire with info', () => {
    service.info('hello');
    expect(Swal.fire).toHaveBeenCalledWith('Info', 'hello', 'info');
  });

  it('warning should call Swal.fire with warning', () => {
    service.warning('warn');
    expect(Swal.fire).toHaveBeenCalledWith('Warning', 'warn', 'warning');
  });

  it('error should call Swal.fire with error', () => {
    service.error('err');
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'err', 'error');
  });
});
