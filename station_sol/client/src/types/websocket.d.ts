/* tslint:disable */
/* eslint-disable */
/**
/* This file was automatically generated from pydantic models by running pydantic2ts.
/* Do not modify it by hand - just update the pydantic models and then re-run the script
*/

export interface LogMessage {
  level: string;
  node: string;
  message: string;
  timestamp: string;
}
export interface MapPayload {
  type: "map_update";
  robot: string;
  width: number;
  height: number;
  resolution: number;
  origin_x: number;
  origin_y: number;
  data: number[][];
}
export interface RobotStatus {
  robot_id: string;
  state: string;
}
