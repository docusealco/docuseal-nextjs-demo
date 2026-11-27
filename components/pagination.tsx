import Link from 'next/link'
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/icons'

const LINK =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'
const DISABLED =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-200 px-3 text-sm font-medium text-neutral-400'

type Props = {
	page: number
	hasNext: boolean
	pathname: string
	query?: Record<string, string | string[] | undefined>
}

export function Pagination({ page, hasNext, pathname, query }: Props) {
	if (page <= 1 && !hasNext) return null

	const href = (target: number) => ({
		pathname,
		query: {
			...Object.fromEntries(Object.entries(query ?? {}).filter(([, value]) => value !== undefined)),
			page: target,
		},
	})

	return (
		<nav className="mt-4 flex items-center justify-between gap-4" aria-label="Pagination">
			{page > 1 ? (
				<Link href={href(page - 1)} className={LINK} rel="prev">
					<ArrowLeftIcon className="size-4 shrink-0" />
					Previous
				</Link>
			) : (
				<span className={DISABLED}>
					<ArrowLeftIcon className="size-4 shrink-0" />
					Previous
				</span>
			)}
			<span className="text-sm text-neutral-500">Page {page}</span>
			{hasNext ? (
				<Link href={href(page + 1)} className={LINK} rel="next">
					Next
					<ArrowRightIcon className="size-4 shrink-0" />
				</Link>
			) : (
				<span className={DISABLED}>
					Next
					<ArrowRightIcon className="size-4 shrink-0" />
				</span>
			)}
		</nav>
	)
}
