/**
 * SubTrack API — Full Endpoint Test Suite
 * Tests all 14 endpoints from the TRD + health check
 */

const BASE = 'http://localhost:5000';
const RESULTS = [];
let TOKEN = '';
let USER_ID = '';
let PRODUCT_ID = '';
let PLAN_ID = '';
let SUBSCRIPTION_ID = '';
let INVOICE_ID = '';

const UNIQUE = Date.now();
const TEST_EMAIL = `test${UNIQUE}@subtrack.com`;

async function req(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, body: json };
}

function record(num, label, status, body, expectFn) {
  const snippet = typeof body === 'string' ? body.slice(0, 120) : JSON.stringify(body).slice(0, 120);
  const pass = expectFn(status, body);
  RESULTS.push({ num, label, status, pass });
  const icon = pass ? '✅ PASS' : '❌ FAIL';
  console.log(`\n[${String(num).padStart(2)}] ${label}`);
  console.log(`     Status: ${status}`);
  console.log(`     Body:   ${snippet}`);
  console.log(`     Result: ${icon}`);
}

async function run() {
  console.log('='.repeat(60));
  console.log('  SubTrack API — Full TRD Endpoint Tests');
  console.log('='.repeat(60));

  // ── 0. Health Check ──
  {
    const r = await req('GET', '/api/health');
    record(0, 'GET  /api/health', r.status, r.body,
      (s) => s === 200);
  }

  // ── 1. POST /api/auth/signup ──
  {
    const r = await req('POST', '/api/auth/signup', {
      name: 'Test User', email: TEST_EMAIL, password: 'test123',
    });
    TOKEN = r.body?.data?.token || '';
    USER_ID = r.body?.data?.user?.id || '';
    record(1, 'POST /api/auth/signup', r.status, r.body,
      (s) => s === 201 && !!TOKEN);
  }

  // ── 2. POST /api/auth/login ──
  {
    const r = await req('POST', '/api/auth/login', {
      email: TEST_EMAIL, password: 'test123',
    });
    record(2, 'POST /api/auth/login', r.status, r.body,
      (s) => s === 200 && !!r.body?.data?.token);
  }

  // ── 3. GET /api/products ──
  {
    const r = await req('GET', '/api/products');
    record(3, 'GET  /api/products', r.status, r.body,
      (s) => s === 200);
  }

  // ── 4. POST /api/products ──
  {
    const r = await req('POST', '/api/products', {
      name: 'Test Product', type: 'Digital', salesPrice: 999, costPrice: 500,
    }, TOKEN);
    PRODUCT_ID = r.body?.data?.id || '';
    record(4, 'POST /api/products', r.status, r.body,
      (s) => s === 201 && !!PRODUCT_ID);
  }

  // ── 5. PUT /api/products/:id ──
  {
    const r = await req('PUT', `/api/products/${PRODUCT_ID}`, {
      name: 'Updated Product', salesPrice: 1099,
    }, TOKEN);
    record(5, 'PUT  /api/products/:id', r.status, r.body,
      (s) => s === 200);
  }

  // ── 6. DELETE /api/products/:id ──
  {
    const r = await req('DELETE', `/api/products/${PRODUCT_ID}`, null, TOKEN);
    record(6, 'DEL  /api/products/:id', r.status, r.body,
      (s) => s === 200);
  }

  // ── 7. GET /api/plans ──
  {
    const r = await req('GET', '/api/plans');
    record(7, 'GET  /api/plans', r.status, r.body,
      (s) => s === 200);
  }

  // ── 8. POST /api/plans ──
  {
    const r = await req('POST', '/api/plans', {
      name: 'Starter', price: 599, billingPeriod: 'Monthly',
      startDate: '2025-01-01', endDate: '2025-12-31',
    }, TOKEN);
    PLAN_ID = r.body?.data?.id || '';
    record(8, 'POST /api/plans', r.status, r.body,
      (s) => s === 201 && !!PLAN_ID);
  }

  // ── 9. POST /api/subscriptions (+ auto-invoice) ──
  {
    const r = await req('POST', '/api/subscriptions', {
      userId: USER_ID, planId: PLAN_ID,
      startDate: '2025-01-01', endDate: '2025-12-31',
    }, TOKEN);
    SUBSCRIPTION_ID = r.body?.data?.id || '';
    const hasInvoice = !!r.body?.data?.invoice?.id;
    INVOICE_ID = r.body?.data?.invoice?.id || '';
    record(9, 'POST /api/subscriptions (+ auto-invoice)', r.status, r.body,
      (s) => s === 201 && !!SUBSCRIPTION_ID && hasInvoice);
  }

  // ── 10. GET /api/subscriptions ──
  {
    const r = await req('GET', '/api/subscriptions', null, TOKEN);
    record(10, 'GET  /api/subscriptions', r.status, r.body,
      (s) => s === 200);
  }

  // ── 11. PATCH /api/subscriptions/:id/cancel ──
  {
    const r = await req('PATCH', `/api/subscriptions/${SUBSCRIPTION_ID}/cancel`, null, TOKEN);
    record(11, 'PATCH /api/subscriptions/:id/cancel', r.status, r.body,
      (s) => s === 200 && r.body?.data?.status === 'cancelled');
  }

  // ── 12. GET /api/invoices ──
  {
    const r = await req('GET', '/api/invoices', null, TOKEN);
    if (!INVOICE_ID && Array.isArray(r.body?.data) && r.body.data.length > 0) {
      INVOICE_ID = r.body.data[0].id;
    }
    record(12, 'GET  /api/invoices', r.status, r.body,
      (s) => s === 200);
  }

  // ── 13. GET /api/invoices/:id ──
  {
    const r = await req('GET', `/api/invoices/${INVOICE_ID}`, null, TOKEN);
    record(13, 'GET  /api/invoices/:id', r.status, r.body,
      (s) => s === 200 && !!r.body?.data?.id);
  }

  // ── 14. POST /api/payments (+ invoice → Paid) ──
  {
    const r = await req('POST', '/api/payments', {
      invoiceId: INVOICE_ID, amount: 599, method: 'card',
    }, TOKEN);
    record(14, 'POST /api/payments', r.status, r.body,
      (s) => s === 201);

    // Verify invoice status was updated to Paid
    if (r.status === 201) {
      const inv = await req('GET', `/api/invoices/${INVOICE_ID}`, null, TOKEN);
      const paid = inv.body?.data?.status === 'Paid';
      console.log(`     Invoice status → ${inv.body?.data?.status} ${paid ? '✅' : '❌'}`);
    }
  }

  // ── SUMMARY ──
  console.log('\n' + '='.repeat(60));
  console.log('  FINAL SUMMARY');
  console.log('='.repeat(60));
  const passed = RESULTS.filter(r => r.pass).length;
  const total = RESULTS.length;
  console.log('');
  for (const r of RESULTS) {
    const icon = r.pass ? '✅' : '❌';
    console.log(`  ${icon}  [${String(r.num).padStart(2)}] ${r.label}  →  ${r.status}`);
  }
  console.log('');
  console.log(`  ${passed}/${total} endpoints passing`);
  if (passed === total) {
    console.log('  🎉 ALL TESTS PASSED!');
  } else {
    console.log(`  ⚠️  ${total - passed} endpoint(s) need attention.`);
  }
  console.log('='.repeat(60));
}

run().catch(err => {
  console.error('Fatal error running tests:', err.message);
  process.exit(1);
});
