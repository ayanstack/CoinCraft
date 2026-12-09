import nodemailer from "nodemailer";

let cachedTransporter = null;

const getTransporter = () => {
    if (cachedTransporter) {
        return cachedTransporter;
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return null;
    }

    // Google App Passwords are 16 characters often formatted with spaces; strip whitespace for nodemailer
    const cleanPassword = String(process.env.EMAIL_PASS).replace(/\s+/g, "").trim();

    cachedTransporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: String(process.env.EMAIL_USER).trim(),
            pass: cleanPassword,
        },
        connectionTimeout: 10000, // 10 seconds max to establish connection
        greetingTimeout: 5000,    // 5 seconds max greeting timeout
        socketTimeout: 15000,     // 15 seconds max inactivity timeout
    });

    return cachedTransporter;
};

export const isEmailConfigured = () => {
    return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
};

export const sendEmail = async ({ to, subject, text, html, attachments }) => {
    const transporter = getTransporter();

    if (!transporter) {
        console.warn(`[EmailService] Email sending skipped (SMTP not configured). To: ${to}, Subject: ${subject}`);
        return {
            success: false,
            skipped: true,
            message: "Email credentials not configured in environment",
        };
    }

    try {
        // Enforce a hard 12-second timeout on the send operation so requests never hang
        const sendPromise = transporter.sendMail({
            from: `"CoinCraft" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html,
            attachments,
        });

        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Email sending timed out after 12s")), 12000)
        );

        const info = await Promise.race([sendPromise, timeoutPromise]);

        return {
            success: true,
            messageId: info.messageId,
        };
    } catch (error) {
        console.error("[EmailService] Failed to send email:", error.message);
        return {
            success: false,
            error: error.message,
        };
    }
};
