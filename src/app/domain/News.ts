import { NewsCategory } from './NewsCategory';
import { UniversityBranch } from './UniversityBranch';
import { Users } from './Users';

export class News {
    title: string;
    content: string;
    publicationDate: string;
    imagen: File;
    visible: boolean;
    expirationDate: string;
    newsCategories: Array<NewsCategory> = [];
    universityBranches: Array<UniversityBranch> = [];
    users: Users;

    constructor(
      title: string,
      content: string,
      publicationDate: string,
      imagen: File,
      visible: boolean,
      expirationDate: string,
      newsCategories: Array<NewsCategory>,
      universityBranches: Array<UniversityBranch>,
      users: Users,
    ) {
        this.title = title;
        this.content = content;
        this.publicationDate = publicationDate;
        this.imagen = imagen;
        this.visible = visible;
        this.expirationDate = expirationDate;
        this.newsCategories = newsCategories;
        this.universityBranches = universityBranches;
        this.users = users;
    }
}