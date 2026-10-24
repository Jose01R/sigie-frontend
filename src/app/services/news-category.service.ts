import { Injectable, Service } from '@angular/core';
import { environment } from '../../environment';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewsCategory } from '../domain/NewsCategory';

@Injectable({ providedIn: 'root' })
export class NewsCategoryService {
    private apiUrl = `${environment.API_URL}newsCategories`;

    constructor(private http: HttpClient) {}

    findAll(): Observable<HttpResponse<NewsCategory []>>{
      return this.http.get<NewsCategory[]>(this.apiUrl,{
      observe: 'response',
      withCredentials: true,
    });
    }
}



