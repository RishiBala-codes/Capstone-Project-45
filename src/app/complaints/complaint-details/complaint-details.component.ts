import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ComplaintsService } from '../complaints.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FeedbackComponent } from '../feedback/feedback.component';

@Component({
  selector: 'app-complaint-details',
  imports: [ReactiveFormsModule, CommonModule, FeedbackComponent],
  templateUrl: './complaint-details.component.html',
  styleUrls: ['./complaint-details.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComplaintDetailsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private complaintsService = inject(ComplaintsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  
  public submissionStatus = signal('');
  public complaint = signal<any>(null);
  public isViewMode = signal(false);
  public showFeedback = signal(false);
  
  complaintForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    category: ['', Validators.required],
    priority: ['Medium', Validators.required],
    attachment: [null]
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isViewMode.set(true);
      this.loadComplaint(parseInt(id, 10));
    }
  }

  loadComplaint(id: number) {
    this.complaintsService.getComplaintById(id).subscribe({
      next: (complaint) => {
        this.complaint.set(complaint);
        if (complaint.status === 'Resolved' && !complaint.rating) {
          this.showFeedback.set(true);
        }
      },
      error: () => {
        this.router.navigate(['/complaints']);
      }
    });
  }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.complaintForm.patchValue({
        attachment: file
      });
    }
  }

  onSubmit() {
    if (this.complaintForm.valid) {
      this.complaintsService.submitComplaint(this.complaintForm.value).subscribe({
        next: () => {
          this.submissionStatus.set('Complaint submitted successfully!');
          this.complaintForm.reset();
          setTimeout(() => {
            this.router.navigate(['/complaints']);
          }, 2000);
        },
        error: () => {
          this.submissionStatus.set('Failed to submit complaint. Please try again.');
        }
      });
    }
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

  getStatusColor(status: string): string {
    switch (status) {
      case 'Open': return 'red';
      case 'Assigned': return 'orange';
      case 'In-progress': return 'blue';
      case 'Resolved': return 'green';
      default: return 'black';
    }
  }
}
