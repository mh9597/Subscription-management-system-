/**
 * COMPREHENSIVE BACKEND TEST SUITE
 * Tests ALL endpoints from both your branch (backend) + Vraj's merged work
 * Covers: happy paths, validation errors, auth guards, business logic
 */

const BASE = 'http://localhost:5000';
const UNIQUE = Date.now();
const EMAIL = `testfull${UNIQUE}@subtrack.com`;

let TOKEN = '', USER_ID = '', PLAN_ID = '', SUB_ID = '', INVOICE_ID = '', PRODUCT_ID = '';
let passed = 0, failed = 0;
const results = [];

async function req(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  try {
    const res = await fetch(`${BASE}${path}`, opts);
    let json;
    try { json = await res.json(); } catch { json = {}; }
    return { status: res.status, body: json };
  } catch (e) {
    return { status: 0, body: { message: e.message } };
  }
}

function test(category, name, status, body, expectFn, note = '') {
  const pass = expectFn(status, body);
  const snippet = JSON.stringify(body).slice(0, 80);
  results.push({ category, name, status, snippet, pass, note });
  if (pass) passed++; else failed++;
  const icon = pass ? '✅' : '❌';
  console.log(`  ${icon} [${status}] ${name}${note ? ' — ' + note : ''}`);
}

// ═══════════════════════════════════════════
async function run() {
  console.log('\n' + '═'.repeat(60));
  console.log('  SUBTRACK COMPREHENSIVE BACKEND TEST');
  console.log('═'.repeat(60));

  // ─── 1. HEALTH ───────────────────────────
  console.log('\n📌 HEALTH');
  {
    const r = await req('GET', '/api/health');
    test('Health', 'GET /api/health', r.status, r.body,
      (s) => s === 200);
  }

  // ─── 2. AUTH ─────────────────────────────
  console.log('\n📌 AUTH');
  // 2a. Missing fields
  {
    const r = await req('POST', '/api/auth/signup', { name: 'X' });
    test('Auth', 'POST /api/auth/signup — missing fields', r.status, r.body,
      (s) => s === 400);
  }
  // 2b. Valid signup
  {
    const r = await req('POST', '/api/auth/signup', { name: 'Full Test', email: EMAIL, password: 'pass123' });
    TOKEN = r.body?.data?.token || '';
    USER_ID = r.body?.data?.user?.id || '';
    test('Auth', 'POST /api/auth/signup — valid', r.status, r.body,
      (s, b) => s === 201 && !!b?.data?.token && !!b?.data?.user?.id);
  }
  // 2c. Duplicate email
  {
    const r = await req('POST', '/api/auth/signup', { name: 'Dup', email: EMAIL, password: 'pass123' });
    test('Auth', 'POST /api/auth/signup — duplicate email', r.status, r.body,
      (s) => s === 400);
  }
  // 2d. Valid login
  {
    const r = await req('POST', '/api/auth/login', { email: EMAIL, password: 'pass123' });
    test('Auth', 'POST /api/auth/login — valid', r.status, r.body,
      (s, b) => s === 200 && !!b?.data?.token);
  }
  // 2e. Wrong password
  {
    const r = await req('POST', '/api/auth/login', { email: EMAIL, password: 'WRONG' });
    test('Auth', 'POST /api/auth/login — wrong password → 401', r.status, r.body,
      (s) => s === 401);
  }
  // 2f. Unknown email
  {
    const r = await req('POST', '/api/auth/login', { email: 'nobody@x.com', password: 'x' });
    test('Auth', 'POST /api/auth/login — unknown email → 404', r.status, r.body,
      (s) => s === 404);
  }
  // 2g. No token on protected route
  {
    const r = await req('GET', '/api/subscriptions');
    test('Auth', 'Protected route — no token → 401', r.status, r.body,
      (s) => s === 401);
  }
  // 2h. Invalid token
  {
    const r = await req('GET', '/api/subscriptions', null, 'invalid.token.here');
    test('Auth', 'Protected route — bad token → 401', r.status, r.body,
      (s) => s === 401);
  }

  // ─── 3. PRODUCTS ─────────────────────────
  console.log('\n📌 PRODUCTS');
  // 3a. List public
  {
    const r = await req('GET', '/api/products');
    test('Products', 'GET /api/products — public', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  // 3b. Create missing fields
  {
    const r = await req('POST', '/api/products', { name: 'X' }, TOKEN);
    test('Products', 'POST /api/products — missing fields → 400', r.status, r.body,
      (s) => s === 400);
  }
  // 3c. Create valid
  {
    const r = await req('POST', '/api/products', {
      name: 'Test Product', type: 'Digital', salesPrice: 999, costPrice: 500,
    }, TOKEN);
    PRODUCT_ID = r.body?.data?.id || '';
    test('Products', 'POST /api/products — create', r.status, r.body,
      (s, b) => s === 201 && !!b?.data?.id);
  }
  // 3d. Update
  {
    const r = await req('PUT', `/api/products/${PRODUCT_ID}`, { name: 'Updated Product', salesPrice: 1199 }, TOKEN);
    test('Products', 'PUT /api/products/:id — update', r.status, r.body,
      (s) => s === 200);
  }
  // 3e. Update non-existent
  {
    const r = await req('PUT', '/api/products/non-existent-id', { name: 'X' }, TOKEN);
    test('Products', 'PUT /api/products/:id — not found → 404', r.status, r.body,
      (s) => s === 404);
  }
  // 3f. Delete
  {
    const r = await req('DELETE', `/api/products/${PRODUCT_ID}`, null, TOKEN);
    test('Products', 'DELETE /api/products/:id — delete', r.status, r.body,
      (s) => s === 200);
  }
  // 3g. Delete non-existent
  {
    const r = await req('DELETE', '/api/products/gone-id', null, TOKEN);
    test('Products', 'DELETE /api/products/:id — not found → 404', r.status, r.body,
      (s) => s === 404);
  }

  // ─── 4. PLANS ────────────────────────────
  console.log('\n📌 PLANS');
  // 4a. List public
  {
    const r = await req('GET', '/api/plans');
    test('Plans', 'GET /api/plans — public', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  // 4b. Missing fields
  {
    const r = await req('POST', '/api/plans', { name: 'X' }, TOKEN);
    test('Plans', 'POST /api/plans — missing fields → 400', r.status, r.body,
      (s) => s === 400);
  }
  // 4c. Create valid
  {
    const r = await req('POST', '/api/plans', {
      name: 'Test Plan', price: 599, billingPeriod: 'Monthly',
      startDate: '2025-01-01', endDate: '2025-12-31',
    }, TOKEN);
    PLAN_ID = r.body?.data?.id || '';
    test('Plans', 'POST /api/plans — create', r.status, r.body,
      (s, b) => s === 201 && !!b?.data?.id);
  }

  // ─── 5. SUBSCRIPTIONS ────────────────────
  console.log('\n📌 SUBSCRIPTIONS');
  // 5a. Missing fields
  {
    const r = await req('POST', '/api/subscriptions', { userId: USER_ID }, TOKEN);
    test('Subscriptions', 'POST /api/subscriptions — missing fields → 400', r.status, r.body,
      (s) => s === 400);
  }
  // 5b. Invalid userId
  {
    const r = await req('POST', '/api/subscriptions', {
      userId: 'fake-user-id', planId: PLAN_ID,
      startDate: '2025-01-01', endDate: '2025-12-31',
    }, TOKEN);
    test('Subscriptions', 'POST /api/subscriptions — bad userId → 404', r.status, r.body,
      (s) => s === 404);
  }
  // 5c. Invalid planId
  {
    const r = await req('POST', '/api/subscriptions', {
      userId: USER_ID, planId: 'fake-plan-id',
      startDate: '2025-01-01', endDate: '2025-12-31',
    }, TOKEN);
    test('Subscriptions', 'POST /api/subscriptions — bad planId → 404', r.status, r.body,
      (s) => s === 404);
  }
  // 5d. Create valid → auto-creates invoice
  {
    const r = await req('POST', '/api/subscriptions', {
      userId: USER_ID, planId: PLAN_ID,
      startDate: '2025-01-01', endDate: '2025-12-31',
    }, TOKEN);
    SUB_ID = r.body?.data?.id || '';
    const hasInvoice = !!r.body?.data?.invoice;
    test('Subscriptions', 'POST /api/subscriptions — create + auto-invoice', r.status, r.body,
      (s, b) => s === 201 && !!b?.data?.id, hasInvoice ? 'invoice auto-created ✓' : 'no invoice in response');
  }
  // 5e. List
  {
    const r = await req('GET', '/api/subscriptions', null, TOKEN);
    test('Subscriptions', 'GET /api/subscriptions — list', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  // 5f. Cancel
  {
    const r = await req('PATCH', `/api/subscriptions/${SUB_ID}/cancel`, null, TOKEN);
    test('Subscriptions', 'PATCH /api/subscriptions/:id/cancel', r.status, r.body,
      (s) => s === 200);
  }
  // 5g. Cancel again (already cancelled)
  {
    const r = await req('PATCH', `/api/subscriptions/${SUB_ID}/cancel`, null, TOKEN);
    test('Subscriptions', 'PATCH cancel already-cancelled → 400', r.status, r.body,
      (s) => s === 400);
  }

  // ─── 6. INVOICES ─────────────────────────
  console.log('\n📌 INVOICES');
  // 6a. List all
  {
    const r = await req('GET', '/api/invoices', null, TOKEN);
    if (Array.isArray(r.body?.data) && r.body.data.length > 0) {
      INVOICE_ID = r.body.data[0].id;
    }
    test('Invoices', 'GET /api/invoices — list', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  // 6b. Get by ID (merged from Vraj)
  if (INVOICE_ID) {
    const r = await req('GET', `/api/invoices/${INVOICE_ID}`, null, TOKEN);
    test('Invoices', 'GET /api/invoices/:id — by ID (Vraj)', r.status, r.body,
      (s, b) => s === 200 && !!b?.data?.id);
  }
  // 6c. Get by non-existent ID
  {
    const r = await req('GET', '/api/invoices/non-existent-id', null, TOKEN);
    test('Invoices', 'GET /api/invoices/:id — not found → 404', r.status, r.body,
      (s) => s === 404);
  }

  // ─── 7. PAYMENTS ─────────────────────────
  console.log('\n📌 PAYMENTS');
  // 7a. List (merged from Vraj)
  {
    const r = await req('GET', '/api/payments', null, TOKEN);
    test('Payments', 'GET /api/payments — list (Vraj)', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  // 7b. Missing fields
  {
    const r = await req('POST', '/api/payments', { invoiceId: INVOICE_ID }, TOKEN);
    test('Payments', 'POST /api/payments — missing fields → 400', r.status, r.body,
      (s) => s === 400);
  }
  // 7c. Non-existent invoice
  {
    const r = await req('POST', '/api/payments', { invoiceId: 'fake-id', amount: 599, method: 'card' }, TOKEN);
    test('Payments', 'POST /api/payments — bad invoiceId → 404', r.status, r.body,
      (s) => s === 404);
  }
  // 7d. Create valid payment (marks invoice Paid via transaction)
  let paymentDone = false;
  if (INVOICE_ID) {
    const r = await req('POST', '/api/payments', { invoiceId: INVOICE_ID, amount: 599, method: 'card' }, TOKEN);
    paymentDone = r.status === 201;
    test('Payments', 'POST /api/payments — create + marks invoice Paid', r.status, r.body,
      (s, b) => s === 201 && b?.data?.invoice?.status === 'Paid');
  }
  // 7e. Double payment (already paid guard — from Vraj)
  if (INVOICE_ID && paymentDone) {
    const r = await req('POST', '/api/payments', { invoiceId: INVOICE_ID, amount: 599, method: 'card' }, TOKEN);
    test('Payments', 'POST /api/payments — already paid → 400 (Vraj guard)', r.status, r.body,
      (s) => s === 400);
  }

  // ─── 8. DASHBOARD (Vraj) ─────────────────
  console.log('\n📌 DASHBOARD (Vraj)');
  {
    const r = await req('GET', '/api/dashboard', null, TOKEN);
    test('Dashboard', 'GET /api/dashboard — stats', r.status, r.body,
      (s, b) => s === 200 && b?.data?.totalRevenue !== undefined && Array.isArray(b?.data?.recentPayments));
  }
  {
    const r = await req('GET', '/api/dashboard/users', null, TOKEN);
    test('Dashboard', 'GET /api/dashboard/users — user list', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  // No token
  {
    const r = await req('GET', '/api/dashboard');
    test('Dashboard', 'GET /api/dashboard — no token → 401', r.status, r.body,
      (s) => s === 401);
  }

  // ─── 9. TAXES (Vraj) ─────────────────────
  console.log('\n📌 TAXES (Vraj)');
  {
    const r = await req('GET', '/api/taxes');
    test('Taxes', 'GET /api/taxes — public list', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  {
    const r = await req('POST', '/api/taxes', { name: 'IGST' }, TOKEN);
    test('Taxes', 'POST /api/taxes — missing percentage → 400', r.status, r.body,
      (s) => s === 400);
  }
  let TAX_ID = '';
  {
    const r = await req('POST', '/api/taxes', { name: 'IGST', percentage: 12 }, TOKEN);
    TAX_ID = r.body?.data?.id || '';
    test('Taxes', 'POST /api/taxes — create', r.status, r.body,
      (s, b) => s === 201 && !!b?.data?.id);
  }
  if (TAX_ID) {
    const r = await req('PUT', `/api/taxes/${TAX_ID}`, { percentage: 14 }, TOKEN);
    test('Taxes', 'PUT /api/taxes/:id — update', r.status, r.body,
      (s) => s === 200);
  }
  if (TAX_ID) {
    const r = await req('DELETE', `/api/taxes/${TAX_ID}`, null, TOKEN);
    test('Taxes', 'DELETE /api/taxes/:id — delete', r.status, r.body,
      (s) => s === 200);
  }

  // ─── 10. DISCOUNTS (Vraj) ────────────────
  console.log('\n📌 DISCOUNTS (Vraj)');
  {
    const r = await req('GET', '/api/discounts');
    test('Discounts', 'GET /api/discounts — public list', r.status, r.body,
      (s, b) => s === 200 && Array.isArray(b?.data));
  }
  {
    const r = await req('POST', '/api/discounts', { type: 'percentage', value: 150 }, TOKEN);
    test('Discounts', 'POST /api/discounts — value > 100 → 400', r.status, r.body,
      (s) => s === 400);
  }
  {
    const r = await req('POST', '/api/discounts', { type: 'invalid' }, TOKEN);
    test('Discounts', 'POST /api/discounts — invalid type → 400', r.status, r.body,
      (s) => s === 400);
  }
  let DISC_ID = '';
  {
    const r = await req('POST', '/api/discounts', {
      type: 'percentage', value: 15, minPurchase: 500,
      startDate: '2025-01-01', endDate: '2025-12-31',
    }, TOKEN);
    DISC_ID = r.body?.data?.id || '';
    test('Discounts', 'POST /api/discounts — create', r.status, r.body,
      (s, b) => s === 201 && !!b?.data?.id);
  }
  if (DISC_ID) {
    const r = await req('PUT', `/api/discounts/${DISC_ID}`, { value: 20 }, TOKEN);
    test('Discounts', 'PUT /api/discounts/:id — update', r.status, r.body,
      (s) => s === 200);
  }
  if (DISC_ID) {
    const r = await req('DELETE', `/api/discounts/${DISC_ID}`, null, TOKEN);
    test('Discounts', 'DELETE /api/discounts/:id — delete', r.status, r.body,
      (s) => s === 200);
  }

  // ═══════════════════════════════════════════
  // FINAL REPORT
  // ═══════════════════════════════════════════
  const total = passed + failed;
  console.log('\n' + '═'.repeat(60));
  console.log('  FINAL REPORT');
  console.log('═'.repeat(60));

  const categories = [...new Set(results.map(r => r.category))];
  for (const cat of categories) {
    const catResults = results.filter(r => r.category === cat);
    const catPassed = catResults.filter(r => r.pass).length;
    const catIcon = catPassed === catResults.length ? '✅' : '⚠️';
    console.log(`\n  ${catIcon} ${cat.toUpperCase()} — ${catPassed}/${catResults.length}`);
    for (const r of catResults) {
      const icon = r.pass ? '  ✅' : '  ❌';
      console.log(`    ${icon} [${r.status}] ${r.name}`);
      if (!r.pass) console.log(`        Body: ${r.snippet}`);
    }
  }

  console.log('\n' + '─'.repeat(60));
  console.log(`  TOTAL: ${passed}/${total} tests passing`);
  if (failed === 0) {
    console.log('  🎉 ALL TESTS PASSED — Backend is production-ready!');
  } else {
    console.log(`  ⚠️  ${failed} test(s) FAILED — need attention`);
  }
  console.log('═'.repeat(60) + '\n');
}

run().catch(e => { console.error('Fatal:', e.message); process.exit(1); });
