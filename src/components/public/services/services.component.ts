import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { FinancialService } from '../../../services/financial.service';
import { AuthService } from '../../../services/auth.service';
import { Product } from '../../../models/user.model';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [NgOptimizedImage],
  templateUrl: './services.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesComponent {
  financialService = inject(FinancialService);
  authService = inject(AuthService);
  
  products = this.financialService.products;
  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);

  buyProduct(product: Product) {
    const currentUser = this.authService.currentUser();
    if (!currentUser) {
      this.showNotification('You must be logged in to make a purchase.', 'error');
      return;
    }
    
    const result = this.financialService.makePurchase(currentUser, product);
    
    this.showNotification(result.message, result.success ? 'success' : 'error');
  }

  showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }
}