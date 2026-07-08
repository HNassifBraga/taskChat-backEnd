import * as nodemailer from 'nodemailer';
export class EmailService {
    createTransporter() {
        const host = process.env.SMTP_HOST;
        const port = Number(process.env.SMTP_PORT ?? 587);
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const from = process.env.SMTP_FROM ?? user;
        if (!host || !user || !pass || !from) {
            return null;
        }
        const transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: {
                user,
                pass,
            },
        });
        return { transporter, from };
    }
    async sendLoginUnlockCode(input) {
        const mail = this.createTransporter();
        if (!mail) {
            console.log(`Código de desbloqueio para ${input.to}: ${input.code}`);
            return;
        }
        await mail.transporter.sendMail({
            from: mail.from,
            to: input.to,
            subject: 'Código de desbloqueio do TaskChat',
            text: `Seu código de desbloqueio é ${input.code}. Ele expira em 15 minutos.`,
            html: `<p>Seu código de desbloqueio é <strong>${input.code}</strong>.</p><p>Ele expira em 15 minutos.</p>`,
        });
    }
    async sendPasswordResetCode(input) {
        const mail = this.createTransporter();
        if (!mail) {
            console.log(`Código de recuperação de senha para ${input.to}: ${input.code}`);
            return;
        }
        await mail.transporter.sendMail({
            from: mail.from,
            to: input.to,
            subject: 'Recuperação de senha do TaskChat',
            text: `Seu código para redefinir a senha é ${input.code}. Ele expira em 15 minutos.`,
            html: `<p>Seu código para redefinir a senha é <strong>${input.code}</strong>.</p><p>Ele expira em 15 minutos.</p>`,
        });
    }
}
//# sourceMappingURL=emailService.js.map