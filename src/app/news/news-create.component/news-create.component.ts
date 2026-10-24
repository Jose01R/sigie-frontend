import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { NewsCategoryService } from '../../services/news-category.service';
import { UniversityBranchService } from '../../services/university-branch.service';
import { NewsService } from '../../services/news.service';
import { NewsCategory } from '../../domain/NewsCategory';
import { UniversityBranch } from '../../domain/UniversityBranch';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { News } from '../../domain/News';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { UiStateService } from '../../services/ui-state.service';

const newsCreateText = {
  es: {
    documentTitle: 'Crear noticia | Universidad de Costa Rica',
    homeLabel: 'Universidad de Costa Rica, inicio',
    universityName: 'Universidad de Costa Rica',
    title: 'Crear noticia',
    intro: 'Complete la información para publicar una noticia institucional.',
    back: 'Volver al menú',
    newsInformation: 'Información de la noticia',
    newsTitle: 'Título',
    content: 'Contenido',
    publicationDate: 'Fecha de publicación',
    expirationDate: 'Fecha de vencimiento',
    visible: 'Noticia visible',
    categories: 'Categorías',
    selectCategory: 'Seleccione una categoría',
    add: 'Agregar',
    remove: 'Quitar',
    selectedCategories: 'Categorías seleccionadas',
    addCategoryHint: 'Agregue al menos una categoría.',
    branches: 'Recintos universitarios',
    selectBranch: 'Seleccione un recinto',
    selectedBranches: 'Recintos seleccionados',
    addBranchHint: 'Agregue al menos un recinto.',
    image: 'Imagen',
    optional: '(opcional)',
    selectedFile: 'Archivo seleccionado:',
    create: 'Crear noticia',
    submitting: 'Enviando…',
    retryImage: 'Reintentar carga de imagen',
    emptyFields: 'Complete el título, el contenido y ambas fechas.',
    invalidDates: 'La fecha de vencimiento no puede ser anterior a la publicación.',
    missingBoth: 'Seleccione al menos una categoría y un recinto universitario.',
    missingCategory: 'Seleccione al menos una categoría.',
    missingBranch: 'Seleccione al menos un recinto universitario.',
    invalidId: 'El servidor no devolvió un identificador válido para la noticia.',
    createError: 'Error al intentar crear la noticia en el servidor.',
    loginRequired: 'Inicie sesión con una cuenta autorizada para crear noticias e inténtelo de nuevo.',
    createdWithoutImage: (id: number) => `La noticia se creó correctamente (ID ${id}).`,
    createdWithImage: (filename: string, id: number) =>
      `La noticia se creó y la imagen "${filename}" se guardó correctamente (ID ${id}).`,
    imageSaved: (id: number) => `La noticia se creó y la imagen se guardó correctamente (ID ${id}).`,
    imageRetry: 'La noticia ya se creó. Seleccione una imagen para reintentar su carga.',
    imageUploadError: (id: number, reason: string) =>
      `La noticia (ID ${id}) se creó, pero ${reason} Puede reintentar la carga.`,
    imageExpired: 'La sesión no está autenticada o expiró.',
    imageError: 'No se pudo guardar la imagen.',
    loadCategoriesError: 'Error a la hora de solicitar las categorías de noticias',
    loadBranchesError: 'No se pudieron cargar los recintos',
    rights: 'Derechos Reservados de la Universidad de Costa Rica, 2026',
    updated: 'Última actualización: Octubre, 2026',
    contact: 'Centro de Informática de la Universidad de Costa Rica (UCR)',
    email: 'Correo electrónico:',
    phone: 'Teléfono:',
    languageButton: 'English (US)',
    darkModeButton: 'Modo oscuro',
    lightModeButton: 'Modo claro',
  },
  en: {
    documentTitle: 'Create news | University of Costa Rica',
    homeLabel: 'University of Costa Rica, home',
    universityName: 'University of Costa Rica',
    title: 'Create news',
    intro: 'Complete the information to publish a university news item.',
    back: 'Back to menu',
    newsInformation: 'News information',
    newsTitle: 'Title',
    content: 'Content',
    publicationDate: 'Publication date',
    expirationDate: 'Expiration date',
    visible: 'News is visible',
    categories: 'Categories',
    selectCategory: 'Select a category',
    add: 'Add',
    remove: 'Remove',
    selectedCategories: 'Selected categories',
    addCategoryHint: 'Add at least one category.',
    branches: 'University campuses',
    selectBranch: 'Select a campus',
    selectedBranches: 'Selected campuses',
    addBranchHint: 'Add at least one campus.',
    image: 'Image',
    optional: '(optional)',
    selectedFile: 'Selected file:',
    create: 'Create news',
    submitting: 'Sending…',
    retryImage: 'Retry image upload',
    emptyFields: 'Enter a title, content, and both dates.',
    invalidDates: 'The expiration date cannot be earlier than the publication date.',
    missingBoth: 'Select at least one category and one campus.',
    missingCategory: 'Select at least one category.',
    missingBranch: 'Select at least one university campus.',
    invalidId: 'The server did not return a valid ID for the news item.',
    createError: 'There was an error creating the news item on the server.',
    loginRequired: 'Sign in with an authorized account to create news, then try again.',
    createdWithoutImage: (id: number) => `News was created successfully (ID ${id}).`,
    createdWithImage: (filename: string, id: number) =>
      `News and image "${filename}" were saved successfully (ID ${id}).`,
    imageSaved: (id: number) => `News and image were saved successfully (ID ${id}).`,
    imageRetry: 'News was created. Select an image to retry its upload.',
    imageUploadError: (id: number, reason: string) =>
      `News (ID ${id}) was created, but ${reason} You can retry the upload.`,
    imageExpired: 'Your session is not authenticated or has expired.',
    imageError: 'The image could not be saved.',
    loadCategoriesError: 'Could not load news categories.',
    loadBranchesError: 'Could not load university campuses.',
    rights: 'Copyright © 2026 University of Costa Rica',
    updated: 'Last updated: October 2026',
    contact: 'Center for Informatics, University of Costa Rica (UCR)',
    email: 'Email:',
    phone: 'Phone:',
    languageButton: 'Español',
    darkModeButton: 'Dark mode',
    lightModeButton: 'Light mode',
  },
} as const;

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-news-create',
  styleUrl: './news-create.component.css',
  templateUrl: './news-create.component.html',
})
export class NewsCreateComponent implements OnInit {

  private pageTitle = inject(Title);
  private changeDetector = inject(ChangeDetectorRef);
  private newsCategoryService = inject(NewsCategoryService);
  private universityBranchService = inject(UniversityBranchService);
  private newsService = inject(NewsService);
  private ui = inject(UiStateService);

  newsCategories: NewsCategory[] = [];
  universityBranches: UniversityBranch[] = [];
  messageError = '';
  successMessage = '';

  title = '';
  content = '';
  visible = true;
  newsCategoriesSelected: Array<NewsCategory> = [];
  universityBranchesSelected: Array<UniversityBranch> = [];

  selectedCategory: NewsCategory | null = null;
  selectedBranch: UniversityBranch | null = null;
  publicationDate = '';
  expirationDate = '';
  image: File | null = null;
  isSubmitting = false;
  pendingImageNewsId: number | null = null;
  // Idioma y modo oscuro compartidos (UiStateService): se conservan entre vistas.
  get language(): 'es' | 'en' {
    return this.ui.language();
  }

  get darkMode(): boolean {
    return this.ui.darkMode();
  }

  get text() {
    return newsCreateText[this.ui.language()];
  }

  toggleLanguage(): void {
    this.ui.toggleLanguage();
    this.pageTitle.setTitle(this.text.documentTitle);
    this.changeDetector.markForCheck();
  }

  toggleDarkMode(): void {
    this.ui.toggleDarkMode();
    this.changeDetector.markForCheck();
  }

  ngOnInit() {
    this.pageTitle.setTitle(this.text.documentTitle);
    this.newsCategoryService.findAll().subscribe({
      next: (result: HttpResponse<NewsCategory[]>) => {
        this.newsCategories = result.body ?? [];
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.messageError = this.text.loadCategoriesError;
        this.changeDetector.markForCheck();
      },
    });

    this.universityBranchService.findAll().subscribe({
      next: (result: HttpResponse<UniversityBranch[]>) => {
        this.universityBranches = result.body ?? [];
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.messageError = this.text.loadBranchesError;
        this.changeDetector.markForCheck();
      },
    });
  }

  addCategory(): void {
    if (
      this.selectedCategory &&
      !this.newsCategoriesSelected.some(category => category.name === this.selectedCategory?.name)
    ) {
      this.newsCategoriesSelected = [...this.newsCategoriesSelected, this.selectedCategory];
    }
    this.selectedCategory = null;
  }

  removeCategory(category: NewsCategory): void {
    this.newsCategoriesSelected = this.newsCategoriesSelected.filter(
      selected => selected.name !== category.name,
    );
  }

  addBranch(): void {
    if (
      this.selectedBranch &&
      !this.universityBranchesSelected.some(branch => branch.name === this.selectedBranch?.name)
    ) {
      this.universityBranchesSelected = [...this.universityBranchesSelected, this.selectedBranch];
    }
    this.selectedBranch = null;
  }

  removeBranch(branch: UniversityBranch): void {
    this.universityBranchesSelected = this.universityBranchesSelected.filter(
      selected => selected.name !== branch.name,
    );
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.image = input.files?.[0] ?? null;
    this.messageError = '';
    this.successMessage = '';
  }

  createNews(): void {
    if (this.isSubmitting) {
      return;
    }

    if (this.pendingImageNewsId !== null) {
      if (this.image) {
        this.retryImageUpload();
      } else {
        this.messageError = this.text.imageRetry;
      }
      return;
    }

    this.messageError = '';
    this.successMessage = '';

    if (
      !this.title.trim() ||
      !this.content.trim() ||
      !this.publicationDate ||
      !this.expirationDate
    ) {
      this.messageError = this.text.emptyFields;
      return;
    }

    if (this.expirationDate < this.publicationDate) {
      this.messageError = this.text.invalidDates;
      return;
    }

    const missingCategory = this.newsCategoriesSelected.length === 0;
    const missingBranch = this.universityBranchesSelected.length === 0;
    if (missingCategory && missingBranch) {
      this.messageError = this.text.missingBoth;
      return;
    }
    if (missingCategory) {
      this.messageError = this.text.missingCategory;
      return;
    }
    if (missingBranch) {
      this.messageError = this.text.missingBranch;
      return;
    }

    const news = new News(
      this.title.trim(),
      this.content.trim(),
      this.publicationDate,
      this.visible,
      this.expirationDate,
      this.newsCategoriesSelected,
      this.universityBranchesSelected,
    );

    this.isSubmitting = true;
    this.newsService.createNews(news).subscribe({
      next: (result: HttpResponse<number>) => {
        const idNews = result.body;
        if (idNews === null || idNews <= 0) {
          this.isSubmitting = false;
          this.messageError = this.text.invalidId;
          this.changeDetector.markForCheck();
          return;
        }

        if (this.image) {
          this.pendingImageNewsId = idNews;
          this.uploadImageAndFinish(this.image, idNews);
        } else {
          this.pendingImageNewsId = null;
          this.isSubmitting = false;
          this.successMessage = this.text.createdWithoutImage(idNews);
        }
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting = false;
        this.messageError = error.status === 401 ? this.text.loginRequired : this.text.createError;
        this.changeDetector.markForCheck();
      },
    });
  }

  retryImageUpload(): void {
    if (this.image && this.pendingImageNewsId !== null && !this.isSubmitting) {
      this.messageError = '';
      this.isSubmitting = true;
      this.uploadImageAndFinish(this.image, this.pendingImageNewsId);
    }
  }

  private uploadImageAndFinish(image: File, idNews: number): void {
    this.newsService.addImage(image, idNews).subscribe({
      next: (result: HttpResponse<string>) => {
        this.isSubmitting = false;
        this.pendingImageNewsId = null;
        const filename = result.body?.trim();
        this.successMessage = filename
          ? this.text.createdWithImage(filename, idNews)
          : this.text.imageSaved(idNews);
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.isSubmitting = false;
        const reason = error.status === 401 ? this.text.imageExpired : this.text.imageError;
        this.messageError = this.text.imageUploadError(idNews, reason);
        this.changeDetector.markForCheck();
      },
    });
  }
}
