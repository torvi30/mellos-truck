import type { Timestamp } from 'firebase/firestore';

// ===================================================================
// Menu Domain
// ===================================================================

export interface MenuCategory {
  id?: string;
  companyId: string;
  name: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export interface MenuItem {
  id?: string;
  companyId: string;
  categoryId: string;
  categoryName?: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string | null;
  isAvailable: boolean;
  sortOrder: number;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

// ===================================================================
// Tables Domain
// ===================================================================

export type TableStatus = 'libre' | 'ocupada' | 'reservada';

export interface Table {
  id?: string;
  companyId: string;
  number: number;
  name: string;
  capacity: number;
  status: TableStatus;
  currentOrderId?: string | null;
  location?: string | null; // e.g. "terraza", "interior", "barra"
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

// ===================================================================
// Orders Domain
// ===================================================================

export type OrderStatus =
  | 'pendiente'
  | 'en_preparacion'
  | 'listo'
  | 'entregado'
  | 'pagado'
  | 'cancelado';

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface Order {
  id?: string;
  companyId: string;
  tableId: string;
  tableName: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  notes?: string;
  customerName?: string;
  customerPhone?: string;
  paymentMethod?: string;
  origin?: 'pos' | 'qr_mesa' | 'landing';
  createdByUid: string;
  createdByName?: string;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
  paidAt?: Timestamp | string | null;
}

// ===================================================================
// Inventory Domain
// ===================================================================

export type InventoryUnit = 'unidad' | 'kg' | 'g' | 'l' | 'ml' | 'caja' | 'bolsa' | 'paquete';

export interface InventoryItem {
  id?: string;
  companyId: string;
  name: string;
  unit: InventoryUnit;
  currentStock: number;
  minStock: number;
  costPerUnit: number;
  imageUrl?: string | null;
  supplier?: string;
  notes?: string;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

// ===================================================================
// Cash Register / POS Domain
// ===================================================================

export type CashSessionStatus = 'abierta' | 'cerrada';

export interface CashSession {
  id?: string;
  companyId: string;
  status: CashSessionStatus;
  openedByUid: string;
  openedByName?: string;
  closedByUid?: string | null;
  openingBalance: number;
  closingBalance?: number | null;
  totalSales: number;
  totalOrders: number;
  notes?: string;
  openedAt?: Timestamp | string | null;
  closedAt?: Timestamp | string | null;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

// ===================================================================
// Reservations Domain
// ===================================================================

export type ReservationStatus = 'pendiente' | 'confirmada' | 'cancelada' | 'completada';

export interface Reservation {
  id?: string;
  companyId: string;
  guestName: string;
  guestPhone?: string;
  guestEmail?: string;
  partySize: number;
  tableId?: string | null;
  tableName?: string | null;
  date: string; // ISO date string YYYY-MM-DD
  time: string; // HH:mm
  status: ReservationStatus;
  notes?: string;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}
