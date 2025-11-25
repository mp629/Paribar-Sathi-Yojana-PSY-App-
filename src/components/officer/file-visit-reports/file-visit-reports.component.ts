import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VisitService } from '../../../services/visit.service';
import { AuthService } from '../../../services/auth.service';
import { Visit } from '../../../models/user.model';

@Component({
  selector: 'app-file-visit-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  providers: [DatePipe],
  templateUrl: './file-visit-reports.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileVisitReportsComponent implements OnInit {
  private visitService = inject(VisitService);
  private authService = inject(AuthService);
  private datePipe = inject(DatePipe);

  officerId = this.authService.currentUser()!.id;
  
  // Component State
  visits = signal<Visit[]>([]);
  isModalOpen = signal(false);
  selectedVisit = signal<Visit | null>(null);
  reportNotes = signal('');
  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);

  ngOnInit() {
    this.loadVisits();
  }

  loadVisits() {
    this.visits.set(this.visitService.getReportableVisitsForOfficer(this.officerId));
  }
  
  openReportModal(visit: Visit) {
    this.selectedVisit.set(visit);
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.selectedVisit.set(null);
    this.reportNotes.set('');
  }

  submitReport() {
    const visit = this.selectedVisit();
    if (!visit || !this.reportNotes()) {
      this.showNotification('Report notes cannot be empty.', 'error');
      return;
    }

    const success = this.visitService.fileReport(visit.id, this.reportNotes());

    if (success) {
      this.loadVisits(); // Refresh the list to remove the completed visit
      this.showNotification('Report filed successfully.', 'success');
    } else {
      this.showNotification('Failed to file report.', 'error');
    }

    this.closeModal();
  }
  
  formatDateTime(isoString: string): string {
    return this.datePipe.transform(isoString, 'medium') || 'Invalid Date';
  }

  private showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }
}
