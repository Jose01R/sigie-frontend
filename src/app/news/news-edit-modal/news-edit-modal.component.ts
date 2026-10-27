import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  computed,
  signal,
} from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { News } from '../../domain/News';
import { NewsCategory } from '../../domain/NewsCategory';
import { NewsListItem } from '../../domain/NewsListItem';
import { UniversityBranch } from '../../domain/UniversityBranch';
import { NewsService } from '../../services/news.service';
import { NewsCategoryService } from '../../services/news-category.service';
import { UniversityBranchService } from '../../services/university-branch.service';
import { UiStateService } from '../../services/ui-state.service';

/**
 * Modal y formulario reactivo para la modificacion integral de una noticia (UC-A04).
 * Precarga datos por ID, actualiza titulo, contenido, categorias, recintos y fechas.
 * Valida en cliente el tamano maximo de imagen segun el parametro institucional S4 (5 MB).
 */
@Component({
  selector: 'app-news-edit-modal',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './news-edit-modal.component.html',
  styleUrl: './news-edit-modal.component.css',
})
export class NewsEditModalComponent implements OnInit, OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly newsService = inject(NewsService);
  private readonly categoryService = inject(NewsCategoryService);
  private readonly branchService = inject(UniversityBranchService);
  private readonly ui = inject(UiStateService);

  @Input() newsId: number | null = null;
  @Input() isOpen = false;

  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<NewsListItem>();

  // Limite institucional del parametro NEWS_IMAGE_MAX_SIZE_MB (S4): 5 MB
  readonly MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

  readonly t = computed(() => (this.ui.language() === 'es' ? EDIT_TEXT.es : EDIT_TEXT.en));

  readonly editForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    content: ['', [Validators.required]],
    publicationDate: ['', [Validators.required]],
    expirationDate: ['', [Validators.required]],
    visible: [true],
  });

  readonly availableCategories = signal<NewsCategory[]>([]);
  readonly availableBranches = signal<UniversityBranch[]>([]);
  readonly selectedCategories = signal<NewsCategory[]>([]);
  readonly selectedBranches = signal<UniversityBranch[]>([]);

  readonly currentImage = signal<string | null>(null);
  readonly selectedImageFile = signal<File | null>(null);
  readonly imageError = signal<string | null>(null);

  readonly loading = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  selectedCategoryInput = '';
  selectedBranchInput = '';

  ngOnInit(): void {
    this.loadCatalogs();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen && this.newsId) {
      this.openAndPreload();
    } else if (changes['newsId'] && this.isOpen && this.newsId) {
      this.openAndPreload();
    }
  }

  private loadCatalogs(): void {
    if (this.availableCategories().length === 0) {
      this.categoryService.findAll().subscribe({
        next: res => this.availableCategories.set(res.body ?? []),
        error: () => {},
      });
    }

    if (this.availableBranches().length === 0) {
      this.branchService.findAll().subscribe({
        next: res => this.availableBranches.set(res.body ?? []),
        error: () => {},
      });
    }
  }

  private openAndPreload(): void {
    if (!this.newsId) return;
    this.loading.set(true);
    this.errorMessage.set(null);
    this.imageError.set(null);
    this.selectedImageFile.set(null);
    this.selectedCategoryInput = '';
    this.selectedBranchInput = '';

    this.loadCatalogs();

    this.newsService.getNewsById(this.newsId).subscribe({
      next: (item: NewsListItem) => {
        this.editForm.patchValue({
          title: item.title,
          content: item.content ?? '',
          publicationDate: item.publicationDate,
          expirationDate: item.expirationDate ?? '',
          visible: item.visible,
        });

        this.currentImage.set(item.image ?? null);

        // Mapear nombres de categorias a objetos de catalogo
        const allCats = this.availableCategories();
        const matchedCats: NewsCategory[] = item.categories.map(name => {
          const found = allCats.find(c => c.name.toLowerCase() === name.toLowerCase());
          return found ?? new NewsCategory(name);
        });
        this.selectedCategories.set(matchedCats);

        // Mapear nombres de recintos a objetos de catalogo
        const allBranches = this.availableBranches();
        const matchedBranches: UniversityBranch[] = item.universityBranches.map(name => {
          const found = allBranches.find(b => b.name.toLowerCase() === name.toLowerCase());
          return found ?? new UniversityBranch(name);
        });
        this.selectedBranches.set(matchedBranches);

        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(this.messageFrom(err, this.t().loadError));
      },
    });
  }

  addCategory(): void {
    const name = this.selectedCategoryInput.trim();
    if (!name) return;
    const exists = this.selectedCategories().some(c => c.name.toLowerCase() === name.toLowerCase());
    if (!exists) {
      const found = this.availableCategories().find(c => c.name.toLowerCase() === name.toLowerCase());
      this.selectedCategories.update(list => [...list, found ?? new NewsCategory(name)]);
    }
    this.selectedCategoryInput = '';
  }

  removeCategory(category: NewsCategory): void {
    this.selectedCategories.update(list => list.filter(c => c.name !== category.name));
  }

  addBranch(): void {
    const name = this.selectedBranchInput.trim();
    if (!name) return;
    const exists = this.selectedBranches().some(b => b.name.toLowerCase() === name.toLowerCase());
    if (!exists) {
      const found = this.availableBranches().find(b => b.name.toLowerCase() === name.toLowerCase());
      this.selectedBranches.update(list => [...list, found ?? new UniversityBranch(name)]);
    }
    this.selectedBranchInput = '';
  }

  removeBranch(branch: UniversityBranch): void {
    this.selectedBranches.update(list => list.filter(b => b.name !== branch.name));
  }

  onImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.imageError.set(null);

    if (!file) {
      this.selectedImageFile.set(null);
      return;
    }

    // Validacion de tamano en el cliente segun parametro S4 (NEWS_IMAGE_MAX_SIZE_MB)
    if (file.size > this.MAX_IMAGE_SIZE_BYTES) {
      this.imageError.set(this.t().imageSizeError);
      this.selectedImageFile.set(null);
      input.value = '';
      return;
    }

    this.selectedImageFile.set(file);
  }

  save(): void {
    if (this.submitting() || this.loading() || !this.newsId) return;

    this.errorMessage.set(null);

    if (this.editForm.invalid) {
      this.errorMessage.set(this.t().emptyFields);
      return;
    }

    const { title, content, publicationDate, expirationDate, visible } = this.editForm.value;

    if (!title?.trim() || !content?.trim() || !publicationDate || !expirationDate) {
      this.errorMessage.set(this.t().emptyFields);
      return;
    }

    if (expirationDate < publicationDate) {
      this.errorMessage.set(this.t().invalidDates);
      return;
    }

    if (this.selectedCategories().length === 0) {
      this.errorMessage.set(this.t().missingCategory);
      return;
    }

    if (this.selectedBranches().length === 0) {
      this.errorMessage.set(this.t().missingBranch);
      return;
    }

    if (this.imageError()) {
      return;
    }

    const newsData = new News(
      title.trim(),
      content.trim(),
      publicationDate,
      Boolean(visible),
      expirationDate,
      this.selectedCategories(),
      this.selectedBranches(),
    );
    newsData.newsId = this.newsId;

    this.submitting.set(true);
    this.newsService.updateNews(this.newsId, newsData, this.selectedImageFile()).subscribe({
      next: res => {
        this.submitting.set(false);
        const updated = res.body;
        if (updated) {
          this.saved.emit(updated);
        }
        this.close();
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.errorMessage.set(this.messageFrom(err, this.t().updateError));
      },
    });
  }

  close(): void {
    this.closed.emit();
  }

  private messageFrom(err: HttpErrorResponse, fallback: string): string {
    const backendMessage = err?.error?.message as string | undefined;
    return backendMessage && backendMessage.trim().length > 0 ? backendMessage : fallback;
  }
}

const EDIT_TEXT = {
  es: {
    modalTitle: 'Modificar noticia',
    modalIntro: 'Actualice los datos generales, categorías, recintos o fechas de la noticia.',
    titleLabel: 'Título',
    contentLabel: 'Contenido',
    pubDateLabel: 'Fecha de publicación',
    expDateLabel: 'Fecha de vencimiento',
    visibleLabel: 'Noticia visible',
    categoriesLegend: 'Categorías',
    categoriesPlaceholder: 'Seleccione una categoría',
    branchesLegend: 'Recintos universitarios',
    branchesPlaceholder: 'Seleccione un recinto',
    addBtn: 'Agregar',
    removeBtn: 'Quitar',
    imageLabel: 'Imagen',
    currentImageLabel: 'Imagen actual:',
    imageHint: 'Formatos soportados: JPG, PNG, WEBP. Tamaño máximo: 5 MB (S4).',
    imageSizeError: 'La imagen seleccionada supera el límite máximo permitido de 5 MB (parámetro S4).',
    cancelBtn: 'Cancelar',
    saveBtn: 'Guardar cambios',
    savingBtn: 'Guardando…',
    loading: 'Cargando datos de la noticia…',
    emptyFields: 'Complete el título, contenido y ambas fechas.',
    invalidDates: 'La fecha de vencimiento no puede ser anterior a la de publicación.',
    missingCategory: 'Debe asociar al menos una categoría.',
    missingBranch: 'Debe asociar al menos un recinto universitario.',
    loadError: 'No se pudo cargar la noticia para edición.',
    updateError: 'Error al actualizar la noticia en el servidor.',
  },
  en: {
    modalTitle: 'Edit news',
    modalIntro: 'Update general information, categories, campuses or dates for this news item.',
    titleLabel: 'Title',
    contentLabel: 'Content',
    pubDateLabel: 'Publication date',
    expDateLabel: 'Expiration date',
    visibleLabel: 'News is visible',
    categoriesLegend: 'Categories',
    categoriesPlaceholder: 'Select a category',
    branchesLegend: 'University campuses',
    branchesPlaceholder: 'Select a campus',
    addBtn: 'Add',
    removeBtn: 'Remove',
    imageLabel: 'Image',
    currentImageLabel: 'Current image:',
    imageHint: 'Supported formats: JPG, PNG, WEBP. Max file size: 5 MB (S4).',
    imageSizeError: 'The selected image exceeds the maximum allowed size of 5 MB (parameter S4).',
    cancelBtn: 'Cancel',
    saveBtn: 'Save changes',
    savingBtn: 'Saving…',
    loading: 'Loading news details…',
    emptyFields: 'Please enter title, content and both dates.',
    invalidDates: 'The expiration date cannot be earlier than the publication date.',
    missingCategory: 'You must select at least one category.',
    missingBranch: 'You must select at least one university campus.',
    loadError: 'Could not load the news item for editing.',
    updateError: 'There was an error updating the news item on the server.',
  },
} as const;
