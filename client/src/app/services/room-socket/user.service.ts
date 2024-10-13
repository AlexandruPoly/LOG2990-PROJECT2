import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private userId: string;
  private isAdmin: boolean = false;

  constructor() {
    this.userId = 'user-' + Math.random().toString(36).substr(2, 9);
  }

  getUserId(): string {
    return this.userId;
  }

  setAdmin(isAdmin: boolean) {
    this.isAdmin = isAdmin;
  }

  isAdminUser(): boolean {
    return this.isAdmin;
  }
}
