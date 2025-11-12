import { Pipe, PipeTransform } from '@angular/core';
import { RobotState } from '@app/models/robot.model';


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
    
    const robotState = state as RobotState;
    return this.translations[robotState] || (state as string);
  }
}
