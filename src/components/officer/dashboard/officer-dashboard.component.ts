import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { FinancialService } from '../../../services/financial.service';
import { WalletType, User } from '../../../models/user.model';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-officer-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './officer-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficerDashboardComponent {
    authService = inject(AuthService);
    financialService = inject(FinancialService);
    userService = inject(UserService);
    currentUser = this.authService.currentUser;
    WalletType = WalletType;

    isWithdrawModalOpen = signal(false);
    withdrawalAmount = signal<number | null>(null);
    notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);

    registeredUsersCount = computed(() => {
        const officerId = this.currentUser()?.id;
        if (!officerId) {
            return 0;
        }
        return this.userService.getRegisteredPublicUsers(officerId).length;
    });

    officerTools = [
        { name: 'Register Public User', description: 'Create a new account for a public user.', icon: 'user-add', link: '/officer/register-public' },
        { name: 'Review Applications', description: 'View and process new PSY applications.', icon: 'document-search', link: '/officer/review-applications' },
        { name: 'My Team', description: 'View your subordinate officer network.', icon: 'users', link: '/officer/my-team' },
        { name: 'Schedule Visits', description: 'Plan and manage field verification visits.', icon: 'calendar', link: '/officer/schedule-visits' },
        { name: 'File Visit Reports', description: 'Submit reports after completing a visit.', icon: 'clipboard-list', link: '/officer/file-visit-reports' },
        { name: 'Deliver Medicine', description: 'Manage and confirm medicine deliveries.', icon: 'truck', link: '/officer/deliver-medicine' },
    ];

    handleWithdrawalRequest() {
        if (!this.currentUser() || !this.withdrawalAmount()) {
            this.showNotification('Invalid amount.', 'error');
            return;
        }

        const result = this.financialService.requestWithdrawal(this.currentUser()!, this.withdrawalAmount()!);
        this.showNotification(result.message, result.success ? 'success' : 'error');

        if (result.success) {
            this.closeWithdrawModal();
        }
    }

    openWithdrawModal() {
        this.isWithdrawModalOpen.set(true);
    }

    closeWithdrawModal() {
        this.isWithdrawModalOpen.set(false);
        this.withdrawalAmount.set(null);
    }
    
    showNotification(message: string, type: 'success' | 'error') {
        this.notification.set({ message, type });
        setTimeout(() => this.notification.set(null), 3000);
    }
}
