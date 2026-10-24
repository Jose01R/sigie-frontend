import { Injectable, Service } from '@angular/core';
import { environment } from '../../environment';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UniversityBranch } from '../domain/UniversityBranch';

@Injectable({ providedIn: 'root' })
export class UniversityBranchService {
    private apiUrl = `${environment.API_URL}universityBranches`;

    constructor(private http: HttpClient) {}

    findAll(): Observable<HttpResponse<UniversityBranch []>>{
      return this.http.get<UniversityBranch[]>(this.apiUrl,{
      observe: 'response',
      withCredentials: true,
    });
    }

}

