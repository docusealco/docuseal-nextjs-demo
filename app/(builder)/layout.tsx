import { Header } from '@/components/header'
import { HeaderNav } from '@/components/header-nav'
import { Notices } from '@/components/notices'
import { getAccount } from '@/lib/dal'

export default async function BuilderLayout({ children }: LayoutProps<'/'>) {
	const account = await getAccount()

	return (
		<div className="flex h-dvh flex-col overflow-hidden">
			<Header account={account} width="builder">
				<HeaderNav />
			</Header>
			<Notices />
			<main className="flex min-h-0 flex-1 flex-col">{children}</main>
		</div>
	)
}
