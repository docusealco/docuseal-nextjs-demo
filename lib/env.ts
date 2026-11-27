import 'server-only'
import * as z from 'zod'

const optional = z.string().default('')

const EnvSchema = z.object({
	DATABASE_URL: z.string().min(1),
	SESSION_SECRET: z.string().min(1),
	DOCUSEAL_API_KEY: optional,
	DOCUSEAL_USER_EMAIL: optional,
	DOCUSEAL_HOST: z.string().min(1).catch('docuseal.com'),
	DOCUSEAL_WEBHOOK_SECRET: optional,
	DOCUSEAL_WEBHOOK_HMAC_SECRET: optional,
})

const result = EnvSchema.safeParse(process.env)

if (!result.success) throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)

export const env = result.data
