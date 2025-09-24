import { Routes } from '@angular/router';
import { HistoryPage } from './history-page/history-page';
import { MapPage } from './map-page/map-page';


export const routes: Routes = [
    { path: '', component: MapPage},
    { path: 'history', component: HistoryPage },
    { path: '**', redirectTo: '' }
];
