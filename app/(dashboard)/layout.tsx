import { Header } from '@/components/header'
import { HeaderNav } from '@/components/header-nav'
import { Notices } from '@/components/notices'
import { getAccount } from '@/lib/dal'

export default async function DashboardLayout({ children }: LayoutProps<'/'>) {
	const account = await getAccount()

	return (
		<>
			<Header account={account}>
				<HeaderNav />
			</Header>
			<Notices />
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">{children}</main>
		</>
	)
}
