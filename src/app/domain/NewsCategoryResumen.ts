// Espejo del NewsCategoryResumenDTO del backend (UC-A07): nombre de la
// categoria con la cantidad de noticias asociadas.
export class NewsCategoryResumen {
  newsCategoryId: number;
  name: string;
  newsCount: number;

  constructor(newsCategoryId: number, name: string, newsCount: number) {
    this.newsCategoryId = newsCategoryId;
    this.name = name;
    this.newsCount = newsCount;
  }
}
