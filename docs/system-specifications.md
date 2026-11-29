# System Specifications

## 1. System Overview
A pure client-side Multi-Tenant SaaS platform. It provides mathematically isolated data environments (tenants) using Firebase Firestore and Auth, entirely managed from the client side without intermediate API layers.

## 2. Authentication & Identity Flow
- **Providers:** Email/Password and Google OAuth.
- **Registration Strategy:** Closed system. No public sign-up route exists. 
- **Simplicity-First Auth:** We rely on a single, standard Firebase App instance. We intentionally avoid complex client-side workarounds for user creation to maintain a lean, easy-to-debug architecture.

## 3. Role-Based Access Control (RBAC)
Roles are mutually exclusive and hierarchical:
- `superadmin`: God-mode. Bypasses `companyId` filters. Can provision new `companies` and assign `admins` to them.
- `admin`: Tenant owner. Restricted strictly to their `companyId`. Can provision standard users/employees within their tenant.

## 4. Firestore Data Schema (TypeScript Interfaces)

```typescript
// Shared Types
type Timestamp = import('firebase/firestore').Timestamp;
type Role = 'superadmin' | 'admin' | 'user';

// Collection: /companies
export interface Company {
  id: string;             // Auto-generated Firestore ID
  name: string;           // e.g., "Los Pollos Hermanos"
  vertical: string;       // e.g., "restaurant" (For future vertical scaling)
  isActive: boolean;
  createdAt: Timestamp;
}

// Collection: /users
export interface UserProfile {
  uid: string;            // Matches Firebase Auth UID
  email: string;
  role: Role;
  companyId: string | null; // Null ONLY for superadmins
  createdAt: Timestamp;
}