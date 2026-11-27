import * as z from 'zod'
import { PAGE_SIZE } from '@/lib/definitions'

export type Page<T> = { items: T[]; page: number; hasNext: boolean }

const PageSchema = z.coerce.number().int().min(1).catch(1)

export async function paginate<T>(
	pageParam: string | string[] | undefined,
	query: (range: { skip: number; take: number }) => Promise<T[]>,
): Promise<Page<T>> {
	const page = PageSchema.parse(pageParam)
	const items = await query({ skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE + 1 })

	return { items: items.slice(0, PAGE_SIZE), page, hasNext: items.length > PAGE_SIZE }
}
