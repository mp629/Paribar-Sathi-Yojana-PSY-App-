import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VisitService } from '../../../services/visit.service';
import { AuthService } from '../../../services/auth.service';
import { Visit, PsyApplication, VisitStatus } from '../../../models/user.model';

@Component({
  selector: 'app-schedule-visits',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  providers: [DatePipe],
  templateUrl: './schedule-visits.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleVisitsComponent implements OnInit {
  private visitService = inject(VisitService);
  private authService = inject(AuthService);
  private datePipe = inject(DatePipe);

  officerId = this.authService.currentUser()!.id;
  
  // Component State
  visits = signal<Visit[]>([]);
  isModalOpen = signal(false);
  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);

  // Form State
  eligibleApplications = signal<PsyApplication[]>([]);
  selectedApplicationId = signal<string | null>(null);
  visitDate = signal('');
  visitTime = signal('');
  visitNotes = signal('');

  ngOnInit() {
    this.loadVisits();
  }

  loadVisits() {
    this.visits.set(this.visitService.getVisitsForOfficer(this.officerId));
  }
  
  openScheduleModal() {
    this.eligibleApplications.set(this.visitService.getEligibleApplicationsForOfficer(this.officerId));
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.selectedApplicationId.set(null);
    this.visitDate.set('');
    this.visitTime.set('');
    this.visitNotes.set('');
  }

  submitNewVisit() {
    const appId = this.selectedApplicationId();
    const app = this.eligibleApplications().find(a => a.id === appId);
    if (!app || !this.visitDate() || !this.visitTime()) {
      this.showNotification('Please select an application, date, and time.', 'error');
      return;
    }
    
    // Combine date and time into an ISO 8601 string
    const visitDateTime = new Date(`${this.visitDate()}T${this.visitTime()}`).toISOString();

    const success = this.visitService.scheduleVisit({
      applicationId: app.id,
      applicantName: app.applicantName,
      officerId: this.officerId,
      visitDateTime: visitDateTime,
      notes: this.visitNotes(),
    });

    if (success) {
      this.loadVisits();
      this.showNotification('Visit scheduled successfully.', 'success');
    } else {
      this.showNotification('Failed to schedule visit.', 'error');
    }
    this.closeModal();
  }

  getVisitStatusColor(status: VisitStatus): string {
    switch (status) {
      case VisitStatus.Scheduled:
        return 'bg-blue-100 text-blue-800';
      case VisitStatus.Completed:
        return 'bg-green-100 text-green-800';
      case VisitStatus.Cancelled:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  formatDateTime(isoString: string): string {
    return this.datePipe.transform(isoString, 'medium') || 'Invalid Date';
  }
  
  private showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }
}
