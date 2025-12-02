import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

// Helper type for standard HttpClient options
interface RequestOptions {
  headers?: HttpHeaders | { [header: string]: string | string[] };
  params?:
    | HttpParams
    | { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> };
}

@Injectable({
  providedIn: 'root',
})
export class Requests {
  private baseUrl = `http://${window.location.hostname || 'localhost'}:8000`;

  constructor(private http: HttpClient) {}

  // Updated: Now accepts an optional options object
  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${endpoint}`, options);
  }

  post<TResponse, TBody = unknown>(
    endpoint: string,
    data: TBody,
    options?: RequestOptions,
  ): Observable<TResponse> {
    return this.http.post<TResponse>(`${this.baseUrl}/${endpoint}`, data, options);
  }

  put<TResponse, TBody = unknown>(
    endpoint: string,
    data: TBody,
    options?: RequestOptions,
  ): Observable<TResponse> {
    return this.http.put<TResponse>(`${this.baseUrl}/${endpoint}`, data, options);
  }

  // Updated: Delete can also accept params
  delete<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}/${endpoint}`, options);
  }
}
