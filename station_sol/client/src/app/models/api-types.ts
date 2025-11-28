import type { components } from '../../types/api';

// --- Schemas (Data Models) ---
export type Log = components['schemas']['LogSchema'];
export type MapData = components['schemas']['MapSchema'];
export type Mission = components['schemas']['MissionSchema'];
export type Waypoint = components['schemas']['Waypoint'];
export type Map = components['schemas']['MapSchema'];

// --- Request Bodies ---
export type MultiRobotReq = components['schemas']['MultiRobotRequest'];
export type GoalPoseReq = components['schemas']['GoalPoseRequest'];
export type TrajectoryReq = components['schemas']['TrajectoryRequest'];
export type ReturnToBaseReq = components['schemas']['ReturnToBaseRequest'];

// --- Validation Errors ---
export type HttpValidationError = components['schemas']['HTTPValidationError'];
