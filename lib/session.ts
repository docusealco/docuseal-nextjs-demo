import 'server-only'
import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'
import { env } from '@/lib/env'

const COOKIE = 'session'
const MAX_AGE = 7 * 24 * 60 * 60

type SessionPayload = { accountId: number; expiresAt: string }

const encodedKey = new TextEncoder().encode(env.SESSION_SECRET)

function encrypt(payload: SessionPayload) {
	return new SignJWT(payload)
		.setProtectedHeader({ alg: 'HS256' })
		.setIssuedAt()
		.setExpirationTime('7d')
		.sign(encodedKey)
}

async function decrypt(session: string | undefined = '') {
	try {
		const { payload } = await jwtVerify<SessionPayload>(session, encodedKey, { algorithms: ['HS256'] })

		return payload
	} catch {
		return null
	}
}

export async function createSession(accountId: number) {
	const expiresAt = new Date(Date.now() + MAX_AGE * 1000)
	const session = await encrypt({ accountId, expiresAt: expiresAt.toISOString() })

	;(await cookies()).set(COOKIE, session, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		expires: expiresAt,
		sameSite: 'lax',
		path: '/',
	})
}

export async function deleteSession() {
	;(await cookies()).delete(COOKIE)
}

export async function readSession() {
	return decrypt((await cookies()).get(COOKIE)?.value)
}
