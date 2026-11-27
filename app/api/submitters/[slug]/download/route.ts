import { getSubmitter } from '@/lib/dal'
import { fileResponse, getSignedDocumentUrl } from '@/lib/docuseal'

export async function GET(_request: Request, { params }: RouteContext<'/api/submitters/[slug]/download'>) {
	const { submission } = await getSubmitter((await params).slug)

	return fileResponse(() => getSignedDocumentUrl(submission))
}
