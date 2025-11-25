import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApplicationService } from '../../../services/application.service';
import { AuthService } from '../../../services/auth.service';
import { PsyApplication, ApplicationStatus } from '../../../models/user.model';

@Component({
  selector: 'app-review-applications',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './review-applications.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewApplicationsComponent {
  private applicationService = inject(ApplicationService);
  private authService = inject(AuthService);

  officerId = this.authService.currentUser()!.id;
  
  // Component State
  applications = signal<PsyApplication[]>([]);
  isModalOpen = signal(false);
  selectedApplication = signal<PsyApplication | null>(null);
  updateStatus = signal<ApplicationStatus>(ApplicationStatus.Pending);
  updateNotes = signal('');
  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);

  // For the status dropdown in the modal
  applicationStatuses = Object.values(ApplicationStatus);

  constructor() {
    this.loadApplications();
  }

  loadApplications() {
    this.applications.set(this.applicationService.getApplicationsForOfficer(this.officerId));
  }
  
  openUpdateModal(app: PsyApplication) {
    this.selectedApplication.set(app);
    this.updateStatus.set(app.status);
    this.updateNotes.set(app.notes || '');
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.selectedApplication.set(null);
  }

  submitUpdate() {
    const app = this.selectedApplication();
    if (!app) return;

    const success = this.applicationService.updateApplicationStatus(
      app.id,
      this.updateStatus(),
      this.updateNotes()
    );

    if (success) {
      this.loadApplications(); // Refresh the list
      this.showNotification('Application status updated successfully.', 'success');
    } else {
      this.showNotification('Failed to update application status.', 'error');
    }

    this.closeModal();
  }
  
  getStatusColor(status: ApplicationStatus): string {
    switch (status) {
      case ApplicationStatus.Approved:
        return 'bg-green-100 text-green-800';
      case ApplicationStatus.Rejected:
        return 'bg-red-100 text-red-800';
      case ApplicationStatus.Pending:
        return 'bg-yellow-100 text-yellow-800';
      case ApplicationStatus.MoreInfoRequired:
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  private showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }
}