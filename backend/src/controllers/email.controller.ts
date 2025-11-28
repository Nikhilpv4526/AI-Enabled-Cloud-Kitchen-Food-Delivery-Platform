import { Request, Response } from 'express';
import { sendEmail } from '../services/email.service';
import { z } from 'zod';

const EmailSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  html: z.string(),
});

export async function sendMail(req: Request, res: Response) {
  try {
    const { to, subject, html } = EmailSchema.parse(req.body);
    const info = await sendEmail(to, subject, html);
    res.json({ message: 'Email sent', info });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: err.errors });
    }
    res.status(500).json({ message: 'Failed to send email', error: err });
  }
}
