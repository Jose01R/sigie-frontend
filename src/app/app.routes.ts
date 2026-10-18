import { Routes } from '@angular/router';
import { AuthComponent } from './auth/auth.component/auth.component';
import { MenuComponent } from './menu.component';

export const routes: Routes = [
  { path: '', component: AuthComponent },
  { path: 'menu', component: MenuComponent },
  { path: '**', redirectTo: '' },
];
