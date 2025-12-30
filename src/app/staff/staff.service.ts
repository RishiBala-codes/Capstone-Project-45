import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth.service';

@Injectable({
  providedIn: 'root'
})
export class StaffService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:3000/api/staff';

  getAssignedComplaints(staffId?: number): Observable<any[]> {
    const token = this.authService.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = staffId || payload.userId;
      return this.http.get<any[]>(`${this.apiUrl}/${userId}/complaints`);
    } catch (e) {
      throw new Error('Invalid token');
    }
  }
}
