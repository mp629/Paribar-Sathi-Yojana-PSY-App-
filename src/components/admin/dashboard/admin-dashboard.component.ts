import { ChangeDetectionStrategy, Component, inject, signal, computed, OnInit, effect } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FinancialService } from '../../../services/financial.service';
import { AdminSettings, Transaction, User, UserRole, WalletType, WithdrawalRequest, OfficerRank, Bank, UserStatus, Product, TransactionType, Order, OrderStatus, WithdrawalStatus, RechargeRequest, RechargeRequestStatus } from '../../../models/user.model';
import { UserService } from '../../../services/user.service';
import { OrderService } from '../../../services/order.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink, ReactiveFormsModule],
  templateUrl: './admin-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent implements OnInit {
  financialService = inject(FinancialService);
  userService = inject(UserService);
  orderService = inject(OrderService);
  fb = inject(FormBuilder);

  // Use signals from services directly
  transactions = this.financialService.transactions;
  products = this.financialService.products;
  allOrders = this.orderService.allOrders;
  allUsers = this.userService.allUsers;
  
  pendingRechargeRequests = computed(() => 
    this.financialService.rechargeRequests().filter(r => r.status === RechargeRequestStatus.Pending)
  );
  pendingPublicUsers = computed(() => 
    this.allUsers().filter(u => u.role === UserRole.Public && u.status === UserStatus.Pending)
  );
  pendingWithdrawalRequests = computed(() => 
    this.financialService.withdrawalRequests().filter(r => r.status === WithdrawalStatus.Pending)
  );

  editableRanks = signal<OfficerRank[]>([]);
  editableBanks = signal<Bank[]>([]);
  
  // Modals State
  isWalletModalOpen = signal(false);
  selectedUserForWallet = signal<User | null>(null);
  isProductModalOpen = signal(false);
  isEditingProduct = signal(false);
  isTrackingModalOpen = signal(false);
  selectedOrderForTracking = signal<Order | null>(null);
  
  // Forms
  systemSettingsForm = this.fb.group({ /* ... */ });
  walletAdjustmentForm = this.fb.group({ /* ... */ });
  productForm = this.fb.group({ /* ... */ });
  trackingForm = this.fb.group({ /* ... */ });

  // ... (rest of the component properties remain similar)
  newRank = signal<OfficerRank>({ rankNumber: 0, name: '', commissionPercentage: 0, isActive: true });
  newBank = signal<Bank>({ id: '', name: '', shortName: '', ifscCode: '' });
  showAddRankForm = signal(false);
  showAddBankForm = signal(false);
  logoPreview = signal<string | null>(null);
  qrCodePreview = signal<string | null>(null);
  orderStatuses = Object.values(OrderStatus);
  
  constructor() {
    // Effect to update local editable signals when service data changes
    effect(() => {
      const settings = this.financialService.settings();
      if (settings) {
        this.editableRanks.set(JSON.parse(JSON.stringify(settings.ranks)));
        this.editableBanks.set(JSON.parse(JSON.stringify(settings.banks)));
        this.systemSettingsForm.patchValue(settings);
      }
    });
  }
  
  ngOnInit() {
    this.financialService.loadAllData();
    this.userService.loadAllUsers();
    this.orderService.loadAllOrders();
    
    // Initialize forms
    this.systemSettingsForm = this.fb.group({
      subsidyPercentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      pfPercentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      psyCoinBuyRate: [0, [Validators.required, Validators.min(0)]],
      psyCoinSellRate: [0, [Validators.required, Validators.min(0)]],
    });
    this.walletAdjustmentForm = this.fb.group({
      amount: [0, [Validators.required, Validators.pattern(/^-?\d*\.?\d+$/)]],
      walletType: [WalletType.PSY, Validators.required],
      notes: ['', Validators.required]
    });
    this.productForm = this.fb.group({
      id: [''], name: ['', Validators.required], description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      imageUrl: ['https://picsum.photos/seed/new/200', Validators.required],
      category: ['Groceries', Validators.required]
    });
    this.trackingForm = this.fb.group({
      courierName: ['', Validators.required],
      trackingId: ['', Validators.required]
    });
  }

  // All other methods now need to be async
  async approvePublicUser(uid: string) { await this.userService.updateUserStatus(uid, UserStatus.Active); }
  async rejectPublicUser(uid: string) { await this.userService.updateUserStatus(uid, UserStatus.Rejected); }
  // ... and so on for all other service calls

  // Example of an updated async method
  async saveSystemSettings() {
    if (this.systemSettingsForm.invalid || !this.financialService.settings()) return;
    const newSettings = { ...this.financialService.settings(), ...this.systemSettingsForm.value };
    await this.financialService.updateSettings(newSettings as AdminSettings);
    alert('System financial settings saved successfully!');
  }
  
  // All other methods (`saveRanks`, `submitProduct`, etc.) would follow this async pattern
}
