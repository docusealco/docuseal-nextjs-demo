'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { Flash } from '@/lib/flash'

export function FlashMessage({ flash }: { flash: Flash }) {
	const location = `${usePathname()}?${useSearchParams()}`
	const [shownOn] = useState(location)
	const [dismissed, setDismissed] = useState(false)

	useEffect(() => {
		document.cookie = 'flash=; path=/; max-age=0'
	}, [])

	// The layout that renders the message stays mounted across navigations, so leaving the page dismisses it for good.
	if (location !== shownOn && !dismissed) setDismissed(true)

	if (dismissed) return null

	return flash.type === 'error' ? (
		<p className="border-b border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-700 sm:px-6">
			{flash.message}
		</p>
	) : (
		<p className="border-b border-neutral-200 bg-neutral-50 px-4 py-3 text-center text-sm font-medium sm:px-6">
			{flash.message}
		</p>
	)
}
