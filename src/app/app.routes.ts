import { Routes } from '@angular/router';
import { AuthComponent } from './auth/auth.component/auth.component';
import { MenuComponent } from './menu.component';
import { NewsCreateComponent } from './news/news-create.component/news-create.component';

export const routes: Routes = [
  { path: '', component: AuthComponent },
  { path: 'menu', component: MenuComponent },
  { path: 'news-create', component: NewsCreateComponent },
  { path: '**', redirectTo: '' },
];
