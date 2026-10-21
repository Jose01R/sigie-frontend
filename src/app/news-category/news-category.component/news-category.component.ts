import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NewsCategoryService } from '../../services/news-category.service';
import { NewsCategoryResumen } from '../../domain/NewsCategoryResumen';

/**
 * Pantalla de gestion de categorias de noticias (UC-A07): listar con su conteo,
 * registrar, renombrar y eliminar. El borrado respeta RN-03 (el backend rechaza
 * con 409 si la categoria tiene noticias asociadas).
 */
@Component({
  selector: 'app-news-category',
  imports: [FormsModule],
  templateUrl: './news-category.component.html',
  styleUrl: './news-category.component.css',
})
export class NewsCategoryComponent implements OnInit {
  private readonly service = inject(NewsCategoryService);

  readonly categories = signal<NewsCategoryResumen[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  newName = '';

  readonly editingId = signal<number | null>(null);
  editName = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.list().subscribe({
      next: categories => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.messageFrom(err, 'No se pudieron cargar las categorías.'));
        this.loading.set(false);
      },
    });
  }

  create(): void {
    const name = this.newName.trim();
    if (!name) {
      this.error.set('El nombre es obligatorio.');
      return;
    }
    this.error.set(null);
    this.service.create(name).subscribe({
      next: () => {
        this.newName = '';
        this.load();
      },
      error: (err: HttpErrorResponse) => this.error.set(this.messageFrom(err, 'No se pudo registrar la categoría.')),
    });
  }

  startEdit(category: NewsCategoryResumen): void {
    this.editingId.set(category.newsCategoryId);
    this.editName = category.name;
    this.error.set(null);
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editName = '';
  }

  saveEdit(id: number): void {
    const name = this.editName.trim();
    if (!name) {
      this.error.set('El nombre es obligatorio.');
      return;
    }
    this.service.rename(id, name).subscribe({
      next: () => {
        this.cancelEdit();
        this.load();
      },
      error: (err: HttpErrorResponse) => this.error.set(this.messageFrom(err, 'No se pudo renombrar la categoría.')),
    });
  }

  remove(category: NewsCategoryResumen): void {
    const confirmed = confirm(`¿Eliminar la categoría "${category.name}"?`);
    if (!confirmed) {
      return;
    }
    this.service.delete(category.newsCategoryId).subscribe({
      next: () => this.load(),
      error: (err: HttpErrorResponse) => this.error.set(this.messageFrom(err, 'No se pudo eliminar la categoría.')),
    });
  }

  // Usa el mensaje del backend (server.error.include-message=always) si viene;
  // si no, un texto por defecto segun la operacion.
  private messageFrom(err: HttpErrorResponse, fallback: string): string {
    const backendMessage = err?.error?.message as string | undefined;
    return backendMessage && backendMessage.trim().length > 0 ? backendMessage : fallback;
  }
}
