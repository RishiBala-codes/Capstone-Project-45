import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ComplaintsService } from '../complaints.service';
import { AsyncPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-complaint-list',
  templateUrl: './complaint-list.html',
  styleUrls: ['./complaint-list.component.css'],
  imports: [AsyncPipe, DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComplaintListComponent {
  complaints$: Observable<any[]>;
  private complaintsService = inject(ComplaintsService);

  constructor() {
    this.complaints$ = this.complaintsService.getComplaints();
  }

  public getStatusColor(status: string): string {
    switch (status) {
      case 'Open':
        return 'red';
      case 'Assigned':
        return 'orange';
      case 'In-progress':
        return 'blue';
      case 'Resolved':
        return 'green';
      default:
        return 'black';
    }
  }

  public getPriorityColor(priority: string): string {
    switch (priority) {
      case 'Critical':
        return '#dc3545';
      case 'High':
        return '#fd7e14';
      case 'Medium':
        return '#ffc107';
      case 'Low':
        return '#28a745';
      default:
        return '#6c757d';
    }
  }

  public getPriorityClass(priority: string): string {
    switch (priority) {
      case 'Critical':
        return 'priority-critical';
      case 'High':
        return 'priority-high';
      case 'Medium':
        return 'priority-medium';
      case 'Low':
        return 'priority-low';
      default:
        return '';
    }
  }
}
