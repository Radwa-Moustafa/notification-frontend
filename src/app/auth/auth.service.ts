// src/app/auth/auth.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { User } from '../core/models/user.model';
import { StorageService } from '../core/services/storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // غيري الـ URL ده للـ backend بتاعك
  private apiUrl = 'http://localhost:5000/api/auth';

  constructor(
    private http: HttpClient,
    private storageService: StorageService
  ) {
    // لو في user محفوظ
    const storedUser = this.storageService.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(username: string, password: string): Observable<any> {
    // لو عايزة fake login بدون backend:
    if (username && password) {
      const fakeUser: User = {
        id: '123',
        username: username,
        email: `${username}@example.com`,
        token: 'fake-jwt-token'
      };

      localStorage.setItem('currentUser', JSON.stringify(fakeUser));
      this.currentUserSubject.next(fakeUser);
      return of(fakeUser);
    }

    // لو عندك real backend:
    // return this.http.post<User>(`${this.apiUrl}/login`, { username, password })
    //   .pipe(
    //     tap(user => {
    //       localStorage.setItem('currentUser', JSON.stringify(user));
    //       this.currentUserSubject.next(user);
    //     })
    //   );

    return of(null);
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.currentUserValue;
  }
}


// // src/app/auth/auth.service.ts

// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { BehaviorSubject, Observable, of } from 'rxjs';
// import { tap, catchError } from 'rxjs/operators';
// import { User } from '../core/models/user.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class AuthService {
//   private currentUserSubject = new BehaviorSubject<User | null>(null);
//   public currentUser$ = this.currentUserSubject.asObservable();

//   // غيري الـ URL ده للـ backend بتاعك
//   private apiUrl = 'http://localhost:5000/api/auth';

//   constructor(private http: HttpClient) {
//     // لو في user محفوظ
//     const storedUser = localStorage.getItem('currentUser');
//     if (storedUser) {
//       this.currentUserSubject.next(JSON.parse(storedUser));
//     }
//   }

//   login(username: string, password: string): Observable<any> {
//     // لو عايزة fake login بدون backend:
//     if (username && password) {
//       const fakeUser: User = {
//         id: '123',
//         username: username,
//         email: `${username}@example.com`,
//         token: 'fake-jwt-token'
//       };

//       localStorage.setItem('currentUser', JSON.stringify(fakeUser));
//       this.currentUserSubject.next(fakeUser);
//       return of(fakeUser);
//     }

//     // لو عندك real backend:
//     // return this.http.post<User>(`${this.apiUrl}/login`, { username, password })
//     //   .pipe(
//     //     tap(user => {
//     //       localStorage.setItem('currentUser', JSON.stringify(user));
//     //       this.currentUserSubject.next(user);
//     //     })
//     //   );

//     return of(null);
//   }

//   logout(): void {
//     localStorage.removeItem('currentUser');
//     this.currentUserSubject.next(null);
//   }

//   get currentUserValue(): User | null {
//     return this.currentUserSubject.value;
//   }

//   isAuthenticated(): boolean {
//     return !!this.currentUserValue;
//   }
// }
