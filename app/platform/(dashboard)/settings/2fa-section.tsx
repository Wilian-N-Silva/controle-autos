'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { useTenant } from '@/lib/contexts/tenant-context'
import Button from '@/app/components/button'
import Image from 'next/image'

export default function TwoFactorSection() {
  const { user } = useTenant()
  const [password, setPassword] = useState('')
  const [totpCode, setTotpCode] = useState('')
  const [step, setStep] = useState<'idle' | 'password' | 'qr'>('idle')
  const [qrCode, setQrCode] = useState<{ uri: string; secret: string } | null>(null)
  const [qrImage, setQrImage] = useState<string | null>(null)
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleEnable2FA = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await authClient.twoFactor.enable({
        password,
      })
      if (res.error) {
        setError(res.error.message || 'Falha ao habilitar 2FA')
        return
      }

      const QRCode = (await import('qrcode')).default
      const qrDataUrl = await QRCode.toDataURL(res.data.totpURI)
      
      let rawSecret = res.data.totpURI
      try {
        const parsedUrl = new URL(res.data.totpURI)
        const secretParam = parsedUrl.searchParams.get('secret')
        if (secretParam) rawSecret = secretParam
      } catch (e) {}

      setQrCode({ uri: res.data.totpURI, secret: rawSecret })
      setQrImage(qrDataUrl)
      setBackupCodes(res.data.backupCodes)
      setStep('qr')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyAndEnable = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await authClient.twoFactor.verifyTotp({ code: totpCode })
      if (res.error) {
        setError(res.error.message || 'Código incorreto')
        return
      }
      alert('Autenticação de 2 Fatores ativada com sucesso!')
      window.location.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocorreu um erro inesperado')
    } finally {
      setLoading(false)
    }
  }

  const handleDisable2FA = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await authClient.twoFactor.disable({ password })
      if (res.error) {
        setError(res.error.message || 'Falha ao desabilitar 2FA')
        return
      }
      setStep('idle')
      window.location.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado')
    } finally {
      setLoading(false)
    }
  }

  if (user.twoFactorEnabled && step === 'idle') {
    return (
      <div className="flex flex-col gap-6 p-6 rounded-2xl bg-white/5 border border-white/10">
        <div>
          <h2 className="text-xl font-bold">Autenticação de Dois Fatores (2FA)</h2>
          <p className="text-white/60">Sua conta está protegida com dupla verificação.</p>
        </div>
        <div className="flex flex-col gap-3">
          <input
            type="password"
            placeholder="Digite sua senha para desativar"
            className="w-full max-w-sm px-4 py-2 bg-nocturne-800 border border-white/10 rounded-lg outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <Button
            variant="ghost"
            onClick={handleDisable2FA}
            disabled={!password || loading}
            className="w-fit text-red-400 hover:text-white hover:bg-red-500/20"
          >
            {loading ? 'Desativando...' : 'Desativar 2FA'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6 rounded-2xl bg-white/5 border border-white/10">
      <div>
        <h2 className="text-xl font-bold">Autenticação de Dois Fatores (2FA)</h2>
        <p className="text-white/60">Adicione uma camada extra de segurança usando um aplicativo de autenticação.</p>
      </div>

      {step === 'idle' && (
        <div className="flex flex-col gap-3">
          <Button onClick={() => setStep('password')} variant="secondary" className="w-fit">
            Configurar Autenticador
          </Button>
        </div>
      )}

      {step === 'password' && (
        <div className="flex flex-col gap-3 max-w-sm">
          <p className="text-sm">Confirme sua senha para continuar.</p>
          <div className="relative w-full">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Sua senha atual"
              className="w-full px-4 py-2 bg-nocturne-800 border border-white/10 rounded-lg outline-none pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
            >
              {showPassword ? 'Ocultar' : 'Ver'}
            </button>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-2">
            <Button onClick={() => setStep('idle')} variant="ghost">Cancelar</Button>
            <Button onClick={handleEnable2FA} disabled={!password || loading}>
              {loading ? 'Carregando...' : 'Avançar'}
            </Button>
          </div>
        </div>
      )}

      {step === 'qr' && (
        <div className="flex flex-col gap-6 max-w-md">
          <p className="text-sm">Escaneie o código QR no seu aplicativo de autenticação (como Google Authenticator ou Authy) ou adicione a chave manualmente.</p>
          <div className="bg-white p-4 rounded-xl w-fit flex flex-col gap-4">
            {qrImage && (
              <img src={qrImage} alt="QR Code 2FA" className="w-48 h-48" />
            )}
            <div className="flex items-center gap-2 max-w-[192px]">
              <input 
                readOnly 
                value={qrCode?.secret || ''} 
                className="w-full text-xs text-nocturne-900 bg-gray-100 p-1 rounded font-mono outline-none text-center"
              />
              <Button 
                type="button" 
                variant="secondary" 
                className="shrink-0 px-2 py-1 text-xs"
                onClick={() => {
                  navigator.clipboard.writeText(qrCode?.secret || '')
                  alert('Chave copiada!')
                }}
              >
                Copiar
              </Button>
            </div>
          </div>
          
          <div>
            <h3 className="font-bold mb-2">Códigos de Backup</h3>
            <p className="text-sm text-white/60 mb-2">Guarde esses códigos em um local seguro. Eles podem ser usados se você perder o acesso ao seu dispositivo.</p>
            <div className="grid grid-cols-2 gap-2 bg-nocturne-900 p-4 rounded-lg font-mono text-sm">
              {backupCodes.map((code) => (
                <span key={code}>{code}</span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-2">Finalizar Configuração</h3>
            <p className="text-sm text-white/60 mb-3">
              Digite o código de 6 dígitos gerado pelo aplicativo para ativar a autenticação de dois fatores.
            </p>
            <div className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="000000"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                className="w-full max-w-[192px] text-center font-mono text-lg tracking-widest px-4 py-2 bg-nocturne-800 border border-white/10 rounded-lg outline-none"
              />
              <Button 
                onClick={handleVerifyAndEnable} 
                disabled={totpCode.length !== 6 || loading}
                className="w-fit"
              >
                {loading ? 'Verificando...' : 'Ativar 2FA'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
