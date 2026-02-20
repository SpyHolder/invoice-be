import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for 587
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export async function sendVerificationEmail(
    email: string,
    fullName: string,
    verificationToken: string
): Promise<void> {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000';
    const verifyUrl = `${backendUrl}/api/auth/verify?token=${verificationToken}`;
    const smtpFrom = process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@invoiceapp.com';

    await transporter.sendMail({
        from: `"Invoice App" <${smtpFrom}>`,
        to: email,
        subject: 'Verifikasi Email Anda',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">Invoice App</h1>
                </div>
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333; margin-top: 0;">Halo${fullName ? ', ' + fullName : ''}! 👋</h2>
                    <p style="color: #555; font-size: 16px; line-height: 1.6;">
                        Terima kasih telah mendaftar di Invoice App. Klik tombol di bawah untuk memverifikasi alamat email Anda dan mengaktifkan akun.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verifyUrl}"
                           style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 32px;
                                  text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
                            ✉️ Verifikasi Email Saya
                        </a>
                    </div>
                    <p style="color: #888; font-size: 13px;">
                        Jika Anda tidak mendaftar, abaikan email ini. Link akan kadaluarsa setelah 24 jam.
                    </p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="color: #aaa; font-size: 12px; text-align: center;">
                        Atau salin link ini ke browser Anda:<br>
                        <a href="${verifyUrl}" style="color: #667eea; word-break: break-all;">${verifyUrl}</a>
                    </p>
                </div>
            </div>
        `,
    });
}
