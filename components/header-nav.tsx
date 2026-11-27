'use client'

import Link from 'next/link'
import { useSelectedLayoutSegments } from 'next/navigation'
import { DocumentSteps, EventSteps } from '@/components/steps'

const ITEMS = [
	{ label: 'Events', segment: 'events', href: '/events' },
	{ label: 'Documents', segment: 'documents', href: '/documents' },
	{ label: 'Templates', segment: 'templates', href: '/templates' },
] as const

const EVENT_SETUP_STEPS: Record<string, string> = { documents: 'Documents', fields: 'Fields', share: 'Share' }

export function HeaderNav() {
	const [section, id, page, step] = useSelectedLayoutSegments()

	if (section === 'events') {
		if (id === 'new') return <EventSteps current="Details" />
		if (page === 'setup') return <EventSteps current={EVENT_SETUP_STEPS[step]} />
	}

	if (section === 'documents') {
		if (page === 'edit') return <DocumentSteps current="Fields" />
		if (page === 'signers') return <DocumentSteps current="Signers" />
	}

	return (
		<nav className="flex items-center gap-0.5 text-sm font-medium md:gap-1 md:text-base">
			{ITEMS.map(({ label, segment, href }) => {
				const current = section === segment

				return (
					<Link
						key={label}
						href={href}
						aria-current={current ? 'page' : undefined}
						className={`inline-flex h-9 items-center rounded-md px-2 md:px-3 ${current ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-500 hover:text-neutral-950'}`}
					>
						{label}
					</Link>
				)
			})}
		</nav>
	)
}
