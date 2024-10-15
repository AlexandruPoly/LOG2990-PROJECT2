import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    private userId: string;
    private isAdmin: boolean = false;
    private readonly idLength: number = 36;
    private readonly startIndex: number = 2;
    private readonly endIndex: number = 9;

    constructor() {
        this.userId = 'user-' + Math.random().toString(this.idLength).slice(this.startIndex, this.endIndex);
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
