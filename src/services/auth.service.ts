import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserRole, UserStatus } from '../models/user.model';
import { Auth, signInWithEmailAndPassword, signOut, onAuthStateChanged, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";
import { Firestore, doc, getDoc } from "firebase/firestore";
import { UserService } from './user.service';
import { FirebaseService } from './firebase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<User | null>(null);
  router = inject(Router);
  firebaseService = inject(FirebaseService);
  userService = inject(UserService);

  auth: Auth;
  firestore: Firestore;

  private authReadyPromise: Promise<void>;
  private resolveAuthReady!: () => void;

  constructor() {
    this.auth = this.firebaseService.auth;
    this.firestore = this.firebaseService.firestore;

    this.authReadyPromise = new Promise((resolve) => {
      this.resolveAuthReady = resolve;
    });

    onAuthStateChanged(this.auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(this.firestore, "users", firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          this.currentUser.set(userDocSnap.data() as User);
        } else {
          // This case can happen if a user is deleted from Firestore but not Auth
          this.currentUser.set(null);
          await signOut(this.auth);
        }
      } else {
        this.currentUser.set(null);
      }
      this.resolveAuthReady(); // Signal that auth state is determined
    });
  }
  
  isAuthReady(): Promise<void> {
    return this.authReadyPromise;
  }

  async login(email: string, password: string): Promise<{ success: boolean, message: string }> {
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      const userDocRef = doc(this.firestore, "users", userCredential.user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        await signOut(this.auth);
        return { success: false, message: 'User profile not found.' };
      }
      
      const userData = userDocSnap.data() as User;

      if (userData.role === UserRole.Public && userData.status === UserStatus.Pending) {
         await signOut(this.auth);
         return { success: false, message: 'Your account is pending admin approval.' };
      }

      this.currentUser.set(userData);
      this.navigateToDashboard(userData.role);
      return { success: true, message: 'Login successful!' };
    } catch (error: any) {
      console.error("Login failed:", error);
      return { success: false, message: this.getFriendlyAuthError(error.code) };
    }
  }

  async logout() {
    await signOut(this.auth);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean, message: string }> {
    const user = this.auth.currentUser;
    if (!user || !user.email) {
      return { success: false, message: 'No user is currently logged in.' };
    }

    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      // Re-authenticate for security
      await reauthenticateWithCredential(user, credential);
      // Now update the password
      await updatePassword(user, newPassword);
      return { success: true, message: 'Password changed successfully.' };
    } catch (error: any) {
      console.error("Password change failed:", error);
      return { success: false, message: this.getFriendlyAuthError(error.code) };
    }
  }

  updateCurrentUser(user: User) {
      this.currentUser.set(user);
  }

  private navigateToDashboard(role: UserRole) {
    switch (role) {
      case UserRole.Public: this.router.navigate(['/public/dashboard']); break;
      case UserRole.Officer: this.router.navigate(['/officer/dashboard']); break;
      case UserRole.Admin: this.router.navigate(['/admin/dashboard']); break;
      default: this.router.navigate(['/login']); break;
    }
  }

  private getFriendlyAuthError(code: string): string {
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid credentials. Please check your email and password.';
      case 'auth/too-many-requests':
        return 'Access to this account has been temporarily disabled due to many failed login attempts. You can immediately restore it by resetting your password or you can try again later.';
      default:
        return 'An unknown error occurred during authentication.';
    }
  }
}