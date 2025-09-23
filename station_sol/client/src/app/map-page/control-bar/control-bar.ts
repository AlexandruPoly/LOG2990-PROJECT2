import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';


@Component({
  selector: 'app-control-bar',
  standalone: true,
  imports: [MatExpansionModule, MatButtonModule, MatIconModule],
  templateUrl: './control-bar.html',
  styleUrls: ['./control-bar.scss']
})
export class ControlBarComponent {
  isRunning = false; // état initial → arrêté

  toggleStartFinishMission() {
    this.isRunning = !this.isRunning;
  }
  identify_2() {
  throw new Error('Method not implemented.');
  }
  identify_1() {
  throw new Error('Method not implemented.');
  }
}
