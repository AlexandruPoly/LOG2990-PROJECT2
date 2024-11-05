import { Test, TestingModule } from '@nestjs/testing';
import { TimeService } from './time.service';

describe('TimeService', () => {
    let service: TimeService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [TimeService],
        }).compile();

        service = module.get<TimeService>(TimeService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('getCurrentTime', () => {
        it('should return the current time in "HH:mm:ss" format', () => {
            const mockDate = new Date('2024-11-03T15:04:05');
            jest.spyOn(global, 'Date').mockImplementation(() => mockDate);

            const result = service.getCurrentTime();

            expect(result).toBe('15:04:05');
        });

        it('should return a time in 24-hour "HH:mm:ss" format', () => {
            const result = service.getCurrentTime();
            
            const timeFormat = /^\d{2}:\d{2}:\d{2}$/;  
            expect(result).toMatch(timeFormat);
        });
    });
});
