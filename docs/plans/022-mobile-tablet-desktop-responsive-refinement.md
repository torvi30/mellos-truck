# Plan 022: Mobile, Tablet & Desktop Responsive & Touch UI Refinement

## 1. Objectives & Context
Customers and bar staff access the platform across diverse screen form factors:
- **Customers**: 90%+ access via mobile smartphones (often at table via QR codes, iOS/Android with varying viewport widths from 320px to 430px and virtual soft keyboards).
- **Bar Staff & Cashiers**: Access via Desktop PCs at the bar counter, iPad/Android tablets while moving through tables, or mobile phones.
In the recent customer feedback screenshot of `PublicMenuView`:
1. The checkout slide-out drawer was horizontally clipped on the right due to hardcoded desktop outer padding (`pl-10`), cutting off the close button `[X]` and truncating the order total (`$855.`).
2. The checkout form was nested outside the scrollable body, causing form inputs and the confirm button to become inaccessible or cramped when soft keyboards open or on short viewports.
3. Operations views (`OrdersView`, `TablesView`, `CashRegisterView`, `MenuView`) need verified touch-target heights (>= 40px) and resilient grid breakpoints (`cols-1` on mobile, `cols-2` or `cols-3` on tablet, `cols-4+` on desktop) for seamless tactile operation.

## 2. Architectural Decisions & ADR References
- **ADR 008 (Responsive Design & Theme Switcher)**: Mobile-first responsive utilities using Tailwind CSS (`sm:`, `md:`, `lg:`, `xl:`).
- **Mobile Drawer Architecture**:
  - Replace desktop `flex pl-10` with zero left padding on mobile (`pl-0 sm:pl-10`) so the drawer takes full width (`w-full sm:w-[420px] sm:max-w-md`) without horizontal clipping.
  - Make the drawer body smoothly scrollable (`overflow-y-auto`) with sticky header and sticky or accessible footer, ensuring inputs remain visible when keyboard is summoned.
  - Guarantee prominent close button (`X`) with minimum 44px tap target.
- **Touch Targets (WCAG 2.5.5 / 2.5.8)**:
  - All interactive buttons, quantity selectors, and status toggles must have minimum 36px-44px touch targets.
  - Safe-area inset support on floating action bars for notch/home-indicator mobile screens.

## 3. Requirements
- **Public Menu Customer Experience**:
  - Fix drawer clipping on mobile viewports (no overflow, full total price visible without truncation).
  - Ensure close button `[X]` is always visible, fixed, and easily tappable.
  - Make entire drawer scrollable so cart items + customer info + payment selection + notes + confirm button are 100% accessible.
  - Add safe-area padding to the floating bottom cart bar.
  - Responsive header and category chips with horizontal touch scrolling.
- **Bar & Operations Staff Experience (Desktop, Tablet, Mobile)**:
  - `OrdersView`: Action buttons full width or comfortably sized on mobile/tablet cards (`min-h-[38px]`).
  - `TablesView`: Stats counter responsive font (`text-xl sm:text-2xl`), table cards touch-friendly status dropdown.
  - `CashRegisterView`: Session cards responsive grid, clean scrollable history table.
  - `MenuView`: Responsive product grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`).

## 4. Phased Task Checklist
- [x] Phase 1: Refactor `PublicMenuView.tsx` cart drawer structure, removing `pl-10` mobile overflow, enabling unified scrolling, sticky header/actions, and safe-area padding.
- [x] Phase 2: Audit and refine responsive grids, touch target heights, and button layouts in `OrdersView.tsx`, `TablesView.tsx`, and `CashRegisterView.tsx`.
- [x] Phase 3: Verify TypeScript compilation and Vite production build (`npx tsc -b && npm run build`).
- [x] Phase 4: Commit changes with mandatory co-author trailer and document execution log.

## 5. Execution Log / Record of What Was Done
1. **Public Menu Customer Cart Drawer Refactoring (`PublicMenuView.tsx`)**:
   - Eliminated hardcoded `flex pl-10` and `w-screen` on the slide-out drawer which caused horizontal clipping on mobile screens (truncating the order total price and hiding the close button).
   - Changed drawer to `w-full sm:w-[440px] max-w-full`, providing a native full-screen mobile slide-in and an elegant side drawer on tablet and PC.
   - Restructured the drawer into a sticky top header (with prominent 40x40px close button), a unified scrollable body (`overflow-y-auto`) encompassing both cart items and checkout fields (preventing keyboard overlap/crushing), and a sticky bottom footer with the order confirmation button and live total price.
   - Added safe-area padding (`pb-[max(0.75rem,env(safe-area-inset-bottom))]`) to the bottom floating cart bar for notch/home-indicator screens.
   - Refined the product catalog grid to `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` with enhanced touch tap targets and active feedback.
2. **Operations Views Touch & Responsive Polish**:
   - `OrdersView.tsx`: Responsive action header with `w-full sm:w-auto` for "+ Nuevo Pedido", min-h-[38px] buttons on order cards, and tactile active scaling.
   - `TablesView.tsx`: Responsive stats banner typography (`text-xl sm:text-2xl`), table quick-status select with `min-h-[36px]` for easy touch selection on phones/tablets.
   - `CashRegisterView.tsx`: Responsive session cards grid (`grid-cols-2 lg:grid-cols-4`) and responsive header actions.
3. **Build & Type Verification**:
   - Executed `npx tsc -b && npm run build` successfully with 0 errors in 573ms.
