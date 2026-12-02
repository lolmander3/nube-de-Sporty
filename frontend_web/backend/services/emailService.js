const nodemailer = require('nodemailer');

const getTransporter = () => {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass || !Number.isInteger(port) || port <= 0) {
        throw new Error('El servicio de correo no está configurado');
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: process.env.SMTP_SECURE === 'true' || port === 465,
        auth: { user, pass }
    });
};

const sendPasswordResetCode = async (email, code) => {
    const from = process.env.MAIL_FROM || process.env.SMTP_USER;
    if (!from) {
        throw new Error('Falta configurar MAIL_FROM o SMTP_USER');
    }

    const transporter = getTransporter();
    await transporter.sendMail({
        from,
        to: email,
        subject: 'Código para restablecer tu contraseña - Sporting Club',
        text: `Tu código de recuperación es ${code}. Es válido por 15 minutos. Si no solicitaste este cambio, ignora este correo.`,
        html: `
            <div style="font-family:Arial,sans-serif;color:#251818;max-width:560px;margin:0 auto;padding:24px">
                <h1 style="color:#8b0000;font-size:22px">Restablece tu contraseña</h1>
                <p>Usa este código para crear una nueva contraseña en Sporting Club:</p>
                <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#8b0000">${code}</p>
                <p>El código vence en 15 minutos. Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
            </div>
        `
    });
};

module.exports = { sendPasswordResetCode };
