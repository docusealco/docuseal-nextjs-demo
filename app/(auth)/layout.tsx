import { Header } from '@/components/header'
import { Notices } from '@/components/notices'

export default function AuthLayout({ children }: LayoutProps<'/'>) {
	return (
		<>
			<Header />
			<Notices />
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">{children}</main>
		</>
	)
}
