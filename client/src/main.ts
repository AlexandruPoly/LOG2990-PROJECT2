import { provideHttpClient } from '@angular/common/http';
import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { Routes, provideRouter } from '@angular/router';
import { AdminPageComponent } from '@app/pages/admin-page/admin-page.component';
import { AppComponent } from '@app/pages/app/app.component';
import { CreationPageComponent } from '@app/pages/creation-page/creation-page.component';
import { EditionPageComponent } from '@app/pages/edition-page/edition-page.component';
import { GamePageComponent } from '@app/pages/game-page/game-page.component';
import { InitialPageComponent } from '@app/pages/initial-page/initial-page.component';
import { JoinPageComponent } from '@app/pages/join-page/join-page.component';
import { LoadingPageComponent } from '@app/pages/loading-page/loading-page.component';
import { StatsPageComponent } from '@app/pages/stats-page/stats-page.component';
import { ConstRoutes } from './const/const-router';
import { environment } from './environments/environment';

if (environment.production) {
    enableProdMode();
}

const routes: Routes = [
    { path: '', redirectTo: ConstRoutes.Home, pathMatch: 'full' },
    { path: 'home', component: InitialPageComponent },
    { path: 'edition', component: EditionPageComponent },
    { path: 'creation', component: CreationPageComponent },
    { path: 'admin', component: AdminPageComponent },
    { path: 'loading', component: LoadingPageComponent },
    { path: 'game', component: GamePageComponent },
    { path: 'join', component: JoinPageComponent },
    { path: 'stats', component: StatsPageComponent },
    { path: '**', redirectTo: ConstRoutes.Home },
];

bootstrapApplication(AppComponent, {
    providers: [provideHttpClient(), provideRouter(routes), provideAnimations()],
});
