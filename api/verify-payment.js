import crypto from "crypto";
import admin from "firebase-admin";

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(
            JSON.parse(process.env.FIREBASE_ADMIN_KEY)
        ),
        databaseURL: process.env.FIREBASE_DB_URL
    });
}

export default async function handler(req, res) {

    const {
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature,
        uid,
        cards,
        price
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

    if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ success: false });
    }

    const db = admin.database();

    await db.ref(`users/${uid}/customCards`).transaction(
        current => (current || 0) + cards
    );

    await db.ref(`cardPurchases/${uid}`).push({
        cards,
        price,
        paymentId: razorpay_payment_id,
        createdAt: new Date().toISOString()
    });

    res.status(200).json({ success: true });
}