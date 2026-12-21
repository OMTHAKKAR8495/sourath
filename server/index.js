import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Security headers
app.use(helmet());

// Request ID middleware
app.use((req, res, next) => {
  req.requestId = crypto.randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
});

// Strict CORS allowlist
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS_NOT_ALLOWED'));
    },
    credentials: true,
  })
);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api', apiLimiter);

// Body parser with strict size limit
app.use(express.json({ limit: '50kb' }));

// Malformed JSON handler
app.use((err, _req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON payload.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large.' });
  }
  if (err?.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
  }
  return next(err);
});

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const razorpayKeyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
const razorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

const supabaseAdmin =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

const razorpay =
  razorpayKeyId && razorpayKeySecret && !razorpayKeyId.includes('xxxx')
    ? new Razorpay({ key_id: razorpayKeyId, key_secret: razorpayKeySecret })
    : null;

function loadFallbackMenu() {
  try {
    const menuPath = path.join(__dirname, '..', 'public', 'data', 'menu.json');
    const raw = fs.readFileSync(menuPath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.items) ? parsed.items : [];
  } catch {
    return [];
  }
}

function generateOrderNumber() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SRT-${rand}`;
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function resolveAndPriceItems(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw Object.assign(new Error('Cart must contain between 1 and 50 items.'), { status: 400 });
  }

  let dbMenu = [];
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin
      .from('menu_items')
      .select('id, legacy_id, name, price, is_veg, is_available, is_enabled');
    dbMenu = data || [];
  }
  const fallbackMenu = loadFallbackMenu();

  const resolvedItems = [];
  let subtotal = 0;

  for (const cartItem of items) {
    const qty = Number(cartItem?.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw Object.assign(new Error('Item quantity must be an integer between 1 and 50.'), { status: 400 });
    }

    let matched = dbMenu.find(
      (m) => m.id === cartItem.id || m.legacy_id === cartItem.id || m.name === cartItem.name
    );

    if (!matched) {
      const fb = fallbackMenu.find((m) => m.id === cartItem.id || m.name === cartItem.name);
      if (fb) {
        matched = {
          id: null,
          name: fb.name,
          price: Number(fb.price),
          is_veg: fb.isVeg !== false,
          is_available: fb.available !== false,
          is_enabled: true,
        };
      }
    }

    if (!matched) {
      throw Object.assign(new Error(`Unknown menu item: ${cartItem?.name || cartItem?.id}`), { status: 400 });
    }
    if (matched.is_enabled === false || matched.is_available === false) {
      throw Object.assign(new Error(`${matched.name} is currently unavailable.`), { status: 400 });
    }

    const unitPrice = Number(matched.price);
    const totalPrice = Number((unitPrice * qty).toFixed(2));
    subtotal += totalPrice;

    resolvedItems.push({
      menu_item_id: matched.id || null,
      item_name: matched.name,
      quantity: qty,
      unit_price: unitPrice,
      total_price: totalPrice,
      is_veg: matched.is_veg !== false,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const taxAmount = Number((subtotal * 0.05).toFixed(2));
  const totalAmount = Number((subtotal + taxAmount).toFixed(2));

  return { resolvedItems, subtotal, taxAmount, totalAmount };
}

async function validateTable(tableNumber) {
  const cleanTable = String(tableNumber || '').trim().padStart(2, '0');
  if (!/^\d{2,3}$/.test(cleanTable)) {
    throw Object.assign(new Error('Invalid table number format.'), { status: 400 });
  }
  if (!supabaseAdmin) {
    return { id: null, table_number: cleanTable };
  }
  const { data: tableRow } = await supabaseAdmin
    .from('restaurant_tables')
    .select('id, table_number, is_active')
    .eq('table_number', cleanTable)
    .maybeSingle();

  if (!tableRow || !tableRow.is_active) {
    throw Object.assign(new Error(`Table ${cleanTable} is not an active restaurant table.`), { status: 400 });
  }
  return tableRow;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    supabaseConfigured: Boolean(supabaseAdmin),
    razorpayConfigured: Boolean(razorpay),
    mode: razorpayKeyId?.startsWith('rzp_live_') ? 'live' : 'test',
  });
});

app.post('/api/create-order', async (req, res, next) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Database not configured.' });
    if (!razorpay) return res.status(500).json({ error: 'Payment gateway not configured.' });

    const { tableNumber, items, customerName, customerPhone, specialInstructions } = req.body || {};
    const tableRow = await validateTable(tableNumber);
    const { resolvedItems, subtotal, taxAmount, totalAmount } = await resolveAndPriceItems(items);

    const cleanName = String(customerName || '').trim();
    const cleanPhone = String(customerPhone || '').replace(/\D/g, '');
    if (cleanName.length < 2) return res.status(400).json({ error: 'Valid customer name is required.' });
    if (cleanPhone.length < 10) return res.status(400).json({ error: 'Valid 10-digit phone number is required.' });

    const orderNumber = generateOrderNumber();
    const trackingToken = crypto.randomUUID();

    const { data: orderRow, error: orderErr } = await supabaseAdmin
      .from('orders')
      .insert({
        order_number: orderNumber,
        table_id: tableRow.id,
        table_number: tableRow.table_number,
        customer_name: cleanName.slice(0, 100),
        customer_phone: cleanPhone.slice(0, 15),
        special_instructions: String(specialInstructions || '').trim().slice(0, 500),
        subtotal,
        tax_amount: taxAmount,
        service_charge: 0,
        total_amount: totalAmount,
        payment_status: 'pending',
        order_status: 'placed',
        tracking_token: trackingToken,
      })
      .select()
      .single();

    if (orderErr) throw orderErr;

    const { error: itemsErr } = await supabaseAdmin
      .from('order_items')
      .insert(resolvedItems.map((ri) => ({ ...ri, order_id: orderRow.id })));
    if (itemsErr) throw itemsErr;

    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
      receipt: orderNumber,
      notes: { order_id: orderRow.id, table_number: tableRow.table_number },
    });

    await supabaseAdmin.from('payments').insert({
      order_id: orderRow.id,
      razorpay_order_id: rzpOrder.id,
      amount: totalAmount,
      currency: 'INR',
      status: 'created',
    });

    res.json({
      orderId: orderRow.id,
      orderNumber,
      trackingToken: orderRow.tracking_token || trackingToken,
      tableNumber: tableRow.table_number,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: razorpayKeyId,
      subtotal,
      taxAmount,
      totalAmount,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/verify-payment', async (req, res, next) => {
  try {
    if (!supabaseAdmin || !razorpayKeySecret) {
      return res.status(500).json({ error: 'Server payment verification not configured.' });
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification parameters.' });
    }

    const { data: paymentRow } = await supabaseAdmin
      .from('payments')
      .select('id, order_id, amount, currency, status')
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();

    if (!paymentRow || paymentRow.order_id !== orderId) {
      return res.status(400).json({ verified: false, error: 'Payment does not match this order.' });
    }

    if (paymentRow.status === 'captured') {
      return res.json({ verified: true, orderId, alreadyVerified: true });
    }

    const expectedSignature = crypto
      .createHmac('sha256', razorpayKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (!timingSafeEqualHex(expectedSignature, razorpay_signature)) {
      await supabaseAdmin
        .from('payments')
        .update({ status: 'failed', error_description: 'Invalid signature', updated_at: new Date().toISOString() })
        .eq('id', paymentRow.id);

      await supabaseAdmin
        .from('orders')
        .update({ payment_status: 'failed', updated_at: new Date().toISOString() })
        .eq('id', orderId);

      return res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
    }

    await supabaseAdmin
      .from('payments')
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: 'captured',
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentRow.id);

    await supabaseAdmin
      .from('orders')
      .update({
        payment_status: 'paid',
        order_status: 'placed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    res.json({ verified: true, orderId });
  } catch (err) {
    next(err);
  }
});

app.post('/api/webhooks/razorpay', async (req, res, next) => {
  try {
    if (!razorpayWebhookSecret || !supabaseAdmin) {
      return res.status(500).json({ error: 'Webhook not configured.' });
    }
    const signature = req.headers['x-razorpay-signature'];
    if (!signature) return res.status(400).json({ error: 'Missing webhook signature.' });

    const expected = crypto
      .createHmac('sha256', razorpayWebhookSecret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (!timingSafeEqualHex(expected, String(signature))) {
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    const eventId = req.headers['x-razorpay-event-id'] || req.body?.payload?.payment?.entity?.id;
    const eventType = req.body?.event || 'unknown';
    if (eventId) {
      const { data: existing } = await supabaseAdmin
        .from('razorpay_webhook_events')
        .select('event_id')
        .eq('event_id', String(eventId))
        .maybeSingle();
      if (existing) return res.json({ ok: true, duplicate: true });

      await supabaseAdmin
        .from('razorpay_webhook_events')
        .insert({ event_id: String(eventId), event_type: String(eventType) });
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/payment-failed', async (req, res, next) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Database not configured.' });
    const { orderId, trackingToken, razorpay_order_id, reason } = req.body || {};
    if (!orderId || !trackingToken) {
      return res.status(403).json({ error: 'Unauthorized order update.' });
    }

    const { data: ord } = await supabaseAdmin
      .from('orders')
      .select('id, tracking_token, payment_status')
      .eq('id', orderId)
      .maybeSingle();

    if (!ord || ord.tracking_token !== trackingToken) {
      return res.status(403).json({ error: 'Invalid tracking token.' });
    }
    if (ord.payment_status === 'paid') {
      return res.status(400).json({ error: 'Paid orders cannot be marked failed.' });
    }

    if (razorpay_order_id) {
      await supabaseAdmin
        .from('payments')
        .update({
          status: 'failed',
          error_description: String(reason || 'Payment cancelled').slice(0, 250),
          updated_at: new Date().toISOString(),
        })
        .eq('razorpay_order_id', razorpay_order_id)
        .eq('order_id', orderId);
    }

    await supabaseAdmin
      .from('orders')
      .update({ payment_status: 'failed', updated_at: new Date().toISOString() })
      .eq('id', orderId);

    res.json({ recorded: true });
  } catch (err) {
    next(err);
  }
});

app.post('/api/create-counter-order', async (req, res, next) => {
  try {
    const { tableNumber, items, customerName, customerPhone, specialInstructions, paymentMethod } = req.body || {};
    const tableRow = await validateTable(tableNumber);
    const { resolvedItems, subtotal, taxAmount, totalAmount } = await resolveAndPriceItems(items);

    const cleanName = String(customerName || '').trim();
    const cleanPhone = String(customerPhone || '').replace(/\D/g, '');
    if (cleanName.length < 2) return res.status(400).json({ error: 'Valid customer name is required.' });
    if (cleanPhone.length < 10) return res.status(400).json({ error: 'Valid 10-digit phone number is required.' });

    const orderNumber = generateOrderNumber();
    const trackingToken = crypto.randomUUID();

    if (supabaseAdmin) {
      const { data: orderRow, error: orderErr } = await supabaseAdmin
        .from('orders')
        .insert({
          order_number: orderNumber,
          table_id: tableRow.id,
          table_number: tableRow.table_number,
          customer_name: cleanName.slice(0, 100),
          customer_phone: cleanPhone.slice(0, 15),
          special_instructions: String(specialInstructions || '').trim().slice(0, 500),
          subtotal,
          tax_amount: taxAmount,
          service_charge: 0,
          total_amount: totalAmount,
          payment_status: 'pending',
          order_status: 'placed',
          tracking_token: trackingToken,
        })
        .select()
        .single();

      if (orderErr) throw orderErr;

      await supabaseAdmin.from('order_items').insert(
        resolvedItems.map((ri) => ({ ...ri, order_id: orderRow.id }))
      );

      return res.json({
        orderId: orderRow.id,
        orderNumber,
        trackingToken: orderRow.tracking_token || trackingToken,
        tableNumber: tableRow.table_number,
        totalAmount,
        paymentMethod: paymentMethod || 'dine_in_open',
      });
    }

    return res.json({
      orderId: orderNumber,
      orderNumber,
      trackingToken,
      tableNumber: tableRow.table_number,
      totalAmount,
      paymentMethod: paymentMethod || 'dine_in_open',
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/orders/track/:orderId', async (req, res, next) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Database not configured.' });
    const { orderId } = req.params;
    const token = String(req.query.token || '').trim();
    if (!token) {
      return res.status(401).json({ error: 'Tracking token is required.' });
    }

    const { data: ord, error } = await supabaseAdmin
      .from('orders')
      .select('id, order_number, table_number, subtotal, tax_amount, total_amount, payment_status, order_status, special_instructions, created_at, tracking_token, order_items(id, item_name, quantity, unit_price, total_price, is_veg)')
      .eq('id', orderId)
      .maybeSingle();

    if (error) throw error;
    if (!ord || ord.tracking_token !== token) {
      return res.status(403).json({ error: 'Unauthorized order tracking request.' });
    }

    const { tracking_token: _omit, ...safeOrder } = ord;
    res.json({ order: safeOrder });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/staff', async (req, res, next) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Database not configured.' });
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '').trim();
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData?.user) return res.status(401).json({ error: 'Invalid session' });

    const { data: callerProfile } = await supabaseAdmin
      .from('staff_profiles')
      .select('role, is_active')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (!callerProfile || !callerProfile.is_active || callerProfile.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    const { email, password, fullName, role } = req.body || {};
    if (!email || !password || String(password).length < 8 || !fullName || !['admin', 'kitchen'].includes(role)) {
      return res.status(400).json({ error: 'Valid email, 8+ char password, fullName, and role are required.' });
    }

    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email: String(email).trim(),
      password: String(password),
      email_confirm: true,
    });
    if (createErr) throw createErr;

    const { error: profileErr } = await supabaseAdmin.from('staff_profiles').insert({
      id: created.user.id,
      email: String(email).trim(),
      full_name: String(fullName).trim(),
      role,
      is_active: true,
    });
    if (profileErr) throw profileErr;

    res.json({ ok: true, userId: created.user.id });
  } catch (err) {
    next(err);
  }
});

app.post('/api/coupons/validate', async (req, res, next) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Database not configured.' });
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Number(req.body?.subtotal || 0);
    if (!code) return res.status(400).json({ error: 'Coupon code is required.' });

    const { data: coupon } = await supabaseAdmin
      .from('coupons')
      .select('*')
      .eq('code', code)
      .eq('is_active', true)
      .maybeSingle();

    if (!coupon) return res.status(404).json({ error: 'Invalid or inactive coupon code.' });
    if (subtotal < Number(coupon.min_order || 0)) {
      return res.status(400).json({ error: `Minimum order of ₹${coupon.min_order} required.` });
    }

    const rawDiscount = (subtotal * coupon.discount_percent) / 100;
    const discountAmount = Number(Math.min(rawDiscount, Number(coupon.max_discount || rawDiscount)).toFixed(2));
    res.json({ valid: true, code: coupon.code, discountAmount, discountPercent: coupon.discount_percent });
  } catch (err) {
    next(err);
  }
});

app.post('/api/table-requests', async (req, res, next) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Database not configured.' });
    const tableRow = await validateTable(req.body?.tableNumber);
    const requestType = String(req.body?.requestType || '').trim();
    if (!['water', 'bill', 'clean', 'help'].includes(requestType)) {
      return res.status(400).json({ error: 'Invalid request type.' });
    }
    const { data, error } = await supabaseAdmin
      .from('table_requests')
      .insert({ table_number: tableRow.table_number, request_type: requestType, status: 'open' })
      .select()
      .single();
    if (error) throw error;
    res.json({ ok: true, request: data });
  } catch (err) {
    next(err);
  }
});

// Safe global error handler (never leaks stack traces or secrets)
app.use((err, req, res, _next) => {
  const status = err.status || 500;
  const message = status < 500 ? err.message : 'Internal server error.';
  if (status >= 500) {
    console.error(`[${req.requestId}]`, err.message);
  }
  res.status(status).json({ error: message, requestId: req.requestId });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Sorath Dining API server running on http://localhost:${PORT}`);
  });
}

export { app };
