import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ComplaintsService } from '../complaints.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-feedback',
  imports: [ReactiveFormsModule, CommonModule],
  template: `
    <div class="feedback-container" *ngIf="complaintId()">
      <h3>Provide Feedback</h3>
      <form [formGroup]="feedbackForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Rating (1-5 stars)</label>
          <div class="star-rating">
            @for (star of [1,2,3,4,5]; track star) {
              <span 
                class="star" 
                [class.active]="star <= selectedRating()"
                (click)="selectRating(star)"
                (mouseenter)="hoverRating.set(star)"
                (mouseleave)="hoverRating.set(0)">
                ★
              </span>
            }
          </div>
          <input type="hidden" formControlName="rating">
        </div>
        
        <div class="form-group">
          <label for="feedback_text">Feedback (Optional)</label>
          <textarea 
            id="feedback_text" 
            formControlName="feedback_text" 
            placeholder="Share your experience...">
          </textarea>
        </div>
        
        <button type="submit" [disabled]="feedbackForm.invalid || isSubmitting()">
          {{ isSubmitting() ? 'Submitting...' : 'Submit Feedback' }}
        </button>
      </form>
      
      @if (submissionStatus()) {
        <div class="submission-status" [class.success]="submissionStatus().includes('success')">
          {{ submissionStatus() }}
        </div>
      }
    </div>
  `,
  styles: [`
    .feedback-container {
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
      margin-top: 20px;
    }
    
    .star-rating {
      display: flex;
      gap: 5px;
      margin: 10px 0;
    }
    
    .star {
      font-size: 30px;
      color: #ddd;
      cursor: pointer;
      transition: color 0.2s;
    }
    
    .star:hover,
    .star.active {
      color: #ffc107;
    }
    
    .submission-status {
      margin-top: 15px;
      padding: 10px;
      border-radius: 4px;
      background-color: #f8d7da;
      color: #721c24;
    }
    
    .submission-status.success {
      background-color: #d4edda;
      color: #155724;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedbackComponent {
  complaintId = input<number>();
  private fb = inject(FormBuilder);
  private complaintsService = inject(ComplaintsService);
  
  selectedRating = signal(0);
  hoverRating = signal(0);
  isSubmitting = signal(false);
  submissionStatus = signal('');

  feedbackForm = this.fb.group({
    rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
    feedback_text: ['']
  });

  selectRating(rating: number) {
    this.selectedRating.set(rating);
    this.feedbackForm.patchValue({ rating });
  }

  onSubmit() {
    if (this.feedbackForm.valid && this.complaintId()) {
      this.isSubmitting.set(true);
      const { rating, feedback_text } = this.feedbackForm.value;
      
      this.complaintsService.submitFeedback(
        this.complaintId()!,
        rating!,
        feedback_text || ''
      ).subscribe({
        next: () => {
          this.submissionStatus.set('Feedback submitted successfully!');
          this.isSubmitting.set(false);
          this.feedbackForm.reset();
          this.selectedRating.set(0);
        },
        error: (error) => {
          this.submissionStatus.set(error.error?.error || 'Failed to submit feedback. Please try again.');
          this.isSubmitting.set(false);
        }
      });
    }
  }
}




