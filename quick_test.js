const BASE = 'http://localhost:5000';
const U = Date.now();
const E = `t${U}@s.com`;

async function r(m, p, b, t) {
  const h = { 'Content-Type': 'application/json' };
  if (t) h['Authorization'] = 'Bearer ' + t;
  const o = { method: m, headers: h };
  if (b) o.body = JSON.stringify(b);
  const res = await fetch(BASE + p, o);
  return { s: res.status, b: await res.json().catch(() => null) };
}

async function go() {
  let T = '', UID = '', PID = '', PLID = '', SID = '', IID = '';
  const R = [];

  async function test(n, l, m, p, b, tk, fn) {
    const r2 = await r(m, p, b, tk);
    const ok = fn(r2.s, r2.b);
    R.push({ n, l, s: r2.s, ok });
    return r2;
  }

  let res;
  res = await test(0, 'health', 'GET', '/api/health', null, null, s => s === 200);
  res = await test(1, 'signup', 'POST', '/api/auth/signup', { name: 'T', email: E, password: 't123' }, null, s => s === 201);
  T = res.b?.data?.token || ''; UID = res.b?.data?.user?.id || '';
  res = await test(2, 'login', 'POST', '/api/auth/login', { email: E, password: 't123' }, null, s => s === 200);
  res = await test(3, 'GET products', 'GET', '/api/products', null, null, s => s === 200);
  res = await test(4, 'POST products', 'POST', '/api/products', { name: 'P', type: 'D', salesPrice: 9, costPrice: 5 }, T, s => s === 201);
  PID = res.b?.data?.id || '';
  res = await test(5, 'PUT products', 'PUT', `/api/products/${PID}`, { name: 'U' }, T, s => s === 200);
  res = await test(6, 'DEL products', 'DELETE', `/api/products/${PID}`, null, T, s => s === 200);
  res = await test(7, 'GET plans', 'GET', '/api/plans', null, null, s => s === 200);
  res = await test(8, 'POST plans', 'POST', '/api/plans', { name: 'S', price: 599, billingPeriod: 'M', startDate: '2025-01-01', endDate: '2025-12-31' }, T, s => s === 201);
  PLID = res.b?.data?.id || '';
  res = await test(9, 'POST subs (+invoice)', 'POST', '/api/subscriptions', { userId: UID, planId: PLID, startDate: '2025-01-01', endDate: '2025-12-31' }, T, s => s === 201);
  SID = res.b?.data?.id || ''; IID = res.b?.data?.invoice?.id || '';
  res = await test(10, 'GET subs', 'GET', '/api/subscriptions', null, T, s => s === 200);
  res = await test(11, 'PATCH cancel', 'PATCH', `/api/subscriptions/${SID}/cancel`, null, T, s => s === 200);
  res = await test(12, 'GET invoices', 'GET', '/api/invoices', null, T, s => s === 200);
  res = await test(13, 'GET invoice/:id', 'GET', `/api/invoices/${IID}`, null, T, s => s === 200);
  res = await test(14, 'POST payments', 'POST', '/api/payments', { invoiceId: IID, amount: 599, method: 'card' }, T, s => s === 201);

  // Verify invoice marked Paid
  const inv = await r('GET', `/api/invoices/${IID}`, null, T);
  const paid = inv.b?.data?.status === 'Paid';

  const p = R.filter(x => x.ok).length;
  console.log('');
  console.log('=== RESULTS ===');
  R.forEach(x => console.log((x.ok ? 'PASS' : 'FAIL') + ` [${x.n}] ${x.l} -> ${x.s}`));
  console.log(`\nInvoice auto-Paid: ${paid ? 'PASS' : 'FAIL'}`);
  console.log(`\n${p}/${R.length} passing`);
  if (p === R.length) console.log('ALL TESTS PASSED');
  else console.log(`${R.length - p} endpoint(s) need attention`);
}

go().catch(e => console.error('FATAL:', e.message));
