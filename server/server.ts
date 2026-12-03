import express from "express";
import type { Request, Response } from "express";
import nodemailer from "nodemailer";
import emailjs, { EmailJSResponseStatus } from "@emailjs/nodejs";
import { rateLimit } from "express-rate-limit";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const RECIPIENT_EMAIL = process.env.CONTACT_TO_EMAIL || "lamoudiisra@gmail.com";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function logContactDeliveryError(error: unknown) {
  if (error instanceof EmailJSResponseStatus) {
    const secrets = [
      process.env.EMAILJS_PUBLIC_KEY,
      process.env.EMAILJS_PRIVATE_KEY,
    ].filter((value): value is string => Boolean(value));
    const message = secrets.reduce(
      (text, secret) => text.split(secret).join("[redacted]"),
      error.text
    );
    console.error(
      `EmailJS delivery failed (HTTP ${error.status}): ${message.slice(0, 500)}`
    );
    return;
  }

  console.error(
    "Failed to send contact email:",
    error instanceof Error ? error.message : "Unknown email delivery error."
  );
}

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown;
}

const contactRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      ok: false,
      code: "RATE_LIMITED",
      error: "Too many messages. Please try again in a few minutes.",
    });
  },
});

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function validateContactPayload(body: ContactPayload) {
  const name = typeof body.name === "string" ? sanitizeHeaderValue(body.name) : "";
  const email = typeof body.email === "string" ? sanitizeHeaderValue(body.email) : "";
  const subject =
    typeof body.subject === "string" ? sanitizeHeaderValue(body.subject) : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 120) {
    return { error: "Please enter a valid name (up to 120 characters)." };
  }
  if (!email || email.length > 200 || !EMAIL_REGEX.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (!subject || subject.length > 200) {
    return { error: "Please enter a subject (up to 200 characters)." };
  }
  if (!message || message.length > 5000) {
    return { error: "Please enter a message (up to 5000 characters)." };
  }

  return { data: { name, email, subject, message } };
}

async function sendViaEmailJs(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    return false;
  }

  await emailjs.send(
    serviceId,
    templateId,
    {
      name: params.name,
      from_name: params.name,
      email: params.email,
      from_email: params.email,
      reply_to: params.email,
      subject: params.subject,
      title: params.subject,
      message: params.message,
      to_email: RECIPIENT_EMAIL,
    },
    { publicKey, privateKey }
  );

  return true;
}

async function sendViaResend(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return false;
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "IsraDev Portfolio <onboarding@resend.dev>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [RECIPIENT_EMAIL],
      reply_to: params.email,
      subject: `[IsraDev Portfolio] ${params.subject}`,
      text: [
        `New contact form message from ${params.name} (${params.email})`,
        "",
        `Subject: ${params.subject}`,
        "",
        params.message,
      ].join("\n"),
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "Unknown Resend error");
    throw new Error(`Email delivery failed (${response.status}): ${errText}`);
  }

  return true;
}

async function sendViaSmtp(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    return false;
  }

  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"${params.name} via IsraDev" <${user}>`,
    to: RECIPIENT_EMAIL,
    replyTo: params.email,
    subject: `[IsraDev Portfolio] ${params.subject}`,
    text: [
      `New contact form message from ${params.name} (${params.email})`,
      "",
      `Subject: ${params.subject}`,
      "",
      params.message,
    ].join("\n"),
  });

  return true;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
  if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error("TRUST_PROXY_HOPS must be a non-negative integer.");
  }
  app.set("trust proxy", trustProxyHops);

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app.use("/api/contact", (req, res, next) => {
    if (req.method !== "POST") {
      return next();
    }
    return contactRateLimiter(req, res, next);
  });
  app.use(express.json({ limit: "32kb" }));

  app.post(
    "/api/contact",
    async (req: Request, res: Response) => {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? (req.body as ContactPayload)
        : {};

    if (
      body.website !== undefined &&
      body.website !== null &&
      (typeof body.website !== "string" || body.website.trim() !== "")
    ) {
      return res.status(400).json({
        ok: false,
        code: "INVALID_SUBMISSION",
        error: "Invalid form submission.",
      });
    }

    const validation = validateContactPayload(body);
    if ("error" in validation) {
      return res.status(400).json({ ok: false, error: validation.error });
    }

    try {
      const sentWithEmailJs = await sendViaEmailJs(validation.data);
      if (sentWithEmailJs) {
        return res.json({ ok: true });
      }

      const sentWithResend = await sendViaResend(validation.data);
      if (sentWithResend) {
        return res.json({ ok: true });
      }

      const sentWithSmtp = await sendViaSmtp(validation.data);
      if (sentWithSmtp) {
        return res.json({ ok: true });
      }

      return res.status(503).json({
        ok: false,
        code: "EMAIL_NOT_CONFIGURED",
        error:
          "Automatic email delivery is not configured on the server yet.",
      });
    } catch (error) {
      logContactDeliveryError(error);
      return res.status(502).json({
        ok: false,
        code: "DELIVERY_FAILED",
        error: "Unable to deliver your message right now. Please use direct email below.",
      });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.join(projectRoot, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer } = await import("vite");
    const vite = await createServer({
      root: projectRoot,
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server failed to start:", error);
  process.exit(1);
});
