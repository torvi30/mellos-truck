# Plan 020: Admin Customizable Public Payment Methods

## 1. Objectives & Context
The user requested that the payment method options displayed in the public QR table ordering drawer ("Efectivo en Mesa", "Transferencia (Nequi / Daviplata)", "Datáfono / Tarjeta") be configurable directly from the Admin configuration view (`TenantSettingsView`).
This enables each tenant/establishment to:
- Enable or disable specific payment methods based on their operational reality (e.g., disable dataphone if out of service, disable cash if pre-pay only).
- Customize payment method labels (e.g., "Transferencia Bancolombia / Nequi").
- Provide payment instructions or account details (e.g., Nequi phone number, account number, or notes for the waiter).
- Add custom payment methods (e.g., "Pago en Barra", "QR Bancolombia", "Daviplata").

## 2. Architectural Decisions & ADR References
- **ADR 002 (Multi-Tenant Data Isolation)**: Payment options are stored directly inside the tenant's `/companies/{companyId}` document (`paymentMethods: CompanyPaymentMethod[]`).
- **ADR 011 (Table QR Codes & Public Ordering Landing)**: The public ordering drawer dynamically reads the tenant's configured payment options instead of using hardcoded `<option>` tags.
- **ADR 012 (Custom Company Public Links & White-Label Customization)**: Establishments have full autonomy to customize customer-facing storefront settings.

## 3. Requirements
- Define `CompanyPaymentMethod` interface and `DEFAULT_PAYMENT_METHODS` in `src/types/company.ts`.
- Update `src/services/companyService.ts` and `src/hooks/useCompanies.ts` to map and persist `paymentMethods` in `/companies/{companyId}`.
- In `TenantSettingsView.tsx`, build a clean, interactive section:
  - Toggle switch/checkbox to enable/disable each method.
  - Text input for custom method name.
  - Text input/textarea for optional payment instructions (e.g. "Nequi: 3225466673").
  - Action to add new custom payment methods and remove existing ones.
  - Save button to persist methods.
- In `PublicMenuView.tsx`, dynamically render the enabled payment methods in the checkout drawer:
  - Display configured names in the `<select>`.
  - If a selected method contains `instructions`, display an informative tip card below the selector so the customer knows how to pay.
  - Forward the selected payment method name to `createPublicOrder` and the WhatsApp notification string.
- Zero regression on existing builds and types.

## 4. Phased Task Checklist
- [x] Phase 1: Update `src/types/company.ts` with `CompanyPaymentMethod` and `DEFAULT_PAYMENT_METHODS`.
- [x] Phase 2: Update `src/services/companyService.ts` and `src/hooks/useCompanies.ts` to handle `paymentMethods`.
- [x] Phase 3: Implement Payment Methods management UI in `src/views/tenant/TenantSettingsView.tsx`.
- [x] Phase 4: Dynamically integrate payment methods & instructions in `src/views/public/PublicMenuView.tsx`.
- [x] Phase 5: Verify build (`npx tsc -b && npm run build`) and test functionality.
- [x] Phase 6: Commit changes with mandatory co-author trailer and record execution log.

## 5. Execution Log / Record of What Was Done
1. **Types Definition**:
   - Created `CompanyPaymentMethod` interface in `src/types/company.ts` with `id`, `name`, `enabled`, and optional `instructions`.
   - Defined `DEFAULT_PAYMENT_METHODS` fallback array ("Efectivo en Mesa", "Transferencia (Nequi / Daviplata)", "Datáfono / Tarjeta").
2. **Service & Hook Enhancements**:
   - Updated `src/services/companyService.ts` to map `paymentMethods` in `fetchCompanies`, `fetchCompanyById`, and `fetchCompanyBySlugOrId`.
   - Updated `updateCompanyProfile` and `useCompanies` to support `Partial<Company>` updates in Firestore.
3. **Tenant Administration UI**:
   - Added a dedicated card "Métodos de Pago para Pedidos en Mesa (QR)" in `TenantSettingsView.tsx`.
   - Supported enabling/disabling methods, editing method names inline, adding custom payment instructions/account details, adding new methods, deleting methods, and saving to `/companies/{companyId}`.
4. **Public Landing & QR Order Drawer Integration**:
   - Updated `PublicMenuView.tsx` to read the company's configured `paymentMethods`.
   - Rendered only enabled methods in the checkout dropdown.
   - Added a payment instructions callout box (`Sparkles`) when a method with instructions is selected.
   - Dynamically included the chosen payment method in order creation and the generated WhatsApp confirmation message.
5. **Validation**:
   - `npx tsc -b && npm run build` compiled cleanly with zero errors.
6. **Vertical Agnostic Notes Label**:
   - Replaced specific label 'Notas para la Cocina / Barra (opcional)' with generic 'Notas (opcional)' and updated placeholder to 'ej. Instrucciones o notas para tu pedido...' so it works seamlessly for any business vertical without domain clash.
