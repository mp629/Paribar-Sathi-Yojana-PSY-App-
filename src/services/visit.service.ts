import { Injectable, signal, inject } from '@angular/core';
import { Visit, VisitStatus, PsyApplication, ApplicationStatus } from '../models/user.model';
import { Firestore, doc, collection, addDoc, getDocs, updateDoc, query, where } from "firebase/firestore";
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class VisitService {
  private visits = signal<Visit[]>([]);
  
  private firebaseService = inject(FirebaseService);
  private firestore: Firestore;
  private visitsCollection;
  private applicationsCollection;

  constructor() {
    this.firestore = this.firebaseService.firestore;
    this.visitsCollection = collection(this.firestore, 'visits');
    this.applicationsCollection = collection(this.firestore, 'applications');
    this.loadAllVisits();
  }

  async loadAllVisits() {
    const querySnapshot = await getDocs(this.visitsCollection);
    this.visits.set(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Visit)));
  }

  async getVisitsForOfficer(officerId: string): Promise<Visit[]> {
    const q = query(this.visitsCollection, where("officerId", "==", officerId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Visit));
  }
  
  async getReportableVisitsForOfficer(officerId: string): Promise<Visit[]> {
    const q = query(this.visitsCollection, where("officerId", "==", officerId), where("status", "==", VisitStatus.Scheduled));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Visit));
  }

  async getEligibleApplicationsForOfficer(officerId: string): Promise<PsyApplication[]> {
    const eligibleStatuses = [ApplicationStatus.Pending, ApplicationStatus.MoreInfoRequired];
    const q = query(this.applicationsCollection, where("assignedOfficerId", "==", officerId), where("status", "in", eligibleStatuses));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PsyApplication));
  }

  async scheduleVisit(visitData: Omit<Visit, 'id' | 'status'>): Promise<boolean> {
    try {
      const newVisit: Omit<Visit, 'id'> = { ...visitData, status: VisitStatus.Scheduled };
      await addDoc(this.visitsCollection, newVisit);
      await this.loadAllVisits();
      return true;
    } catch(e) {
      console.error("Failed to schedule visit:", e);
      return false;
    }
  }
  
  async fileReport(visitId: string, reportNotes: string): Promise<boolean> {
    try {
      const visitDocRef = doc(this.firestore, "visits", visitId);
      await updateDoc(visitDocRef, {
        status: VisitStatus.Completed,
        reportNotes: reportNotes,
        reportDate: new Date().toISOString()
      });
      await this.loadAllVisits();
      return true;
    } catch(e) {
      console.error("Failed to file report:", e);
      return false;
    }
  }
}