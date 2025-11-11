import { Pipe, PipeTransform } from '@angular/core';
import { RobotState } from '@app/models/robot.model';

/**
 * Transforms robot state enum values to French translations
 *
 * @example
 * {{ robot.state | robotState }}
 * // Output: "En attente" for RobotState.Waiting
 */
@Pipe({
  name: 'robotState',
  standalone: true,
})
export class RobotStatePipe implements PipeTransform {
  private readonly translations: Record<RobotState, string> = {
    [RobotState.Waiting]: 'En attente',
    [RobotState.InMission]: 'En mission',
    [RobotState.Stopped]: 'Arrêté',
    [RobotState.Identification]: "S'identifie",
    [RobotState.InAction]: 'En action',
  };

  transform(state: RobotState | string): string {
    // Handle both enum and string values
    const robotState = state as RobotState;
    return this.translations[robotState] || (state as string);
  }
}
