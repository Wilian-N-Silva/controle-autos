'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { useTenant } from '@/lib/contexts/tenant-context'
import Button from '@/app/components/button'
import Image from 'next/image'

export default function TwoFactorSection() {
  const { user } = useTenant()
  const [password, setPassword] = useState('')
  const [step, setStep] = useState<'idle' | 'password' | 'qr'>('idle')
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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

      setQrCode(res.data.totpURI)
      setBackupCodes(res.data.backupCodes)
      setStep('qr')
    } catch (e: any) {
      setError(e.message)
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
    } catch (e: any) {
      setError(e.message)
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
          <input
            type="password"
            placeholder="Sua senha atual"
            className="w-full px-4 py-2 bg-nocturne-800 border border-white/10 rounded-lg outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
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
          <div className="bg-white p-4 rounded-xl w-fit">
               {/* Usar img para qrURI cru caso usemos lib, ou melhor, qrcode library */}
               <kbd className="text-nocturne-900 break-all">{qrCode}</kbd>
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

          <Button onClick={() => window.location.reload()}>Concluído</Button>
        </div>
      )}
    </div>
  )
}
