/* tslint:disable */
/* eslint-disable */
/**
/* This file was automatically generated from pydantic models by running pydantic2ts.
/* Do not modify it by hand - just update the pydantic models and then re-run the script
*/

export type RobotState = "waiting" | "in_mission" | "stopped" | "identification" | "in_action";

export interface WsLogMessage {
  level: string;
  node: string;
  message: string;
  timestamp: string;
}
export interface WsMapUpdate {
  type: "map_update";
  robot: string;
  width: number;
  height: number;
  resolution: number;
  origin_x: number;
  origin_y: number;
  data: number[][];
}
export interface WsMessage {
  type: "info" | "warning" | "error";
  content: string;
}
export interface WsRobot {
  robot_id: string;
  name: string;
  distance_traveled: number;
  mission_id: number | null;
  pose: {
    [k: string]: unknown;
  };
  state: RobotState;
  battery_level: number;
  trajectory: {
    [k: string]: unknown;
  }[];
}
export interface WsRobotPose {
  robot: string;
  x: number;
  y: number;
  yaw: number;
}
export interface WsRobotStatus {
  robot_id: string;
  state: RobotState;
  battery_voltage?: number | null;
}
