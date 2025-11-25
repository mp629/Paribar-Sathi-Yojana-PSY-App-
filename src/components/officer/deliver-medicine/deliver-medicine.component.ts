import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DeliveryService } from '../../../services/delivery.service';
import { AuthService } from '../../../services/auth.service';
import { MedicineDelivery, DeliveryStatus } from '../../../models/user.model';

@Component({
  selector: 'app-deliver-medicine',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  providers: [DatePipe],
  templateUrl: './deliver-medicine.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliverMedicineComponent implements OnInit {
  private deliveryService = inject(DeliveryService);
  private authService = inject(AuthService);
  private datePipe = inject(DatePipe);

  officerId = this.authService.currentUser()!.id;
  
  // Component State
  deliveries = signal<MedicineDelivery[]>([]);
  isModalOpen = signal(false);
  selectedDelivery = signal<MedicineDelivery | null>(null);
  deliveryNotes = signal('');
  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);

  ngOnInit() {
    this.loadDeliveries();
  }

  loadDeliveries() {
    this.deliveries.set(this.deliveryService.getPendingDeliveriesForOfficer(this.officerId));
  }
  
  openConfirmModal(delivery: MedicineDelivery) {
    this.selectedDelivery.set(delivery);
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.selectedDelivery.set(null);
    this.deliveryNotes.set('');
  }

  submitConfirmation() {
    const delivery = this.selectedDelivery();
    if (!delivery) return;

    const success = this.deliveryService.confirmDelivery(delivery.id, this.deliveryNotes());

    if (success) {
      this.loadDeliveries(); // Refresh the list to remove the confirmed delivery
      this.showNotification('Delivery confirmed successfully.', 'success');
    } else {
      this.showNotification('Failed to confirm delivery.', 'error');
    }

    this.closeModal();
  }
  
  getStatusColor(status: DeliveryStatus): string {
    switch (status) {
      case DeliveryStatus.Delivered:
        return 'bg-green-100 text-green-800';
      case DeliveryStatus.Cancelled:
        return 'bg-red-100 text-red-800';
      case DeliveryStatus.Pending:
        return 'bg-yellow-100 text-yellow-800';
      case DeliveryStatus.OutForDelivery:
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
