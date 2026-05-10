import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Stripe from "stripe";
import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Stripe lazily
let stripe: Stripe | null = null;
const getStripe = () => {
  if (!stripe && process.env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripe;
};

// Initialize Razorpay lazily
let razorpay: any = null;
const getRazorpay = () => {
  if (!razorpay && process.env.VITE_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
      key_id: process.env.VITE_RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
};

// --- Stripe Endpoints ---
app.post("/api/create-stripe-session", async (req, res) => {
  try {
    const { bookingId, amount, serviceTitle, customerEmail } = req.body;
    const stripeClient = getStripe();
    
    if (!stripeClient) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    const session = await stripeClient.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `Zyphora Air - ${serviceTitle}`,
            },
            unit_amount: amount * 100, // Amount in paise/cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${req.headers.origin}/?payment=success&bookingId=${bookingId}`,
      cancel_url: `${req.headers.origin}/?payment=cancel`,
      customer_email: customerEmail,
      metadata: { bookingId },
    });

    res.json({ id: session.id, url: session.url });
  } catch (error: any) {
    console.error("Stripe Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// --- Razorpay Endpoints ---
app.post("/api/create-razorpay-order", async (req, res) => {
  try {
    const { amount, bookingId } = req.body;
    const rpClient = getRazorpay();

    if (!rpClient) {
      return res.status(500).json({ error: "Razorpay is not configured" });
    }

    const options = {
      amount: amount * 100, // amount in the smallest currency unit
      currency: "INR",
      receipt: `receipt_${bookingId}`,
    };

    const order = await rpClient.orders.create(options);
    res.json(order);
  } catch (error: any) {
    console.error("Razorpay Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/verify-razorpay-payment", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
     return res.status(500).json({ error: "Razorpay secret missing" });
  }

  const sign = razorpay_order_id + "|" + razorpay_payment_id;
  const expectedSign = crypto
    .createHmac("sha256", secret)
    .update(sign.toString())
    .digest("hex");

  if (razorpay_signature === expectedSign) {
    res.json({ status: "success" });
  } else {
    res.status(400).json({ status: "failure" });
  }
});

// --- Zyphora AI Logic ---
app.post("/api/ai/auto-assign", async (req, res) => {
  try {
    const { bookingId, serviceTitle, acType } = req.body;
    console.log(`AI: Analyzing technicians for booking ${bookingId} (${serviceTitle})...`);
    
    // Simulate AI thinking and technician selection
    setTimeout(() => {
      console.log(`AI: Best match found. Assigning Rajiv Sharma (Expert) to ${bookingId}`);
    }, 2000);

    res.json({ status: "processing", message: "AI is finding the best technician..." });
  } catch (error) {
    res.status(500).json({ error: "AI Assignment Failed" });
  }
});

// --- Twilio Voice Webhook (Placeholder) ---
app.post("/api/voice/incoming", (req, res) => {
  res.type('text/xml');
  res.send(`
    <Response>
      <Say voice="alice" language="en-IN">Hello, thank you for calling Zyphora Air. I am your AI assistant. How can I help you today?</Say>
      <Record maxLength="20" action="/api/voice/transcript" />
    </Response>
  `);
});

// --- Vite Middleware ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
