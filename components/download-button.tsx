'use client'

import { useState } from 'react'
import { DownloadIcon } from '@/components/icons'
import { Spinner } from '@/components/spinner'

type Props = { href: string; label?: string; className: string }

async function save(href: string) {
	const response = await fetch(href)

	if (!response.ok) throw new Error('The file is not available')

	const filename = /filename\*=UTF-8''(.+)$/.exec(response.headers.get('Content-Disposition') ?? '')?.[1]
	const blobUrl = URL.createObjectURL(await response.blob())
	const link = document.createElement('a')

	link.href = blobUrl
	link.download = decodeURIComponent(filename ?? 'document.pdf')
	link.click()

	URL.revokeObjectURL(blobUrl)
}

export function DownloadButton({ href, label = 'Download', className }: Props) {
	const [pending, setPending] = useState(false)

	async function download() {
		setPending(true)

		try {
			await save(href)
		} catch {
			alert('Failed to download the file')
		} finally {
			setPending(false)
		}
	}

	return (
		<div className="inline-block">
			<button
				type="button"
				className={`group cursor-pointer ${className} disabled:cursor-wait disabled:opacity-60`}
				disabled={pending}
				onClick={download}
			>
				<Spinner />
				<DownloadIcon className="size-4 shrink-0 group-disabled:hidden" />
				{label}
			</button>
		</div>
	)
}
