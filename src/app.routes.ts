import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { UserRole } from './models/user.model';

export const APP_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(c => c.LoginComponent),
  },
  {
    path: 'public',
    loadComponent: () => import('./components/public/public-layout.component').then(c => c.PublicLayoutComponent),
    canActivate: [authGuard],
    data: { role: UserRole.Public },
    children: [
      { path: 'dashboard', loadComponent: () => import('./components/public/dashboard/public-dashboard.component').then(c => c.PublicDashboardComponent) },
      { path: 'services', loadComponent: () => import('./components/public/services/services.component').then(c => c.ServicesComponent) },
      { path: 'wallet', loadComponent: () => import('./components/public/wallet/wallet.component').then(c => c.WalletComponent) },
      { path: 'profile', loadComponent: () => import('./components/public/profile/public-profile.component').then(c => c.PublicProfileComponent) },
      { path: 'orders', loadComponent: () => import('./components/public/orders/orders.component').then(c => c.OrdersComponent) },
      { path: 'psy-card', loadComponent: () => import('./components/public/psy-card/psy-card.component').then(c => c.PsyCardComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: 'officer',
    loadComponent: () => import('./components/officer/officer-layout.component').then(c => c.OfficerLayoutComponent),
    canActivate: [authGuard],
    data: { role: UserRole.Officer },
     children: [
      { path: 'dashboard', loadComponent: () => import('./components/officer/dashboard/officer-dashboard.component').then(c => c.OfficerDashboardComponent) },
      { path: 'profile', loadComponent: () => import('./components/officer/profile/officer-profile.component').then(c => c.OfficerProfileComponent) },
      { path: 'review-applications', loadComponent: () => import('./components/officer/review-applications/review-applications.component').then(c => c.ReviewApplicationsComponent) },
      { path: 'my-team', loadComponent: () => import('./components/officer/my-team/my-team.component').then(c => c.MyTeamComponent) },
      { path: 'register-public', loadComponent: () => import('./components/officer/public-register/public-register.component').then(c => c.PublicRegisterComponent) },
      { path: 'schedule-visits', loadComponent: () => import('./components/officer/schedule-visits/schedule-visits.component').then(c => c.ScheduleVisitsComponent) },
      { path: 'my-registrations', loadComponent: () => import('./components/officer/my-registrations/my-registrations.component').then(c => c.MyRegistrationsComponent) },
      { path: 'file-visit-reports', loadComponent: () => import('./components/officer/file-visit-reports/file-visit-reports.component').then(c => c.FileVisitReportsComponent) },
      { path: 'deliver-medicine', loadComponent: () => import('./components/officer/deliver-medicine/deliver-medicine.component').then(c => c.DeliverMedicineComponent) },
      { path: 'incentive-history', loadComponent: () => import('./components/officer/incentive-history/incentive-history.component').then(c => c.IncentiveHistoryComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: 'admin',
    loadComponent: () => import('./components/admin/admin-layout.component').then(c => c.AdminLayoutComponent),
    canActivate: [authGuard],
    data: { role: UserRole.Admin },
     children: [
      { path: 'dashboard', loadComponent: () => import('./components/admin/dashboard/admin-dashboard.component').then(c => c.AdminDashboardComponent) },
      { path: 'user/:id/edit', loadComponent: () => import('./components/admin/user-edit/user-edit.component').then(c => c.UserEditComponent) },
      { path: 'create-officer', loadComponent: () => import('./components/admin/officer-create/officer-create.component').then(c => c.OfficerCreateComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/login' // Default fallback to login
  }
];