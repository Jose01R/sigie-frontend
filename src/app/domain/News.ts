import { NewsCategory } from './NewsCategory';
import { UniversityBranch } from './UniversityBranch';
import { Users } from './Users';

export class News {
    newsId?: number;
    title: string;
    content: string;
    publicationDate: string;
    visible: boolean;
    expirationDate: string;
    image?: string | null;
    newsCategories: Array<NewsCategory> = [];
    universityBranches: Array<UniversityBranch> = [];


    constructor(
      title: string,
      content: string,
      publicationDate: string,
      visible: boolean,
      expirationDate: string,
      newsCategories: Array<NewsCategory>,
      universityBranches: Array<UniversityBranch>
    ) {
        this.title = title;
        this.content = content;
        this.publicationDate = publicationDate;
        this.visible = visible;
        this.expirationDate = expirationDate;
        this.newsCategories = newsCategories;
        this.universityBranches = universityBranches;
        
    }
}