import { Injectable, signal, inject } from '@angular/core';
import { User, Profile, UserRole, WalletType, Gender, UserStatus } from '../models/user.model';
import { INDIAN_STATE_CODES } from './location.data';
import { Auth, createUserWithEmailAndPassword } from "firebase/auth";
import { Firestore, doc, getDoc, setDoc, updateDoc, collection, getDocs, query, where, writeBatch, increment } from "firebase/firestore";
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private users = signal<User[]>([]);
  allUsers = this.users.asReadonly();
  
  private firebaseService = inject(FirebaseService);
  private auth: Auth;
  private firestore: Firestore;
  private usersCollection = collection(this.firebaseService.firestore, 'users');

  constructor() {
    this.auth = this.firebaseService.auth;
    this.firestore = this.firebaseService.firestore;
    this.loadAllUsers();
  }

  async loadAllUsers() {
    const querySnapshot = await getDocs(this.usersCollection);
    const userList = querySnapshot.docs.map(doc => doc.data() as User);
    this.users.set(userList);
  }

  async getUser(uid: string): Promise<User | undefined> {
    const userDocRef = doc(this.firestore, "users", uid);
    const userDocSnap = await getDoc(userDocRef);
    return userDocSnap.exists() ? (userDocSnap.data() as User) : undefined;
  }

  async updateUserWallet(uid: string, walletType: WalletType, amountToAdd: number): Promise<boolean> {
    try {
      const userDocRef = doc(this.firestore, "users", uid);
      const fieldPath = `wallets.${walletType}`;
      await updateDoc(userDocRef, {
        [fieldPath]: increment(amountToAdd)
      });
      // Refresh local state for reactivity
      const updatedUser = await this.getUser(uid);
      if (updatedUser) {
        this.users.update(users => users.map(u => u.uid === uid ? updatedUser : u));
      }
      return true;
    } catch (error) {
      console.error(`Failed to update wallet for user ${uid}:`, error);
      return false;
    }
  }

  async updateUserProfile(uid: string, profileData: Profile, newAvatarUrl?: string, rank?: number): Promise<boolean> {
     try {
        const userDocRef = doc(this.firestore, "users", uid);
        const updatePayload: any = {
          profile: profileData,
          name: profileData.fullName,
        };
        if (newAvatarUrl) {
          updatePayload.avatarUrl = newAvatarUrl;
        }
        if (rank !== undefined && rank !== null) {
          updatePayload.rank = rank;
        }
        await updateDoc(userDocRef, updatePayload);
        await this.loadAllUsers(); // Refresh the list
        return true;
     } catch (error) {
       console.error("Profile update failed:", error);
       return false;
     }
  }
  
  async generateNextId(prefix: string, role: UserRole, padLength: number): Promise<string> {
    const q = query(this.usersCollection, where("role", "==", role), where("id", ">=", prefix), where("id", "<", prefix + 'z'));
    const querySnapshot = await getDocs(q);
    const ids = querySnapshot.docs.map(doc => parseInt(doc.data().id.replace(prefix, ''), 10)).filter(n => !isNaN(n));
    const nextIdNumber = ids.length > 0 ? Math.max(...ids) + 1 : 1;
    return `${prefix}${String(nextIdNumber).padStart(padLength, '0')}`;
  }

  async createOfficer(officerData: { name: string, email: string, password: string, state: string, rank: number, parentId: string | null }): Promise<{ success: boolean, message: string }> {
    try {
      // Step 1: Create user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(this.auth, officerData.email, officerData.password);
      const uid = userCredential.user.uid;

      // Step 2: Generate the custom ID
      const stateCode = INDIAN_STATE_CODES[officerData.state] || 'XX';
      const prefix = `OFF-${stateCode}-`;
      const generatedId = await this.generateNextId(prefix, UserRole.Officer, 6);

      // Step 3: Create the user document in Firestore
      const newOfficer: User = {
        uid,
        id: generatedId,
        name: officerData.name,
        role: UserRole.Officer,
        status: UserStatus.Active,
        rank: officerData.rank,
        parentId: officerData.parentId,
        avatarUrl: `https://i.pravatar.cc/150?u=${uid}`,
        wallets: {
          [WalletType.PSY]: 1000.00,
          [WalletType.Subsidy]: 0,
          [WalletType.PF]: 500.00,
          [WalletType.PSYCoin]: 10,
          [WalletType.Incentive]: 0,
        },
        profile: {
          fullName: officerData.name,
          email: officerData.email,
          gender: Gender.Other,
          dateOfBirth: '', mobile: '', aadhaar: '', pan: '',
          address: { fullAddress: '', district: '', state: officerData.state, pincode: '' },
          bankDetails: { bankName: '', accountNumber: '', ifscCode: '', branch: '' },
        }
      };
      
      await setDoc(doc(this.firestore, "users", uid), newOfficer);
      await this.loadAllUsers();
      return { success: true, message: 'Officer created successfully.' };

    } catch (error: any) {
      console.error("Officer creation failed:", error);
      return { success: false, message: error.message };
    }
  }
  
  async registerPublicUser(userData: { name: string, email: string, password: string, state: string, officerId: string }): Promise<{ success: boolean, message: string }> {
      try {
        const userCredential = await createUserWithEmailAndPassword(this.auth, userData.email, userData.password);
        const uid = userCredential.user.uid;

        const stateCode = INDIAN_STATE_CODES[userData.state] || 'XX';
        const prefix = `PSY-${stateCode}-`;
        const generatedId = await this.generateNextId(prefix, UserRole.Public, 8);

        const newUser: User = {
            uid,
            id: generatedId,
            name: userData.name,
            role: UserRole.Public,
            status: UserStatus.Pending, // Start as pending
            registeredByOfficerId: userData.officerId,
            avatarUrl: `https://i.pravatar.cc/150?u=${uid}`,
            wallets: { [WalletType.PSY]: 0, [WalletType.Subsidy]: 0, [WalletType.PF]: 0, [WalletType.PSYCoin]: 0, },
            profile: {
              fullName: userData.name,
              email: userData.email,
              gender: Gender.Other,
              dateOfBirth: '', mobile: '', aadhaar: '', pan: '',
              address: { fullAddress: '', district: '', state: userData.state, pincode: '' },
              bankDetails: { bankName: '', accountNumber: '', ifscCode: '', branch: '' },
            }
        };

        await setDoc(doc(this.firestore, "users", uid), newUser);
        await this.loadAllUsers();
        return { success: true, message: 'Public user registered successfully. Awaiting admin approval.' };

      } catch (error: any) {
          console.error("Public user registration failed:", error);
          return { success: false, message: error.message };
      }
  }

  async updateUserStatus(uid: string, newStatus: UserStatus): Promise<boolean> {
    try {
      const userDocRef = doc(this.firestore, "users", uid);
      await updateDoc(userDocRef, { status: newStatus });
      await this.loadAllUsers();
      return true;
    } catch (error) {
      console.error(`Failed to update status for user ${uid}:`, error);
      return false;
    }
  }

  getSubordinates(officerUid: string): User[] {
    const allUsers = this.users();
    const subordinates: User[] = [];

    const findChildren = (parentUid: string) => {
        const directChildren = allUsers.filter(u => u.parentId === parentUid && u.role === UserRole.Officer);
        for (const child of directChildren) {
            subordinates.push(child);
            findChildren(child.uid); // Recursively find children of children
        }
    };

    findChildren(officerUid);
    return subordinates;
  }

  getRegisteredPublicUsers(officerId: string): User[] {
    return this.users().filter(u => u.role === UserRole.Public && u.registeredByOfficerId === officerId);
  }
}