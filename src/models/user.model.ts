export enum UserRole {
  Public = 'Public',
  Officer = 'Officer',
  Admin = 'Admin',
}

export enum UserStatus {
  Pending = 'Pending',
  Active = 'Active',
  Rejected = 'Rejected',
}

export enum WalletType {
  PSY = 'PSY Wallet',
  Subsidy = 'Subsidy Wallet',
  PF = 'PF Wallet',
  PSYCoin = 'PSY Coin Wallet',
  Incentive = 'Incentive Wallet',
}

export interface Wallets {
  [WalletType.PSY]: number;
  [WalletType.Subsidy]: number;
  [WalletType.PF]: number;
  [WalletType.PSYCoin]: number;
  [WalletType.Incentive]?: number; // Optional, only for officers
}

export enum Gender {
    Male = 'Male',
    Female = 'Female',
    Other = 'Other'
}

export interface BankDetails {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    branch: string;
}

export interface Address {
    fullAddress: string;
    district: string;
    state: string;
    pincode: string;
}

export interface Profile {
    fullName: string;
    gender: Gender;
    dateOfBirth: string; // YYYY-MM-DD
    mobile: string;
    email: string;
    aadhaar: string;
    pan: string;
    address: Address;
    bankDetails: BankDetails;
}

export interface User {
  uid: string; // Firebase Auth User ID
  id: string; // Application-specific ID (e.g., PSY-WB-00000001)
  name: string;
  role: UserRole;
  // Password is no longer stored here; it's managed by Firebase Auth.
  status?: UserStatus; // For admin approval of new users
  avatarUrl?: string; // Will store Firebase Storage URL
  wallets: Wallets;
  profile?: Profile;
  // Officer-specific properties
  rank?: number; // Corresponds to OfficerRank.rankNumber
  parentId?: string | null; // UID of the upline officer
  // Public-specific properties
  registeredByOfficerId?: string; // Application-specific ID of the officer
}

export enum TransactionType {
  Credit = 'Credit',
  Debit = 'Debit',
  Subsidy = 'Subsidy',
  PF = 'PF Contribution',
  DirectCommission = 'Direct Commission',
  UplineCommission = 'Upline Commission',
  CoinPurchase = 'Coin Purchase',
  CoinSell = 'Coin Sell',
  Withdrawal = 'Withdrawal',
  AdminCredit = 'Admin Credit',
  AdminDebit = 'Admin Debit',
}

export interface Transaction {
  id: string; // Firestore Document ID
  userId: string; // User's UID
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  wallet: WalletType;
}

export interface Product {
  id: string; // Firestore Document ID
  name: string;
  price: number;
  imageUrl: string;
  category: string;
  description?: string;
}

export interface OfficerRank {
  rankNumber: number;
  name: string;
  commissionPercentage: number;
  isActive: boolean;
}

export interface Bank {
  id: string;
  name: string;
  ifscCode: string;
  shortName: string;
}

export interface AdminSettings {
  subsidyPercentage: number;
  pfPercentage: number;
  psyCoinBuyRate: number;
  psyCoinSellRate: number;
  ranks: OfficerRank[];
  banks: Bank[];
  appLogoUrl?: string;
  rechargeQrCodeUrl?: string;
}

export enum WithdrawalStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
}

export interface WithdrawalRequest {
    id: string; // Firestore Document ID
    userId: string; // User's UID
    userName: string;
    userRole: UserRole;
    amount: number;
    requestDate: string;
    status: WithdrawalStatus;
    walletType: WalletType;
}

export enum ApplicationStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
  MoreInfoRequired = 'More Info Required',
}

export interface PsyApplication {
  id: string; // Firestore Document ID
  applicantId: string; // User's UID
  applicantName: string;
  submissionDate: string; // YYYY-MM-DD
  status: ApplicationStatus;
  assignedOfficerId: string; // Officer's UID
  notes?: string;
}

export enum VisitStatus {
  Scheduled = 'Scheduled',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export interface Visit {
  id: string; // Firestore Document ID
  applicationId: string;
  applicantName: string;
  officerId: string; // Officer's UID
  visitDateTime: string; // ISO 8601 format
  status: VisitStatus;
  notes?: string;
  reportNotes?: string;
  reportDate?: string; // ISO 8601 format
}

export enum DeliveryStatus {
  Pending = 'Pending',
  OutForDelivery = 'Out for Delivery',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled',
}

export interface MedicineDelivery {
  id: string; // Firestore Document ID
  applicationId: string;
  applicantName: string;
  officerId: string; // Officer's UID
  deliveryAddress: string;
  medicines: string[]; // Array of medicine names
  status: DeliveryStatus;
  deliveryNotes?: string;
  deliveryDate?: string; // ISO 8601 format
}

export enum OrderStatus {
  Processing = 'Processing',
  Shipped = 'Shipped',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled',
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
}

export interface Order {
  id: string; // Firestore Document ID
  userId: string; // User's UID
  orderDate: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  courierName?: string;
  trackingId?: string;
}

export enum RechargeRequestStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
}

export interface RechargeRequest {
  id: string; // Firestore Document ID
  userId: string; // User's UID
  userName: string;
  amount: number;
  transactionId: string;
  requestDate: string;
  status: RechargeRequestStatus;
}