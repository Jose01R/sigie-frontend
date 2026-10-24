import { Routes } from '@angular/router';
import { AuthComponent } from './auth/auth.component/auth.component';
import { MenuComponent } from './menu/menu.component/menu.component';
import { NewsCategoryComponent } from './news-category/news-category.component/news-category.component';
import { NewsCreateComponent } from './news/news-create.component/news-create.component';
import { NewsListComponent } from './news/news-list.component/news-list.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: AuthComponent },
  { path: 'menu', component: MenuComponent, canActivate: [authGuard] },
  { path: 'news-categories', component: NewsCategoryComponent, canActivate: [authGuard] },
  { path: 'news-create', component: NewsCreateComponent, canActivate: [authGuard] },
  { path: 'news', component: NewsListComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
