import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { sendVerificationEmail } from '../services/emailService';

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'changeme-super-secret';
const JWT_EXPIRES_IN = '7d';

function generateToken(length = 32): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let token = '';
    for (let i = 0; i < length; i++) {
        token += chars[Math.floor(Math.random() * chars.length)];
    }
    return token;
}

export class AuthController {
    // POST /api/auth/register
    async register(req: Request, res: Response) {
        try {
            const { email, password, full_name } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email dan password wajib diisi.' });
            }

            if (password.length < 8) {
                return res.status(400).json({ error: 'Password minimal 8 karakter.' });
            }

            // Check if user already exists
            const existing = await prisma.user.findUnique({ where: { email } });
            if (existing) {
                return res.status(409).json({ error: 'Email sudah terdaftar.' });
            }

            const password_hash = await bcrypt.hash(password, 12);
            const verification_token = generateToken(40);

            const user = await prisma.user.create({
                data: {
                    email,
                    password_hash,
                    full_name: full_name || null,
                    is_verified: false,
                    verification_token,
                },
            });

            // Send verification email
            await sendVerificationEmail(user.email, user.full_name || '', verification_token);

            return res.status(201).json({
                message: 'Registrasi berhasil! Silakan cek email Anda untuk verifikasi akun.',
            });
        } catch (error: any) {
            console.error('Register error:', error);
            return res.status(500).json({ error: 'Terjadi kesalahan server.' });
        }
    }

    // GET /api/auth/verify?token=xxx
    async verifyEmail(req: Request, res: Response) {
        try {
            const { token } = req.query;

            if (!token || typeof token !== 'string') {
                return res.status(400).json({ error: 'Token tidak valid.' });
            }

            const user = await prisma.user.findFirst({
                where: { verification_token: token, is_verified: false },
            });

            if (!user) {
                return res.status(400).json({ error: 'Token tidak valid atau sudah digunakan.' });
            }

            await prisma.user.update({
                where: { id: user.id },
                data: { is_verified: true, verification_token: null },
            });

            // Redirect to frontend
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
            return res.redirect(`${frontendUrl}/login?verified=true`);
        } catch (error: any) {
            console.error('Verify email error:', error);
            return res.status(500).json({ error: 'Terjadi kesalahan server.' });
        }
    }

    // POST /api/auth/login
    async login(req: Request, res: Response) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email dan password wajib diisi.' });
            }

            const user = await prisma.user.findUnique({ where: { email } });
            if (!user) {
                return res.status(401).json({ error: 'Email atau password salah.' });
            }

            const passwordMatch = await bcrypt.compare(password, user.password_hash);
            if (!passwordMatch) {
                return res.status(401).json({ error: 'Email atau password salah.' });
            }

            if (!user.is_verified) {
                return res.status(403).json({ error: 'Email belum diverifikasi. Silakan cek inbox Anda.' });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email, full_name: user.full_name },
                JWT_SECRET,
                { expiresIn: JWT_EXPIRES_IN }
            );

            return res.json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    full_name: user.full_name,
                },
            });
        } catch (error: any) {
            console.error('Login error:', error);
            return res.status(500).json({ error: 'Terjadi kesalahan server.' });
        }
    }

    // GET /api/auth/me — validate token and return user data
    async me(req: Request, res: Response) {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(401).json({ error: 'Token tidak ditemukan.' });
            }

            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, JWT_SECRET) as {
                id: string; email: string; full_name?: string;
            };

            const user = await prisma.user.findUnique({ where: { id: decoded.id } });
            if (!user) {
                return res.status(401).json({ error: 'User tidak ditemukan.' });
            }

            return res.json({
                id: user.id,
                email: user.email,
                full_name: user.full_name,
            });
        } catch (error: any) {
            return res.status(401).json({ error: 'Token tidak valid atau sudah expired.' });
        }
    }
}
