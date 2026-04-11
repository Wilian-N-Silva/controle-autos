import Link from 'next/link'
import ResetPasswordForm from './reset-password-form'

type SearchParams = { [key: string]: string | string[] | undefined }

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const tokenParam = params.token
  const errorParam = params.error
  const token = Array.isArray(tokenParam) ? tokenParam[0] : tokenParam
  const error = Array.isArray(errorParam) ? errorParam[0] : errorParam

  if (!token || error) {
    return (
      <div className="h-full flex flex-col justify-center items-center px-4">
        <div className="w-full max-w-sm flex flex-col gap-6 text-center">
          <div>
            <h1 className="text-2xl font-semibold text-white">
              Link inválido
            </h1>
            <p className="text-white/50 text-sm mt-1">
              Este link de redefinição expirou ou não é mais válido.
            </p>
          </div>
          <Link
            href="/forgot-password"
            className="text-blue-400 hover:underline text-sm"
          >
            Solicitar novo link
          </Link>
        </div>
      </div>
    )
  }

  return <ResetPasswordForm token={token} />
}
