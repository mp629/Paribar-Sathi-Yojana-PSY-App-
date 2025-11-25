import { Injectable, signal, inject } from '@angular/core';
import { MedicineDelivery, DeliveryStatus } from '../models/user.model';
import { Firestore, doc, collection, addDoc, getDocs, updateDoc, query, where } from "firebase/firestore";
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class DeliveryService {
  private deliveries = signal<MedicineDelivery[]>([]);
  
  private firebaseService = inject(FirebaseService);
  private firestore: Firestore;
  private deliveriesCollection;

  constructor() {
    this.firestore = this.firebaseService.firestore;
    this.deliveriesCollection = collection(this.firestore, 'deliveries');
    this.loadAllDeliveries();
  }

  async loadAllDeliveries() {
    const querySnapshot = await getDocs(this.deliveriesCollection);
    this.deliveries.set(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicineDelivery)));
  }

  async getPendingDeliveriesForOfficer(officerId: string): Promise<MedicineDelivery[]> {
    const pendingStatuses = [DeliveryStatus.Pending, DeliveryStatus.OutForDelivery];
    const q = query(this.deliveriesCollection, where("officerId", "==", officerId), where("status", "in", pendingStatuses));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicineDelivery));
  }

  async confirmDelivery(deliveryId: string, deliveryNotes: string): Promise<boolean> {
    try {
      const deliveryDocRef = doc(this.firestore, "deliveries", deliveryId);
      await updateDoc(deliveryDocRef, {
        status: DeliveryStatus.Delivered,
        deliveryNotes: deliveryNotes,
        deliveryDate: new Date().toISOString()
      });
      await this.loadAllDeliveries();
      return true;
    } catch (error) {
      console.error("Delivery confirmation failed:", error);
      return false;
    }
  }
}