import { Robot } from "./robot.model";

export interface Mission {
    id: number;
    time: Date;
    duration: number; // in minutes
    robots: Robot[];
    distance: number; // in meters
    logs: string;
}
