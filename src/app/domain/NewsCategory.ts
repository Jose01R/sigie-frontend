export class NewsCategory {
  newsCategoryId?: number;
  name: string;

  constructor(name: string, newsCategoryId?: number) {
    this.name = name;
    this.newsCategoryId = newsCategoryId;
  }
}