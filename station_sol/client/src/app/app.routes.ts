import { Routes } from '@angular/router';
import { HistoryPageComponent } from './history-page/history-page';
import { MapPageComponent } from './map-page/map-page';


export const routes: Routes = [
    { path: '', component: MapPageComponent},
    { path: 'history', component: HistoryPageComponent },
    { path: '**', redirectTo: '' }
];
