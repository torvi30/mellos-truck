# Plan 023: Public Menu Category Experience, Visual Hierarchy & Live Search

## 1. Objectives & Context
In `PublicMenuView.tsx`, categories are currently rendered as small, plain text chips (`[Todo el Menú] [licores]`) without visual hierarchy, icons, or item counters. When browsing "Todo el Menú", items are dumped in a flat, unorganized grid, making it difficult for customers to distinguish between liquors, beers, cocktails, and food.
The goal is to transform the public landing page into an intuitive, visually rich digital menu:
1. **Prominent Category Navigation**:
   - Touch-friendly category pills with contextual icons (e.g. 🍾 Licores, 🍺 Cervezas, 🍸 Cócteles, ☕ Cafés, 🍔 Comidas) and item count badges.
   - Sticky navigation bar that stays accessible as customers scroll.
2. **Category-Grouped Menu Sections**:
   - When viewing "Todo el Menú", organize products under dedicated category section banners (with category name, description, and item count), mirroring a professional restaurant/bar physical menu.
   - When a specific category is selected, focus on that category with a clear breadcrumb and quick option to return to "Ver todo el menú".
3. **Live Search Bar**:
   - Provide instant keyword search (by product name or description) so customers can immediately find their favorite drink or dish without scrolling endlessly.

## 2. Architectural Decisions & ADR References
- **ADR 008 (Responsive Design & Spanish Localization)**: Intuitive mobile-first layout with smooth horizontal category scrolling and clear Spanish labels.
- **Client-Side Grouping & Filtering**:
  - Pure React state for search keyword and active category.
  - Category icon resolver helper: automatically derives appropriate emojis/icons from category name keywords.
  - Zero backend overhead: groups already fetched Firestore menu data in memory.

## 3. Requirements
- Add a live search input with clear button (`X`) in the menu header.
- Enhance category pill bar with icons, item counts, and smooth horizontal scrolling.
- When `activeCategory === 'all'` and no search term: group products under section headers for each category.
- When a category is clicked: filter directly to that category or allow instant switching.
- When searching: display search query results with match counter and empty state fallback.
- Ensure 100% responsiveness on mobile smartphones, tablets, and desktop PC.

## 4. Phased Task Checklist
- [x] Phase 1: Implement category icon resolver, live search state, and category grouping logic in `PublicMenuView.tsx`.
- [x] Phase 2: Design visual category cards/section headers and enhanced category navigation bar.
- [x] Phase 3: Verify TypeScript compilation and Vite production build (`npx tsc -b && npm run build`).
- [x] Phase 4: Commit changes with mandatory co-author trailer and document execution log.

## 5. Execution Log / Record of What Was Done
1. **Category Icon Resolver & Live Search**:
   - Implemented `getCategoryIcon` helper that parses category keywords (licor, whisky, ron, cerveza, coctel, vino, café, comida, snacks, postres) to display intuitive, colorful emojis.
   - Added `searchQuery` state and instant filter over item names and descriptions.
   - Added instant search bar with search icon and clear button (`X`).
2. **Category Navigation Bar & Visual Cards**:
   - Replaced basic text pills with rich category chips featuring emoji icons, names, and live product counter badges.
   - Added "Explorar por Categoría" visual grid when browsing "Todo el Menú", allowing customers to tap any category card to view its products.
3. **Category-Grouped Sections (Professional Menu Layout)**:
   - When browsing "Todo el Menú", items are grouped into dedicated category sections with styled headers (icon, category title, description, and item count badge).
   - When a category or search is active, displays a focused list with easy breadcrumbs to return to "Ver todo el menú".
   - Each product card displays a category tag, price, description, and quantity in cart.
4. **Validation**:
   - `npx tsc -b && npm run build` succeeded with 0 errors in 565ms.
