import Link from 'next/link'

type Props = { pathname: string; archived: boolean; counts: { active: number; archived: number } }

export function ArchiveTabs({ pathname, archived, counts }: Props) {
	if (counts.archived === 0 && !archived) return <div className="mt-5"></div>

	const tabs = [
		{ label: 'Active', href: pathname, current: !archived, count: counts.active },
		{ label: 'Archived', href: `${pathname}?archived=true`, current: archived, count: counts.archived },
	]

	return (
		<nav className="mt-8 flex flex-wrap items-center gap-1 text-base font-medium">
			{tabs.map(({ label, href, current, count }) => (
				<Link
					key={label}
					href={href}
					aria-current={current ? 'page' : undefined}
					className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 ${current ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-500 hover:text-neutral-950'}`}
				>
					{label} <span className="font-normal text-neutral-500">{count}</span>
				</Link>
			))}
		</nav>
	)
}
