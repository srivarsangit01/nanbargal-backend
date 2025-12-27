const express = require("express");
const Razorpay = require("razorpay");
const cors = require("cors");
const crypto = require("crypto");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// --------------------------
// RAZORPAY SETUP USING .env
// --------------------------
const razorpay = new Razorpay({
  key_id: process.env.P_KEY_ID,
  key_secret: process.env.RZP_KEY_SECRET,
});

// --------------------------
// CREATE ORDER API
// --------------------------
app.post("/create-order", async (req, res) => {
  try {
    const options = {
      amount: 99 * 100,
      currency: "INR",
      receipt: "rcpt_" + Date.now(),
    };

    const order = await razorpay.orders.create(options);

    res.json({
      success: true,
      order,
      key: process.env.P_KEY_ID, // FIXED
    });

  } catch (err) {
    console.log("RAZORPAY ERROR:", err);
    res.json({ success: false });
  }
});

// --------------------------
// VERIFY PAYMENT API
// --------------------------
app.post("/verify-payment", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.json({ success: false, error: "Missing payment data" });
  }

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RZP_KEY_SECRET) // FIXED
    .update(body.toString())
    .digest("hex");

  if (expectedSignature === razorpay_signature) {
    console.log("✔ PAYMENT VERIFIED");
    return res.json({ success: true });
  }

  console.log("❌ PAYMENT VERIFICATION FAILED");
  return res.json({ success: false });
});

// --------------------------
// START SERVER
// --------------------------
app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});
