import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Requests {
  private baseUrl = `http://${window.location.hostname || 'localhost'}:8000`; 

  constructor(private http: HttpClient) {}

  
  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${endpoint}`);
  }

  
  post<TResponse, TBody = unknown>(endpoint: string, data: TBody): Observable<TResponse> {
    return this.http.post<TResponse>(`${this.baseUrl}/${endpoint}`, data);
  }

  
  put<TResponse, TBody = unknown>(endpoint: string, data: TBody): Observable<TResponse> {
    return this.http.put<TResponse>(`${this.baseUrl}/${endpoint}`, data);
  }

  
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}/${endpoint}`);
  }
}
