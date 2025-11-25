import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { FinancialService } from '../../../services/financial.service';
import { WalletType, Transaction, TransactionType, User } from '../../../models/user.model';

@Component({
  selector: 'app-wallet',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './wallet.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WalletComponent {
  authService = inject(AuthService);
  financialService = inject(FinancialService);

  currentUser = this.authService.currentUser;
  settings = this.financialService.settings;
  
  // Make WalletType enum available in the template
  WalletType = WalletType;

  userTransactions = computed(() => {
    const userId = this.currentUser()?.id;
    if (!userId) return [];
    return this.financialService.transactions().filter(t => t.userId === userId);
  });
  
  walletDetails = [
    { type: WalletType.PSY, icon: 'wallet', color: 'rose' },
    { type: WalletType.Subsidy, icon: 'gift', color: 'green' },
    { type: WalletType.PF, icon: 'shield-check', color: 'blue' },
    { type: WalletType.PSYCoin, icon: 'currency-dollar', color: 'yellow' }
  ];

  // --- Modal State & Form Models ---
  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);
  
  isRechargeModalOpen = signal(false);
  rechargeAmount = signal<number | null>(null);
  rechargeTxnId = signal('');
  
  isWithdrawModalOpen = signal(false);
  withdrawAmount = signal<number | null>(null);

  // --- PSY Wallet Recharge Logic ---
  openRechargeModal() {
    this.isRechargeModalOpen.set(true);
  }

  closeRechargeModal() {
    this.isRechargeModalOpen.set(false);
    this.rechargeAmount.set(null);
    this.rechargeTxnId.set('');
  }
  
  submitRechargeRequest() {
    const user = this.currentUser();
    const amount = this.rechargeAmount();
    const txnId = this.rechargeTxnId();
    if (!user || !amount || !txnId) {
      this.showNotification('Please enter a valid amount and transaction ID.', 'error');
      return;
    }
    const result = this.financialService.createRechargeRequest(user, amount, txnId);
    this.showNotification(result.message, result.success ? 'success' : 'error');
    if (result.success) {
      this.closeRechargeModal();
    }
  }

  // --- Subsidy Wallet Withdrawal Logic ---
  openWithdrawModal() {
    this.isWithdrawModalOpen.set(true);
  }
  
  closeWithdrawModal() {
    this.isWithdrawModalOpen.set(false);
    this.withdrawAmount.set(null);
  }
  
  submitWithdrawRequest() {
    const user = this.currentUser();
    const amount = this.withdrawAmount();
    if (!user || !amount) {
      this.showNotification('Please enter a valid amount.', 'error');
      return;
    }
    const result = this.financialService.requestSubsidyWithdrawal(user, amount);
    this.showNotification(result.message, result.success ? 'success' : 'error');
    if (result.success) {
      this.closeWithdrawModal();
    }
  }

  // --- UI Helpers ---
  getTransactionColor(type: string): string {
    switch (type) {
        case TransactionType.AdminCredit:
        case TransactionType.Credit:
        case TransactionType.Subsidy:
            return 'text-green-600';
        case TransactionType.AdminDebit:
        case TransactionType.Debit:
            return 'text-red-600';
        case TransactionType.PF:
            return 'text-blue-600';
        case TransactionType.CoinPurchase:
        case TransactionType.CoinSell:
            return 'text-yellow-600';
        default:
            return 'text-gray-600';
    }
  }

  private showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }

  // --- Mock PSY Coin Actions ---
  buyPsyCoins() { alert('Buying PSY Coins is not implemented yet.'); }
  sellPsyCoins() { alert('Selling PSY Coins is not implemented yet.'); }
}