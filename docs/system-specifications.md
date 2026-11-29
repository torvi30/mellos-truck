# System Specifications

## 1. System Overview
A pure client-side Multi-Tenant SaaS platform. It provides mathematically isolated data environments (tenants) using Firebase Firestore and Auth, entirely managed from the client side without intermediate API layers ([ADR 001](./ADRs/001-stack-and-architecture.md), [ADR 002](./ADRs/002-backend-and-tenancy.md)).

## 2. Authentication & Identity Flow
- **Providers:** Email/Password and Google OAuth.
- **Registration Strategy:** Closed system. No public sign-up route exists. 
- **Simplicity-First Auth:** Standard Firebase App instance with real-time auth state observer.

## 3. Role-Based Access Control (RBAC)
Roles are mutually exclusive and hierarchical ([ADR 003](./ADRs/003-security-and-rbac.md)):
- `superadmin`: God-mode. Bypasses `companyId` filters. Can provision new `companies` and switch tenant context globally.
- `admin`: Tenant owner. Restricted strictly to their `companyId`. Can provision users/employees and edit company branding/settings.
- `user`: Standard tenant employee (e.g. bartender, waiter, workshop mechanic). Limited to day-to-day operational views.

---

## 4. Multi-Tenant Business Verticals

### Vertical A: Bar & Café (`company.vertical === 'bar' | 'restaurant' | 'cafe'`)
- `/menu_categories`
- `/menu_items`
- `/orders`
- `/tables`
- `/cash_registers`
- `/reservations`

### Vertical B: Heavy Truck Workshop & Patio (`company.vertical === 'workshop' | 'truck' | 'taller'`)
- `/work_orders`: Patio work orders with 5 stages (`Ingreso`, `Taller`, `Pintura`, `Terminado`, `Entregado`), assigned parts, labor cost, and magic tokens.
- `/workshop_parts`: Container inventory with SKU, stock, min stock alert, category, and direct Cloudinary image.
- `/workshop_quotes`: Inbound prospective quotes from the public landing.
- `/workshop_clients`: Workshop customer directory with WhatsApp link.
- `/workshop_vehicles`: Heavy truck fleet registry (Kenworth, Mack, Peterbilt, Freightliner, International).
- `/workshop_showroom`: 4K vehicle transformation showcases with Before/After sliders and inspection hotspots.
- `/workshop_landing_configs`: CMS settings for public workshop landing (`/:companyTag/taller`).

---

## 5. Security Model (ADR 002 & ADR 006)
Every single Firestore query executed by non-superadmin users MUST include:
```typescript
query(collection(db, 'collection_name'), where('companyId', '==', currentUser.companyId))
```
Firestore declarative security rules are deployed to Google Cloud to mathematically enforce this constraint.
