import Razorpay from "razorpay";

export default async function handler(req, res) {

    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method Not Allowed" });
    }

    try {

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_SECRET,
        });

        const { amount } = req.body;

        if (!amount) {
            return res.status(400).json({ error: "Amount required" });
        }

        const order = await razorpay.orders.create({
            amount: amount * 100,
            currency: "INR",
        });

        res.status(200).json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            key: process.env.RAZORPAY_KEY_ID
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Order creation failed" });
    }
}

// https://auction11-backend.vercel.app/api/create-order
// https://auction11-backend.vercel.app/api/verify-payment