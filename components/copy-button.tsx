'use client'

import { type ReactNode, useState } from 'react'

type Props = { text: string; className: string; buttonClassName: string; title?: string; children: ReactNode }

export function CopyButton({ text, className, buttonClassName, title, children }: Props) {
	const [copied, setCopied] = useState(false)

	async function copy() {
		try {
			await navigator.clipboard.writeText(text)
		} catch {
			// The clipboard is unavailable on an insecure origin or without permission.
			return
		}

		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	return (
		<div className={className}>
			<button
				type="button"
				title={title}
				data-copied={copied ? '' : undefined}
				className={buttonClassName}
				onClick={copy}
			>
				{children}
			</button>
		</div>
	)
}
