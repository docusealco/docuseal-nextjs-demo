'use client'

import type { ReactNode } from 'react'

type Props = { action: () => Promise<void>; message: string; children: ReactNode }

export function ConfirmForm({ action, message, children }: Props) {
	return (
		<form
			action={action}
			onSubmit={(e) => {
				if (!window.confirm(message)) e.preventDefault()
			}}
		>
			{children}
		</form>
	)
}
