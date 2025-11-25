import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { OrderService } from '../../../services/order.service';
import { Order, OrderStatus } from '../../../models/user.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './orders.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersComponent {
  private authService = inject(AuthService);
  private orderService = inject(OrderService);

  currentUser = this.authService.currentUser;

  userOrders = computed(() => {
    const userId = this.currentUser()?.id;
    if (!userId) return [];
    return this.orderService.getOrdersForUser(userId);
  });

  getStatusColor(status: OrderStatus): string {
    switch (status) {
      case OrderStatus.Delivered:
        return 'bg-green-100 text-green-800';
      case OrderStatus.Cancelled:
        return 'bg-red-100 text-red-800';
      case OrderStatus.Processing:
        return 'bg-yellow-100 text-yellow-800';
      case OrderStatus.Shipped:
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}
