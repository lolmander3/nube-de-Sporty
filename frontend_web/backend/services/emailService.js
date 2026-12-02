const sendPasswordResetCode = async (email, code) => {
    const apiKey = process.env.BREVO_API_KEY;
    const from = process.env.MAIL_FROM;
    if (!apiKey || !from) {
        throw new Error('El servicio de correo no está configurado');
    }

    const payload = {
        sender: { email: from, name: 'Sporting Club' },
        to: [{ email }],
        subject: 'Código para restablecer tu contraseña - Sporting Club',
        htmlContent: `
            <div style="font-family:Arial,sans-serif;color:#251818;max-width:560px;margin:0 auto;padding:24px">
                <h1 style="color:#8b0000;font-size:22px">Restablece tu contraseña</h1>
                <p>Usa este código para crear una nueva contraseña en Sporting Club:</p>
                <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#8b0000">${code}</p>
                <p>El código vence en 15 minutos. Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
            </div>
        `
    };

    let response;
    try {
        response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': apiKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
    } catch (error) {
        console.error('Error de conexión con la API de Brevo:', error);
        throw error;
    }

    if (!response.ok) {
        const responseBody = await response.text();
        console.error('Brevo rechazó el correo de recuperación:', {
            status: response.status,
            response: responseBody
        });
        throw new Error(`Brevo respondió con HTTP ${response.status}`);
    }
};

module.exports = { sendPasswordResetCode };
