import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NewsCategoryService } from '../../services/news-category.service';
import { UiStateService } from '../../services/ui-state.service';
import { NewsCategoryResumen } from '../../domain/NewsCategoryResumen';
import { AdminHeaderComponent } from '../../shared/admin-header/admin-header.component';

/**
 * Pantalla de gestion de categorias de noticias (UC-A07): listar con su conteo,
 * registrar, renombrar y eliminar. El borrado respeta RN-03 (el backend rechaza
 * con 409 si la categoria tiene noticias asociadas). Bilingue y con modo oscuro
 * mediante UiStateService.
 */
@Component({
  selector: 'app-news-category',
  imports: [FormsModule, RouterLink, AdminHeaderComponent],
  templateUrl: './news-category.component.html',
  styleUrl: './news-category.component.css',
})
export class NewsCategoryComponent implements OnInit {
  private readonly service = inject(NewsCategoryService);
  private readonly ui = inject(UiStateService);

  readonly t = computed(() => (this.ui.language() === 'es' ? CATEGORY_TEXT.es : CATEGORY_TEXT.en));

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
        this.error.set(this.messageFrom(err, this.t().loadError));
        this.loading.set(false);
      },
    });
  }

  create(): void {
    const name = this.newName.trim();
    if (!name) {
      this.error.set(this.t().nameRequired);
      return;
    }
    this.error.set(null);
    this.service.create(name).subscribe({
      next: () => {
        this.newName = '';
        this.load();
      },
      error: (err: HttpErrorResponse) => this.error.set(this.messageFrom(err, this.t().createError)),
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
      this.error.set(this.t().nameRequired);
      return;
    }
    this.service.rename(id, name).subscribe({
      next: () => {
        this.cancelEdit();
        this.load();
      },
      error: (err: HttpErrorResponse) => this.error.set(this.messageFrom(err, this.t().renameError)),
    });
  }

  remove(category: NewsCategoryResumen): void {
    const confirmed = confirm(this.t().confirmDelete(category.name));
    if (!confirmed) {
      return;
    }
    this.service.delete(category.newsCategoryId).subscribe({
      next: () => this.load(),
      error: (err: HttpErrorResponse) => this.error.set(this.messageFrom(err, this.t().deleteError)),
    });
  }

  // Usa el mensaje del backend (server.error.include-message=always) si viene;
  // si no, un texto por defecto segun la operacion.
  private messageFrom(err: HttpErrorResponse, fallback: string): string {
    const backendMessage = err?.error?.message as string | undefined;
    return backendMessage && backendMessage.trim().length > 0 ? backendMessage : fallback;
  }
}

const CATEGORY_TEXT = {
  es: {
    back: '← Volver al menú',
    title: 'Categorías de noticias',
    intro: 'Registre, renombre o elimine las categorías. Una categoría con noticias asociadas no puede eliminarse.',
    newLabel: 'Nueva categoría',
    newPlaceholder: 'Nombre de la categoría',
    register: 'Registrar',
    loading: 'Cargando…',
    colName: 'Categoría',
    colCount: 'Noticias',
    colActions: 'Acciones',
    save: 'Guardar',
    cancel: 'Cancelar',
    rename: 'Renombrar',
    delete: 'Eliminar',
    empty: 'No hay categorías registradas.',
    nameRequired: 'El nombre es obligatorio.',
    loadError: 'No se pudieron cargar las categorías.',
    createError: 'No se pudo registrar la categoría.',
    renameError: 'No se pudo renombrar la categoría.',
    deleteError: 'No se pudo eliminar la categoría.',
    confirmDelete: (name: string) => `¿Eliminar la categoría "${name}"?`,
  },
  en: {
    back: '← Back to menu',
    title: 'News categories',
    intro: 'Create, rename or delete categories. A category with associated news cannot be deleted.',
    newLabel: 'New category',
    newPlaceholder: 'Category name',
    register: 'Create',
    loading: 'Loading…',
    colName: 'Category',
    colCount: 'News',
    colActions: 'Actions',
    save: 'Save',
    cancel: 'Cancel',
    rename: 'Rename',
    delete: 'Delete',
    empty: 'No categories yet.',
    nameRequired: 'The name is required.',
    loadError: 'Categories could not be loaded.',
    createError: 'The category could not be created.',
    renameError: 'The category could not be renamed.',
    deleteError: 'The category could not be deleted.',
    confirmDelete: (name: string) => `Delete the category "${name}"?`,
  },
} as const;
