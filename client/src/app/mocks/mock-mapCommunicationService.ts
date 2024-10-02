import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

export const mockMapCommunicationService = jasmine.createSpyObj<MapCommunicationService>('MapCommunicationService', ['delete', 'toggleVisibility']);

mockMapCommunicationService.delete.and.returnValue(Promise.resolve(null));
mockMapCommunicationService.toggleVisibility.and.returnValue(undefined);
