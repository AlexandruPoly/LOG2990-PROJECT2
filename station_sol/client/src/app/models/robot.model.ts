import { Timestamp } from "rxjs";

export interface Robot {
  nom: string;
  etat: 'Attente' | 'En mission';
}
