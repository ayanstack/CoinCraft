import nodemailer from "nodemailer";

const buildSmtpTransporter = ({ port, secure }) => {
    const cleanUser = String(process.env.EMAIL_USER || "").trim();
    // Google App Passwords are 16 characters often formatted with spaces; strip whitespace
    const cleanPassword = String(process.env.EMAIL_PASS || "").replace(/\s+/g, "").trim();

    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port,
        secure,
        family: 4, // Force IPv4 inside Docker/Render containers where IPv6 can hang
        auth: {
            user: cleanUser,
            pass: cleanPassword,
        },
        connectionTimeout: 5000,
        greetingTimeout: 4000,
        socketTimeout: 8000,
    });
};

export const isEmailConfigured = () => {
    return Boolean(
        process.env.BREVO_API_KEY ||
        process.env.RESEND_API_KEY ||
        (process.env.EMAIL_USER && process.env.EMAIL_PASS)
    );
};

const sendViaBrevoHttps = async ({ to, subject, text, html, attachments }) => {
    const senderEmail = String(process.env.EMAIL_USER || process.env.EMAIL_FROM || "").trim();
    if (!senderEmail) {
        return { success: false, error: "EMAIL_USER or EMAIL_FROM is required for Brevo sender" };
    }

    const payload = {
        sender: { name: "CoinCraft", email: senderEmail },
        to: [{ email: to }],
        subject,
        ...(html ? { htmlContent: html } : {}),
        ...(text ? { textContent: text } : {}),
    };

    if (Array.isArray(attachments) && attachments.length > 0) {
        payload.attachment = attachments.map((att) => ({
            name: att.filename || "statement.pdf",
            content: Buffer.isBuffer(att.content)
                ? att.content.toString("base64")
                : Buffer.from(att.content || "").toString("base64"),
        }));
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "api-key": String(process.env.BREVO_API_KEY).trim(),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        return { success: false, error: data?.message || `Brevo HTTP ${response.status}` };
    }

    return { success: true, messageId: data?.messageId || "brevo-ok", provider: "brevo" };
};

const sendViaResendHttps = async ({ to, subject, text, html, attachments }) => {
    const fromEmail = String(process.env.EMAIL_FROM || "CoinCraft <onboarding@resend.dev>").trim();
    const payload = {
        from: fromEmail,
        to: [to],
        subject,
        ...(html ? { html } : {}),
        ...(text ? { text } : {}),
    };

    if (Array.isArray(attachments) && attachments.length > 0) {
        payload.attachments = attachments.map((att) => ({
            filename: att.filename || "statement.pdf",
            content: Buffer.isBuffer(att.content)
                ? att.content.toString("base64")
                : Buffer.from(att.content || "").toString("base64"),
        }));
    }

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${String(process.env.RESEND_API_KEY).trim()}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        return { success: false, error: data?.message || `Resend HTTP ${response.status}` };
    }

    return { success: true, messageId: data?.id || "resend-ok", provider: "resend" };
};

const sendViaSmtpWithFallback = async ({ to, subject, text, html, attachments }) => {
    const mailOptions = {
        from: `"CoinCraft" <${String(process.env.EMAIL_USER).trim()}>`,
        to,
        subject,
        text,
        html,
        attachments,
    };

    // Try STARTTLS (587) over IPv4 first, then SSL (465) over IPv4
    const attempts = [
        { port: 587, secure: false },
        { port: 465, secure: true },
    ];

    let lastError = "SMTP connection failed";
    for (const config of attempts) {
        const transporter = buildSmtpTransporter(config);
        try {
            const info = await Promise.race([
                transporter.sendMail(mailOptions),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error(`SMTP port ${config.port} timed out`)), 6000)
                ),
            ]);
            return { success: true, messageId: info.messageId, provider: `smtp-${config.port}` };
        } catch (error) {
            lastError = error.message;
        } finally {
            transporter.close();
        }
    }

    return { success: false, error: lastError };
};

export const sendEmail = async ({ to, subject, text, html, attachments }) => {
    if (!isEmailConfigured()) {
        console.warn(`[EmailService] Email sending skipped (not configured). To: ${to}, Subject: ${subject}`);
        return {
            success: false,
            skipped: true,
            message: "Email credentials not configured in environment",
        };
    }

    try {
        // Prefer HTTPS port 443 providers (never blocked on Render free tier)
        if (process.env.BREVO_API_KEY) {
            const brevoResult = await sendViaBrevoHttps({ to, subject, text, html, attachments });
            if (brevoResult.success) return brevoResult;
            console.error("[EmailService] Brevo HTTPS failed:", brevoResult.error);
        }

        if (process.env.RESEND_API_KEY) {
            const resendResult = await sendViaResendHttps({ to, subject, text, html, attachments });
            if (resendResult.success) return resendResult;
            console.error("[EmailService] Resend HTTPS failed:", resendResult.error);
        }

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            const smtpResult = await sendViaSmtpWithFallback({ to, subject, text, html, attachments });
            if (!smtpResult.success) {
                console.error("[EmailService] SMTP failed:", smtpResult.error);
            }
            return smtpResult;
        }

        return { success: false, error: "No working email provider succeeded" };
    } catch (error) {
        console.error("[EmailService] Failed to send email:", error.message);
        return {
            success: false,
            error: error.message,
        };
    }
};
