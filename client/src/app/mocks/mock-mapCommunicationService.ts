import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

export const MOCK_MAP_COMMUNICATION_SERVICE = jasmine.createSpyObj<MapCommunicationService>('MapCommunicationService', [
    'delete',
    'toggleVisibility',
]);

MOCK_MAP_COMMUNICATION_SERVICE.delete.and.returnValue(Promise.resolve(null));
MOCK_MAP_COMMUNICATION_SERVICE.toggleVisibility.and.returnValue(undefined);
