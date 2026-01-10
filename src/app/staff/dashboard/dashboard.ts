import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ComplaintsService } from '../../complaints/complaints.service';
import { Observable } from 'rxjs';
import { StaffService } from '../staff.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-staff-dashboard',
  imports: [CommonModule],
  template: `
    <div class="staff-dashboard-container">
      <h2>Your Assigned Complaints</h2>
      <div class="complaint-list">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (complaint of complaints$ | async; track complaint.id) {
              <tr>
                <td>{{ complaint.title }}</td>
                <td>{{ complaint.category }}</td>
                <td>
                  <select #statusSelect [value]="complaint.status" (change)="updateStatus(complaint.id, statusSelect.value)">
                    <option value="Assigned">Assigned</option>
                    <option value="In-progress">In-progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </td>
                <td>
                  <button (click)="selectComplaint(complaint)">View Details</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (updateStatusMessage()) {
        <div class="status-message" [class.success]="updateStatusMessage().includes('success')" [class.error]="updateStatusMessage().includes('Failed')">
          {{ updateStatusMessage() }}
        </div>
      }

      @if (selectedComplaint(); as complaint) {
        <div class="complaint-details">
          <h3>Complaint Details</h3>
          <p><strong>Title:</strong> {{ complaint.title }}</p>
          <p><strong>Description:</strong> {{ complaint.description }}</p>
          <p><strong>Category:</strong> {{ complaint.category }}</p>
          @if (complaint.priority) {
            <p><strong>Priority:</strong> {{ complaint.priority }}</p>
          }
          <div class="form-group">
            <label for="status">Status</label>
            <select id="status" [value]="complaint.status" #detailStatusSelect>
              <option value="Assigned">Assigned</option>
              <option value="In-progress">In-progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
          <div class="form-group">
            <label for="notes">Resolution Notes</label>
            <textarea id="notes" #notesTextarea [value]="complaint.resolution_notes || ''"></textarea>
          </div>
          <button (click)="updateComplaint(complaint.id, detailStatusSelect.value, notesTextarea.value)" [disabled]="isUpdating()">
            {{ isUpdating() ? 'Updating...' : 'Update Complaint' }}
          </button>
          <button (click)="clearSelection()" [disabled]="isUpdating()">Close</button>
        </div>
      }
    </div>
  `,
  styleUrls: ['./dashboard.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StaffDashboardComponent {
  complaints$: Observable<any[]>;
  private staffService = inject(StaffService);
  private complaintsService = inject(ComplaintsService);
  public selectedComplaint = signal<any | null>(null);
  public updateStatusMessage = signal('');
  public isUpdating = signal(false);

  constructor() {
    this.complaints$ = this.staffService.getAssignedComplaints();
  }

  updateStatus(complaintId: number, status: string) {
    this.complaintsService.updateComplaintStatus(complaintId, status).subscribe({
      next: () => {
        this.updateStatusMessage.set('Status updated successfully!');
        setTimeout(() => this.updateStatusMessage.set(''), 3000);
        this.refreshComplaints();
      },
      error: (error) => {
        this.updateStatusMessage.set(error.error?.error || 'Failed to update status');
        setTimeout(() => this.updateStatusMessage.set(''), 5000);
      }
    });
  }

  selectComplaint(complaint: any) {
    this.selectedComplaint.set(complaint);
    this.updateStatusMessage.set('');
  }

  clearSelection() {
    this.selectedComplaint.set(null);
    this.updateStatusMessage.set('');
  }

  updateComplaint(complaintId: number, status: string, resolution: string) {
    this.isUpdating.set(true);
    this.updateStatusMessage.set('');
    
    this.complaintsService.updateComplaintStatus(complaintId, status, resolution).subscribe({
      next: () => {
        this.updateStatusMessage.set('Complaint updated successfully!');
        this.isUpdating.set(false);
        setTimeout(() => {
          this.clearSelection();
          this.refreshComplaints();
        }, 1500);
      },
      error: (error) => {
        this.updateStatusMessage.set(error.error?.error || 'Failed to update complaint. Please try again.');
        this.isUpdating.set(false);
        setTimeout(() => this.updateStatusMessage.set(''), 5000);
      }
    });
  }

  private refreshComplaints() {
    this.complaints$ = this.staffService.getAssignedComplaints();
  }
}
