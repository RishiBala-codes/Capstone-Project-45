import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ComplaintsService } from '../../complaints/complaints.service';
import { AdminService } from '../admin.service';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule],
  template: `
    <div class="admin-dashboard-container">
      <h2>Admin Dashboard</h2>
      
      <div class="analytics-section" *ngIf="analytics$ | async as analytics">
        <h3>Feedback Analytics</h3>
        <div class="analytics-grid">
          <div class="analytics-card">
            <h4>Staff Ratings</h4>
            <table>
              <thead>
                <tr>
                  <th>Staff Name</th>
                  <th>Total Resolved</th>
                  <th>Avg Rating</th>
                  <th>Low Ratings (≤2)</th>
                </tr>
              </thead>
              <tbody>
                @for (staff of analytics.staffRatings; track staff.id) {
                  <tr>
                    <td>{{ staff.name }}</td>
                    <td>{{ staff.total_resolved }}</td>
                    <td>{{ staff.avg_rating | number:'1.1-1' }}</td>
                    <td>{{ staff.low_ratings }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          
          <div class="analytics-card">
            <h4>Poorly Rated Complaints (Rating ≤ 2)</h4>
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Rating</th>
                  <th>Staff</th>
                  <th>Feedback</th>
                </tr>
              </thead>
              <tbody>
                @for (complaint of analytics.poorlyRatedComplaints; track complaint.id) {
                  <tr>
                    <td>{{ complaint.title }}</td>
                    <td>{{ complaint.rating }}/5</td>
                    <td>{{ complaint.staff_name }}</td>
                    <td>{{ complaint.feedback_text || 'No feedback' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="complaint-list">
        <h3>Unassigned Complaints</h3>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Assign To</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (complaint of complaints$ | async; track complaint.id) {
              @if(complaint.status === 'Open') {
                <tr [class.high-priority-row]="complaint.priority === 'High' || complaint.priority === 'Critical'">
                  <td>{{ complaint.title }}</td>
                  <td>{{ complaint.category }}</td>
                  <td>
                    <span [style.background-color]="getPriorityColor(complaint.priority)"
                          style="padding: 4px 8px; border-radius: 4px; color: white; font-size: 12px;">
                      {{ complaint.priority }}
                    </span>
                  </td>
                  <td>
                    <select #staffSelect>
                      @for (staff of staff$ | async; track staff.id) {
                        <option [value]="staff.id">{{ staff.name }}</option>
                      }
                    </select>
                  </td>
                  <td>
                    <button (click)="assignComplaint(complaint.id, staffSelect.value)">Assign</button>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminDashboardComponent {
  complaints$: Observable<any[]>;
  staff$: Observable<any[]>;
  analytics$: Observable<any>;
  private complaintsService = inject(ComplaintsService);
  private adminService = inject(AdminService);

  constructor() {
    this.complaints$ = this.complaintsService.getComplaints();
    this.staff$ = this.adminService.getStaff();
    this.analytics$ = this.adminService.getAnalytics();
  }

  assignComplaint(complaintId: number, staffId: string) {
    this.adminService.assignComplaint(complaintId, parseInt(staffId, 10)).subscribe(() => {
      this.complaints$ = this.complaintsService.getComplaints();
    });
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'Critical': return '#dc3545';
      case 'High': return '#fd7e14';
      case 'Medium': return '#ffc107';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  }
}
