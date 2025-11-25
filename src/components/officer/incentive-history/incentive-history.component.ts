import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { FinancialService } from '../../../services/financial.service';
import { TransactionType, WalletType } from '../../../models/user.model';

@Component({
  selector: 'app-incentive-history',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './incentive-history.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncentiveHistoryComponent {
  private authService = inject(AuthService);
  private financialService = inject(FinancialService);

  officerId = this.authService.currentUser()!.id;

  incentiveTransactions = computed(() => {
    return this.financialService.transactions().filter(t => 
      t.userId === this.officerId && t.wallet === WalletType.Incentive
    );
  });
  
  getTransactionColor(type: TransactionType): string {
    switch (type) {
      case TransactionType.DirectCommission:
      case TransactionType.UplineCommission:
        return 'text-green-600';
      case TransactionType.Withdrawal:
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }

  getTransactionSymbol(type: TransactionType): string {
      switch (type) {
        case TransactionType.DirectCommission:
        case TransactionType.UplineCommission:
            return '+';
        case TransactionType.Withdrawal:
            return '-';
        default:
            return '';
    }
  }
}