import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/user.model';
import { FinancialService } from '../../services/financial.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  authService = inject(AuthService);
  financialService = inject(FinancialService);

  settings = this.financialService.settings;

  email = signal('');
  password = signal('');
  errorMessage = signal('');
  isLoading = signal(false);

  async onLogin() {
    this.errorMessage.set('');
    this.isLoading.set(true);
    const result = await this.authService.login(this.email(), this.password());
    if (!result.success) {
      this.errorMessage.set(result.message);
    }
    this.isLoading.set(false);
  }
}
