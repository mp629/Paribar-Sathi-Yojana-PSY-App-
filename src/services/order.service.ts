import { Injectable, signal, inject } from '@angular/core';
import { Order, OrderStatus, Product } from '../models/user.model';
import { Firestore, doc, collection, addDoc, getDocs, updateDoc, query, where } from "firebase/firestore";
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orders = signal<Order[]>([]);
  allOrders = this.orders.asReadonly();
  
  private firebaseService = inject(FirebaseService);
  private firestore: Firestore;
  private ordersCollection;

  constructor() {
    this.firestore = this.firebaseService.firestore;
    this.ordersCollection = collection(this.firestore, 'orders');
    this.loadAllOrders();
  }
  
  async loadAllOrders() {
      const querySnapshot = await getDocs(this.ordersCollection);
      this.orders.set(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
  }

  async getOrdersForUser(userId: string): Promise<Order[]> {
    const q = query(this.ordersCollection, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
  }

  async createOrder(userId: string, product: Product): Promise<boolean> {
    try {
      const newOrder: Omit<Order, 'id'> = {
        userId: userId,
        orderDate: new Date().toISOString(),
        items: [{
          productId: product.id,
          productName: product.name,
          price: product.price
        }],
        totalAmount: product.price,
        status: OrderStatus.Processing
      };
      await addDoc(this.ordersCollection, newOrder);
      await this.loadAllOrders();
      return true;
    } catch (error) {
      console.error("Order creation failed:", error);
      return false;
    }
  }

  async updateOrderStatus(orderId: string, newStatus: OrderStatus): Promise<boolean> {
    try {
        const orderDocRef = doc(this.firestore, "orders", orderId);
        const updatePayload: any = { status: newStatus };
        if (newStatus !== OrderStatus.Shipped && newStatus !== OrderStatus.Delivered) {
            updatePayload.courierName = null;
            updatePayload.trackingId = null;
        }
        await updateDoc(orderDocRef, updatePayload);
        await this.loadAllOrders();
        return true;
    } catch (error) {
        console.error("Order status update failed:", error);
        return false;
    }
  }
  
  async addTrackingToOrder(orderId: string, courierName: string, trackingId: string): Promise<boolean> {
    try {
        const orderDocRef = doc(this.firestore, "orders", orderId);
        await updateDoc(orderDocRef, {
            courierName,
            trackingId,
            status: OrderStatus.Shipped
        });
        await this.loadAllOrders();
        return true;
    } catch (error) {
        console.error("Adding tracking info failed:", error);
        return false;
    }
  }
}