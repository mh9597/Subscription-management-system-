# Stitch UI Integration Map

This maps each Stitch UI folder under `stitch_subscription_manager_ui/` to where it is applied in the Next.js project.

## Applied Screens

- `dashboard_overview_1`, `dashboard_overview_2`
  - Applied to: `frontend/src/app/(dashboard)/page.js`
  - Notes: Command-center layout, stats hero, cards, activity list, FAB.

- `all_subscriptions`
  - Applied to: `frontend/src/app/(dashboard)/subscriptions/page.js`
  - Notes: Card-grid visual style and summary module.

- `subscription_details`
  - Applied to: `frontend/src/app/(dashboard)/subscriptions/[id]/page.js`
  - Notes: Detailed hero + invoice history + action panel.

- `add_subscription_flow`
  - Applied to: `frontend/src/app/(dashboard)/add/page.js`
  - Notes: Plan-card chooser and summary style.

- `spending_analytics`
  - Applied to: `frontend/src/app/(dashboard)/analytics/page.js`
  - Notes: KPI cards, monthly chart block, insight panel.

- `payment_methods`
  - Applied to: `frontend/src/app/(dashboard)/payment/page.js`
  - Notes: Record payment form + recent payments list.

- `billing_center`
  - Applied to: `frontend/src/app/(dashboard)/billing/page.js`
  - Notes: Billing KPIs + invoice table layout.

- `comparison_optimization`
  - Applied to: `frontend/src/app/(dashboard)/compare/page.js`
  - Notes: Savings hero, substitution panel, optimization insights.

- `settings_page`, `settings_with_notifications`
  - Applied to: `frontend/src/app/(dashboard)/settings/page.js`
  - Notes: Added tabbed settings shell with profile/security/notification/preference sections.

- `notification_center_popup`
  - Applied to: `frontend/src/components/NotificationCenter.js`
  - Notes: Glass popup structure, grouped notifications, footer action.

- `sign_in`
  - Applied to: `frontend/src/app/(auth)/sign-in/page.js`
  - Notes: Auth card style and UX cleanup.

- `sign_up`
  - Applied to: `frontend/src/app/(auth)/sign-up/page.js`
  - Notes: Auth card style and validation UX.

- `onboarding_welcome`
  - Applied to: `frontend/src/app/(standalone)/welcome/page.js`
  - Notes: Full hero composition, CTA structure, and sectioned storytelling.

- `payment_success_confirmation`
  - Applied to: `frontend/src/app/(standalone)/payment-success/page.js`
  - Notes: Success card style plus dynamic query-param driven values.

## Applied Template Assets

- `email_confirmation_template`
  - Imported to: `frontend/src/templates/email/payment-confirmation.html`

- `low_balance_alert_email`
  - Imported to: `frontend/src/templates/email/low-balance-alert.html`

## Design References

- `obsidian_glass_1/DESIGN.md`
- `obsidian_glass_2/DESIGN.md`

Used as visual direction references for existing token/theme alignment in the frontend.
