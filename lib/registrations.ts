import 'server-only'
import { cookies } from 'next/headers'

const COOKIE = 'registrations'
const MAX_AGE = 365 * 24 * 60 * 60

async function readRegistrations(): Promise<Record<string, string>> {
	try {
		const value = JSON.parse((await cookies()).get(COOKIE)?.value ?? '{}')

		return value && typeof value === 'object' ? value : {}
	} catch {
		return {}
	}
}

export async function getRegistration(eventId: number) {
	const slug = (await readRegistrations())[eventId]

	return typeof slug === 'string' ? slug : null
}

export async function rememberRegistration(eventId: number, submitterSlug: string) {
	const registrations = { ...(await readRegistrations()), [eventId]: submitterSlug }

	;(await cookies()).set(COOKIE, JSON.stringify(registrations), {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		maxAge: MAX_AGE,
		sameSite: 'lax',
		path: '/',
	})
}
