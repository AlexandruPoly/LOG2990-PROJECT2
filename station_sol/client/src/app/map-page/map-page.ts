import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from "./moveable/moveable";
import { ControlBarComponent } from './control-bar/control-bar';

@Component({
  selector: 'app-map-page',
  imports: [RouterModule, MoveableComponent, ControlBarComponent],
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss'
})
export class MapPage {

  onPositionChange(pos: { x: number; y: number }) {
    console.log('Nouvelle position : ', pos);
    // ici tu peux mettre à jour ton state ou déclencher une action
  }
  onHideableToggle(direction: 'left' | 'right' | 'reset', moveable: MoveableComponent) {
    const distance = moveable.width * 0.8; // glisse d'environ 80% de sa largeur
    let newX = moveable['x'](); // accéder au signal x

    if (direction === 'left') {
      newX -= distance;
    } else if (direction === 'right') {
      newX += distance;
    } else if (direction === 'reset') {
      newX = 5; // position initiale
    }

    moveable['x'].set(newX); // mettre à jour le signal
  }

  controlsW = 600;
  controlsH = 40;
  infosW = 300;
  infosH = 400;
  logsW = 300;
  logsH = 400;

  get bottomRightX() {
    return window.innerWidth;
  }
  get bottomRightY() {
    return window.innerHeight;
  }
}
