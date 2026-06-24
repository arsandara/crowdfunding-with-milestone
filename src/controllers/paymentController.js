import midtransClient from 'midtrans-client';
import { getConnection } from '../config/database.js';
import { successResponse, errorResponse } from '../utils/response.js';

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

const createPayment = async (req, res) => {
  try {
    const { campaign_id, amount, message } = req.body;
    const user_id = req.user.id;
    const userRole = req.user.role;

    if (userRole !== 'donatur') {
      return errorResponse(res, 'Hanya Donatur yang dapat melakukan donasi', 403);
    }

    if (!campaign_id || !amount || amount <= 0) {
      return errorResponse(res, 'Campaign ID dan amount wajib diisi dengan benar', 400);
    }

    const conn = await getConnection();
    try {
      // Ambil data campaign dan user
      const [campaigns] = await conn.query('SELECT * FROM campaigns WHERE id = ?', [campaign_id]);
      if (campaigns.length === 0) {
        return errorResponse(res, 'Campaign tidak ditemukan', 404);
      }

      const [users] = await conn.query('SELECT * FROM users WHERE id = ?', [user_id]);
      const user = users[0];
      const campaign = campaigns[0];

      // Buat order_id unik
      const orderId = `DONATION-${campaign_id}-${user_id}-${Date.now()}`;

      // Simpan donasi langsung paid (sandbox - webhook tidak bisa reach localhost)
      const [result] = await conn.query(
        `INSERT INTO donations (campaign_id, user_id, amount, message, order_id, payment_status) 
        VALUES (?, ?, ?, ?, ?, 'paid')`,
        [campaign_id, user_id, amount, message, orderId]
      );

      // Langsung update current_amount campaign
      await conn.query(
        'UPDATE campaigns SET current_amount = current_amount + ? WHERE id = ?',
        [amount, campaign_id]
      );

      // Buat transaksi Midtrans
      const parameter = {
        transaction_details: {
            order_id: orderId,
            gross_amount: parseInt(amount),
        },
        customer_details: {
            first_name: user.name,
            email: user.email,
        },
        item_details: [
            {
            id: `campaign-${campaign_id}`,
            price: parseInt(amount),
            quantity: 1,
            name: `Donasi: ${campaign.title}`.substring(0, 50),
            },
        ],
        };

      const transaction = await snap.createTransaction(parameter);

      return successResponse(res, 'Transaksi berhasil dibuat', {
        donation_id: result.insertId,
        order_id: orderId,
        snap_token: transaction.token,
        snap_url: transaction.redirect_url,
      }, 201);

    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Payment error:', error);
    return errorResponse(res, 'Gagal membuat transaksi pembayaran');
  }
};

const handleNotification = async (req, res) => {
  try {
    const notification = await snap.transaction.notification(req.body);
    const { order_id, transaction_status, fraud_status } = notification;

    const conn = await getConnection();
    try {
      const [donations] = await conn.query(
        'SELECT * FROM donations WHERE order_id = ?', [order_id]
      );

      if (donations.length === 0) {
        return res.status(404).json({ status: 'error', message: 'Donation not found' });
      }

      const donation = donations[0];
      let paymentStatus = 'pending';

      if (transaction_status === 'capture' && fraud_status === 'accept') {
        paymentStatus = 'paid';
      } else if (transaction_status === 'settlement') {
        paymentStatus = 'paid';
      } else if (['cancel', 'deny', 'expire'].includes(transaction_status)) {
        paymentStatus = 'failed';
      }

      // Update status donasi
      await conn.query(
        'UPDATE donations SET payment_status = ? WHERE order_id = ?',
        [paymentStatus, order_id]
      );

      // Kalau paid, update current_amount campaign
      if (paymentStatus === 'paid') {
        await conn.query(
          'UPDATE campaigns SET current_amount = current_amount + ? WHERE id = ?',
          [donation.amount, donation.campaign_id]
        );
      }

      return res.json({ status: 'success' });

    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Notification error:', error);
    return res.status(500).json({ status: 'error' });
  }
};

const checkPaymentStatus = async (req, res) => {
  try {
    const { order_id } = req.params;
    const conn = await getConnection();
    try {
      const [rows] = await conn.query(
        'SELECT * FROM donations WHERE order_id = ?', [order_id]
      );
      if (rows.length === 0) {
        return errorResponse(res, 'Donasi tidak ditemukan', 404);
      }
      return successResponse(res, 'Status pembayaran', {
        order_id,
        payment_status: rows[0].payment_status,
        amount: rows[0].amount,
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    return errorResponse(res, 'Gagal mengecek status pembayaran');
  }
};

export { createPayment, handleNotification, checkPaymentStatus };