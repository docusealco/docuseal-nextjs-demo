'use client'

import type { ButtonHTMLAttributes } from 'react'
import { useFormStatus } from 'react-dom'

export function SubmitButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
	const { pending } = useFormStatus()

	return <button type="submit" disabled={pending} {...props} />
}
