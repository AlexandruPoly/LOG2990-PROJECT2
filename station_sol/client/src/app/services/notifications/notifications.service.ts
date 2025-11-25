import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({ providedIn: 'root' })
export class NotificationsService {

  info(message: string) {
    Swal.fire('Info', message, 'info');
  }

  warning(message: string) {
    Swal.fire('Warning', message, 'warning');
  }

  error(message: string) {
    Swal.fire('Error', message, 'error');
  }
}
