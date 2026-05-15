import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import Stripe from "stripe";
import { Resend } from "resend";

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  // Robust production detection for Cloud Run
  const isProd = process.env.NODE_ENV === "production" || 
                 !!process.env.K_SERVICE || 
                 !!process.env.K_REVISION;

  // Safe directory detection for serving static files
  const rootPath = process.cwd();
  
  // Determine distPath robustly
  const getDistPath = () => {
    // In production, when bundled with esbuild to CJS and output to dist/server.cjs:
    // __dirname will be the 'dist' directory itself.
    if (typeof __dirname !== 'undefined' && fs.existsSync(path.join(__dirname, "index.html"))) {
      console.log(`[STARTUP] Detected bundled production environment. serving from __dirname: ${__dirname}`);
      return __dirname;
    }

    const possiblePaths = [
      path.join(rootPath, "dist"),
      path.resolve("dist"),
      "/app/applet/dist",
      "/dist"
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p) && fs.existsSync(path.join(p, "index.html"))) {
        console.log(`[STARTUP] Found valid distPath: ${p}`);
        return p;
      }
    }
    
    return path.join(rootPath, "dist"); 
  };

  const distPath = getDistPath();
  const absoluteIndex = path.resolve(distPath, "index.html");
  
  console.log(`[STARTUP] isProd: ${isProd}, PORT: ${PORT}, CWD: ${rootPath}`);
  console.log(`[STARTUP] Final distPath: ${distPath}`);
  console.log(`[STARTUP] index.html exists at ${absoluteIndex}: ${fs.existsSync(absoluteIndex)}`);

  // Initialize Stripe lazily
  let stripeClient: Stripe | null = null;
  const getStripe = () => {
    if (!stripeClient) {
      const key = process.env.STRIPE_SECRET_KEY;
      if (!key) {
        console.warn("STRIPE_SECRET_KEY is missing. Using mock key for initialization.");
      }
      // Handle possible default exports from bundled CJS
      const StripeConstructor = (Stripe as any).default || Stripe;
      stripeClient = new StripeConstructor(key || "sk_test_mock_key", {
        apiVersion: "2024-12-18.acacia" as any
      });
    }
    return stripeClient!;
  };

  // Initialize Resend lazily
  let resendClient: Resend | null = null;
  const getResend = () => {
    if (!resendClient) {
      const key = process.env.RESEND_API_KEY;
      if (!key) {
        console.warn("RESEND_API_KEY is missing. Emails will not be sent.");
      }
      // Handle possible default exports from bundled CJS
      const ResendConstructor = (Resend as any).default || Resend;
      resendClient = new ResendConstructor(key || "re_mock_key");
    }
    return resendClient!;
  };

  app.use(express.json());
  app.use(cors());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      env: process.env.NODE_ENV,
      isProduction: isProd,
      port: PORT,
      timestamp: new Date().toISOString()
    });
  });

  app.post("/api/send-email", async (req, res) => {
    try {
      const { to, subject } = req.body;
      console.log(`[EMAILS] Sending email to ${to} with subject "${subject}" is currently DISABLED.`);
      
      // Simulate success to avoid breaking frontend UI flows that expect a response
      res.json({ id: "disabled-mock-id", disabled: true });
    } catch (error: any) {
      console.error("Email Catch Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, currency = "gbp" } = req.body;
      const stripe = getStripe();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency,
        automatic_payment_methods: { enabled: true },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Stripe Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Handle static files and SPA routing
  if (!isProd) {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
      console.log("[INFO] Vite development middleware loaded");
    } catch (e) {
      console.error("[ERROR] Failed to load Vite server:", e);
      // Fallback to static if vite fails
      app.use(express.static(distPath));
    }
  } else {
    // In production, serve built files
    app.use(express.static(distPath));

    app.get("*", (req, res) => {
      // Don't serve index.html for API routes
      if (req.path.startsWith("/api/")) {
        return res.status(404).json({ error: "API route not found" });
      }

      if (!fs.existsSync(absoluteIndex)) {
        console.error(`[CRITICAL] absoluteIndex not found at: ${absoluteIndex}. Current distPath: ${distPath}`);
        return res.status(500).send(`Application Error: Entry file missing at ${absoluteIndex}`);
      }

      res.sendFile(absoluteIndex, (err) => {
        if (err) {
          console.error(`[ERROR] res.sendFile failed for ${absoluteIndex}:`, err);
          if (!res.headersSent) {
            res.status(500).send("Internal Server Error during file transmission.");
          }
        }
      });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[INFO] Server running on http://0.0.0.0:${PORT} (Prod: ${isProd})`);
  });
}

startServer().catch((err) => {
  console.error("[CRITICAL] Global server failure:", err);
  process.exit(1);
});
