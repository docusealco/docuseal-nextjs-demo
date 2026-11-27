import type { Metadata } from 'next'
import { Builder } from '@/components/builder'
import { getAccount, getTemplate } from '@/lib/dal'
import { BUILDER_CSS, EMBED_HOST, builderToken } from '@/lib/docuseal'

type Props = PageProps<'/templates/[id]/edit'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return { title: (await getTemplate((await params).id)).name }
}

export default async function EditTemplatePage({ params }: Props) {
	const account = await getAccount()
	const template = await getTemplate((await params).id)

	return (
		<Builder
			token={await builderToken(account, template)}
			host={EMBED_HOST}
			customCss={BUILDER_CSS}
			templateId={template.id}
			title
			revisions
			autosave={false}
			redirectUrl="/templates"
			customButton={{ title: 'Preview', url: `/templates/${template.id}/preview` }}
		/>
	)
}
