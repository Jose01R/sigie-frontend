import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-menu',
  template: '<main><h1>Menú principal</h1><a routerLink="/news-create">Crear noticia</a></main>',
})
export class MenuComponent {}
