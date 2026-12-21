import express from 'express';
import cors from 'cors';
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

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const razorpayKeyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

const supabaseAdmin =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

const razorpay =
  razorpayKeyId && razorpayKeySecret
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

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    supabaseConfigured: Boolean(supabaseAdmin),
    razorpayConfigured: Boolean(razorpay),
    mode: razorpayKeyId?.startsWith('rzp_live_') ? 'live' : 'test',
  });
});

app.post('/api/create-order', async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(500).json({ error: 'Supabase server credentials are not configured.' });
    }
    if (!razorpay) {
      return res.status(500).json({ error: 'Razorpay credentials are not configured on the server.' });
    }

    const { tableNumber, items, customerName, customerPhone, specialInstructions } = req.body || {};
    if (!tableNumber || !String(tableNumber).trim()) {
      return res.status(400).json({ error: 'Table number is required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    // Fetch authoritative menu items from Supabase, fallback to local menu.json if DB not seeded yet
    const { data: dbMenu } = await supabaseAdmin
      .from('menu_items')
      .select('id, legacy_id, name, price, is_veg, is_available, is_enabled');

    const fallbackMenu = loadFallbackMenu();
    const resolvedItems = [];
    let subtotal = 0;

    for (const cartItem of items) {
      const qty = Math.max(1, Math.min(50, parseInt(cartItem.quantity, 10) || 1));
      let matched = (dbMenu || []).find(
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
        return res.status(400).json({ error: `Menu item not found: ${cartItem.name || cartItem.id}` });
      }
      if (matched.is_enabled === false || matched.is_available === false) {
        return res.status(400).json({ error: `${matched.name} is currently unavailable.` });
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
    const taxAmount = Number((subtotal * 0.05).toFixed(2)); // 5% GST
    const serviceCharge = 0;
    const totalAmount = Number((subtotal + taxAmount + serviceCharge).toFixed(2));

    // Resolve table_id if exists
    const cleanTable = String(tableNumber).trim().padStart(2, '0');
    const { data: tableRow } = await supabaseAdmin
      .from('restaurant_tables')
      .select('id, table_number')
      .eq('table_number', cleanTable)
      .maybeSingle();

    const orderNumber = generateOrderNumber();

    const { data: orderRow, error: orderErr } = await supabaseAdmin
      .from('orders')
      .insert({
        order_number: orderNumber,
        table_id: tableRow?.id || null,
        table_number: cleanTable,
        customer_name: (customerName || 'Guest').trim(),
        customer_phone: (customerPhone || '').trim(),
        special_instructions: (specialInstructions || '').trim(),
        subtotal,
        tax_amount: taxAmount,
        service_charge: serviceCharge,
        total_amount: totalAmount,
        payment_status: 'pending',
        order_status: 'placed',
      })
      .select()
      .single();

    if (orderErr) throw orderErr;

    const orderItemsPayload = resolvedItems.map((ri) => ({
      ...ri,
      order_id: orderRow.id,
    }));

    const { error: itemsErr } = await supabaseAdmin.from('order_items').insert(orderItemsPayload);
    if (itemsErr) throw itemsErr;

    // Create Razorpay Order
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
      receipt: orderNumber,
      notes: {
        order_id: orderRow.id,
        table_number: cleanTable,
      },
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
      tableNumber: cleanTable,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: razorpayKeyId,
      subtotal,
      taxAmount,
      totalAmount,
    });
  } catch (err) {
    console.error('create-order error:', err);
    res.status(500).json({ error: err.message || 'Failed to create order.' });
  }
});

app.post('/api/verify-payment', async (req, res) => {
  try {
    if (!supabaseAdmin || !razorpayKeySecret) {
      return res.status(500).json({ error: 'Server payment verification not configured.' });
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification parameters.' });
    }

    // Idempotency check
    const { data: existingPayment } = await supabaseAdmin
      .from('payments')
      .select('id, status')
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();

    if (existingPayment?.status === 'captured') {
      return res.json({ verified: true, orderId, alreadyVerified: true });
    }

    const expectedSignature = crypto
      .createHmac('sha256', razorpayKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await supabaseAdmin
        .from('payments')
        .update({ status: 'failed', error_description: 'Invalid signature', updated_at: new Date().toISOString() })
        .eq('razorpay_order_id', razorpay_order_id);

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
      .eq('razorpay_order_id', razorpay_order_id);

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
    console.error('verify-payment error:', err);
    res.status(500).json({ error: err.message || 'Payment verification error.' });
  }
});

app.post('/api/payment-failed', async (req, res) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Supabase not configured.' });
    const { orderId, razorpay_order_id, reason } = req.body || {};
    if (razorpay_order_id) {
      await supabaseAdmin
        .from('payments')
        .update({
          status: 'failed',
          error_description: reason || 'Payment cancelled or failed',
          updated_at: new Date().toISOString(),
        })
        .eq('razorpay_order_id', razorpay_order_id);
    }
    if (orderId) {
      await supabaseAdmin
        .from('orders')
        .update({ payment_status: 'failed', updated_at: new Date().toISOString() })
        .eq('id', orderId);
    }
    res.json({ recorded: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/staff', async (req, res) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Supabase not configured.' });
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
    if (!email || !password || !fullName || !['admin', 'kitchen'].includes(role)) {
      return res.status(400).json({ error: 'Valid email, password, fullName, and role are required.' });
    }

    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (createErr) throw createErr;

    const { error: profileErr } = await supabaseAdmin.from('staff_profiles').insert({
      id: created.user.id,
      email,
      full_name: fullName,
      role,
      is_active: true,
    });
    if (profileErr) throw profileErr;

    res.json({ ok: true, userId: created.user.id });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create staff account.' });
  }
});

app.get('/api/order-by-number/:orderNumber', async (req, res) => {
  try {
    if (!supabaseAdmin) return res.status(500).json({ error: 'Supabase not configured.' });
    const num = String(req.params.orderNumber || '').trim().toUpperCase();
    const { data: orderRow, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_number', num)
      .maybeSingle();
    if (error) throw error;
    if (!orderRow) return res.status(404).json({ error: `Bill ${num} not found.` });
    res.json({ order: orderRow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/create-counter-order', async (req, res) => {
  try {
    const { tableNumber, items, customerName, customerPhone, specialInstructions, paymentMethod, existingOrderNumber } = req.body || {};
    if (!tableNumber || !String(tableNumber).trim()) {
      return res.status(400).json({ error: 'Table number is required.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    const fallbackMenu = loadFallbackMenu();
    let subtotal = 0;
    const resolvedItems = [];

    for (const cartItem of items) {
      const qty = Math.max(1, Math.min(50, parseInt(cartItem.quantity, 10) || 1));
      const fb = fallbackMenu.find((m) => m.id === cartItem.id || m.name === cartItem.name);
      const unitPrice = fb ? Number(fb.price) : Number(cartItem.price || 0);
      const totalPrice = Number((unitPrice * qty).toFixed(2));
      subtotal += totalPrice;
      resolvedItems.push({
        item_name: fb ? fb.name : cartItem.name,
        quantity: qty,
        unit_price: unitPrice,
        total_price: totalPrice,
        is_veg: fb ? fb.isVeg !== false : true,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    const taxAmount = Number((subtotal * 0.05).toFixed(2));
    const totalAmount = Number((subtotal + taxAmount).toFixed(2));
    const cleanTable = String(tableNumber).trim().padStart(2, '0');
    const orderNumber = generateOrderNumber();

    if (supabaseAdmin) {
      if (existingOrderNumber && String(existingOrderNumber).trim()) {
        const cleanNum = String(existingOrderNumber).trim().toUpperCase();
        const { data: existingOrd, error: findErr } = await supabaseAdmin
          .from('orders')
          .select('*')
          .eq('order_number', cleanNum)
          .maybeSingle();
        if (findErr) throw findErr;
        if (!existingOrd) {
          return res.status(404).json({ error: `Existing bill ${cleanNum} not found.` });
        }

        const newSubtotal = Number((Number(existingOrd.subtotal || 0) + subtotal).toFixed(2));
        const newTax = Number((newSubtotal * 0.05).toFixed(2));
        const newTotal = Number((newSubtotal + newTax).toFixed(2));

        await supabaseAdmin
          .from('orders')
          .update({
            subtotal: newSubtotal,
            tax_amount: newTax,
            total_amount: newTotal,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingOrd.id);

        await supabaseAdmin.from('order_items').insert(
          resolvedItems.map((ri) => ({ ...ri, order_id: existingOrd.id }))
        );

        return res.json({
          orderId: existingOrd.id,
          orderNumber: existingOrd.order_number,
          tableNumber: existingOrd.table_number,
          totalAmount: newTotal,
          paymentMethod: paymentMethod || 'dine_in_open',
          appended: true,
        });
      }

      const { data: tableRow } = await supabaseAdmin
        .from('restaurant_tables')
        .select('id')
        .eq('table_number', cleanTable)
        .maybeSingle();

      const { data: orderRow, error: orderErr } = await supabaseAdmin
        .from('orders')
        .insert({
          order_number: orderNumber,
          table_id: tableRow?.id || null,
          table_number: cleanTable,
          customer_name: (customerName || 'Guest').trim(),
          customer_phone: (customerPhone || '').trim(),
          special_instructions: `[${paymentMethod === 'cash' ? 'Pay Cash' : 'Pay at Counter'}] ${(specialInstructions || '').trim()}`.trim(),
          subtotal,
          tax_amount: taxAmount,
          service_charge: 0,
          total_amount: totalAmount,
          payment_status: 'pending',
          order_status: 'placed',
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
        tableNumber: cleanTable,
        totalAmount,
        paymentMethod: paymentMethod || 'counter',
      });
    }

    return res.json({
      orderId: orderNumber,
      orderNumber,
      tableNumber: cleanTable,
      totalAmount,
      paymentMethod: paymentMethod || 'counter',
    });
  } catch (err) {
    console.error('create-counter-order error:', err);
    res.status(500).json({ error: err.message || 'Failed to place order.' });
  }
});

app.listen(PORT, () => {
  console.log(`Sorath Dining API server running on http://localhost:${PORT}`);
});
