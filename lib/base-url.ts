import 'server-only'
import { headers } from 'next/headers'

export async function getBaseUrl() {
	const headerList = await headers()
	const host = headerList.get('x-forwarded-host') ?? headerList.get('host')

	const protocol = headerList.get('x-forwarded-proto')?.split(',')[0].trim() || 'http'

	return `${protocol}://${host}`
}
