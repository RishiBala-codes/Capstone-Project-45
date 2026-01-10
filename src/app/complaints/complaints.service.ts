import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ComplaintsService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';

  getComplaints(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/complaints`);
  }

  getComplaintById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/complaints/${id}`);
  }

  updateComplaintStatus(id: number, status: string, resolutionNotes?: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/complaints/${id}/status`, {
      status,
      resolution_notes: resolutionNotes
    });
  }

  submitComplaint(complaintData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/complaints`, complaintData);
  }

  submitFeedback(complaintId: number, rating: number, feedbackText: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/complaints/${complaintId}/feedback`, {
      rating,
      feedback_text: feedbackText
    });
  }
}
