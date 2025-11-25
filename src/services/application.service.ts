import { Injectable, signal, inject } from '@angular/core';
import { PsyApplication, ApplicationStatus } from '../models/user.model';
import { Firestore, doc, collection, addDoc, getDocs, updateDoc, query, where } from "firebase/firestore";
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  private applications = signal<PsyApplication[]>([]);
  
  private firebaseService = inject(FirebaseService);
  private firestore: Firestore;
  private applicationsCollection;

  constructor() {
    this.firestore = this.firebaseService.firestore;
    this.applicationsCollection = collection(this.firestore, 'applications');
    this.loadAllApplications();
  }

  async loadAllApplications() {
    const querySnapshot = await getDocs(this.applicationsCollection);
    this.applications.set(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PsyApplication)));
  }

  async getApplicationsForOfficer(officerId: string): Promise<PsyApplication[]> {
    const q = query(this.applicationsCollection, where("assignedOfficerId", "==", officerId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PsyApplication));
  }

  async updateApplicationStatus(applicationId: string, newStatus: ApplicationStatus, notes: string): Promise<boolean> {
    try {
      const appDocRef = doc(this.firestore, "applications", applicationId);
      await updateDoc(appDocRef, { status: newStatus, notes: notes });
      await this.loadAllApplications(); // Refresh the signal
      return true;
    } catch (error) {
      console.error("Application status update failed:", error);
      return false;
    }
  }
}