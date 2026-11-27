import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
	title: 'Event Registrations',
	icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html lang="en">
			<body className="flex min-h-dvh flex-col bg-white text-neutral-950 antialiased">{children}</body>
		</html>
	)
}
