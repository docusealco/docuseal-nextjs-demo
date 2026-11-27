import 'server-only'
import { cookies } from 'next/headers'

const COOKIE = 'flash'

export type Flash = { id: string; type: 'success' | 'error'; message: string }

// Readable by the browser, which removes it once the message has been shown (components/flash-message.tsx).
export async function setFlash(message: string, type: Flash['type'] = 'success') {
	const flash: Flash = { id: crypto.randomUUID(), type, message }

	;(await cookies()).set(COOKIE, JSON.stringify(flash), { maxAge: 60, sameSite: 'lax', path: '/' })
}

export async function getFlash(): Promise<Flash | null> {
	const value = (await cookies()).get(COOKIE)?.value

	if (!value) return null

	try {
		const { id, type, message } = JSON.parse(value)

		return typeof id === 'string' && typeof message === 'string'
			? { id, type: type === 'error' ? 'error' : 'success', message }
			: null
	} catch {
		return null
	}
}
