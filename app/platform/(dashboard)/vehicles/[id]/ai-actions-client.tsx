'use client'

import { useState, useTransition } from 'react'
import Button from '@/app/components/button'
import { generateDescription, generatePostText, generateAiPostText } from '../actions-ai'
import { refreshCreditBadge } from '@/lib/credits/client'
import { Sparkles, Loader2, Copy, Check, FileText, Wand2 } from 'lucide-react'

type SavedText = {
  id: string
  platform: string | null
  text: string
  createdAt: Date
}

export default function AiActionsClient({
  vehicleId,
  currentDescription,
  savedTexts = [],
}: {
  vehicleId: string
  currentDescription: string | null
  savedTexts?: SavedText[]
}) {
  const [isPending, startTransition] = useTransition()
  const [aiError, setAiError] = useState<string | null>(null)

  // Post template state
  const [postText, setPostText] = useState<string | null>(null)
  const [postPending, startPostTransition] = useTransition()
  const [copied, setCopied] = useState(false)

  // AI post state
  const [aiPostText, setAiPostText] = useState<string | null>(null)
  const [aiPostPending, startAiPostTransition] = useTransition()
  const [aiPostError, setAiPostError] = useState<string | null>(null)
  const [aiPostCopied, setAiPostCopied] = useState(false)
  const [aiPostPlatform, setAiPostPlatform] = useState<'instagram' | 'olx' | 'whatsapp'>('instagram')

  function handleGenerate() {
    setAiError(null)
    startTransition(async () => {
      const result = await generateDescription(vehicleId)
      if (!result.success) {
        setAiError(result.error)
      } else {
        refreshCreditBadge()
      }
    })
  }

  function handleGeneratePost() {
    startPostTransition(async () => {
      const result = await generatePostText(vehicleId)
      if (result.success) {
        setPostText(result.text)
      }
    })
  }

  function handleCopy() {
    if (!postText) return
    navigator.clipboard.writeText(postText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleGenerateAiPost() {
    setAiPostError(null)
    startAiPostTransition(async () => {
      const result = await generateAiPostText(vehicleId, aiPostPlatform)
      if (result.success) {
        setAiPostText(result.text)
        refreshCreditBadge()
      } else {
        setAiPostError(result.error)
      }
    })
  }

  function handleCopyAiPost() {
    if (!aiPostText) return
    navigator.clipboard.writeText(aiPostText)
    setAiPostCopied(true)
    setTimeout(() => setAiPostCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* AI Description */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm text-white/40">Descrição</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleGenerate}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              {currentDescription
                ? isPending
                  ? 'Regenerando...'
                  : 'Regenerar com IA'
                : isPending
                  ? 'Gerando...'
                  : 'Gerar com IA'}
            </Button>
            <span className="text-xs text-white/30">1 crédito</span>
          </div>
        </div>
        {currentDescription ? (
          <p className="text-sm text-white/70 whitespace-pre-wrap">
            {currentDescription}
          </p>
        ) : (
          <p className="text-sm text-white/30 italic">
            Nenhuma descrição gerada ainda.
          </p>
        )}
        {aiError && <p className="text-sm text-red-400">{aiError}</p>}
      </div>

      {/* Post Template */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm text-white/40">Texto para post (template)</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGeneratePost}
            disabled={postPending}
          >
            {postPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <FileText className="w-4 h-4 mr-2" />
            )}
            {postPending ? 'Gerando...' : 'Gerar texto'}
          </Button>
        </div>
        {postText && (
          <div className="relative bg-white/5 border border-white/10 rounded-lg p-3">
            <pre className="text-sm text-white/70 whitespace-pre-wrap font-sans">
              {postText}
            </pre>
            <button
              type="button"
              onClick={handleCopy}
              className="absolute top-2 right-2 p-1.5 rounded-md bg-white/10 hover:bg-white/20 transition-colors"
              title="Copiar"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-white/60" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* AI Post Generation */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm text-white/40">Texto com IA para redes sociais</h3>
          <div className="flex items-center gap-2">
            <select
              value={aiPostPlatform}
              onChange={(e) => setAiPostPlatform(e.target.value as typeof aiPostPlatform)}
              className="text-xs bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-white/70 focus:outline-none focus:border-blue-500/50"
            >
              <option value="instagram">Instagram</option>
              <option value="olx">OLX</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              onClick={handleGenerateAiPost}
              disabled={aiPostPending}
            >
              {aiPostPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Wand2 className="w-4 h-4 mr-2" />
              )}
              {aiPostPending ? 'Gerando...' : 'Gerar texto IA'}
            </Button>
            <span className="text-xs text-white/30">1 crédito</span>
          </div>
        </div>
        {aiPostText && (
          <div className="relative bg-white/5 border border-white/10 rounded-lg p-3">
            <pre className="text-sm text-white/70 whitespace-pre-wrap font-sans">
              {aiPostText}
            </pre>
            <button
              type="button"
              onClick={handleCopyAiPost}
              className="absolute top-2 right-2 p-1.5 rounded-md bg-white/10 hover:bg-white/20 transition-colors"
              title="Copiar"
            >
              {aiPostCopied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-white/60" />
              )}
            </button>
          </div>
        )}
        {aiPostError && <p className="text-sm text-red-400">{aiPostError}</p>}
      </div>

      {/* Saved AI texts */}
      {savedTexts.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm text-white/40">Textos gerados anteriormente</h3>
          <div className="flex flex-col gap-2">
            {savedTexts.map((item) => (
              <SavedTextCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const PLATFORM_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  olx: 'OLX',
  whatsapp: 'WhatsApp',
}

function SavedTextCard({ item }: { item: SavedText }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(item.text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative bg-white/5 border border-white/10 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white/50">
          {(item.platform && PLATFORM_LABELS[item.platform]) ?? item.platform ?? 'Post'}
        </span>
        <span className="text-[10px] text-white/30">
          {new Date(item.createdAt).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
      <pre className="text-sm text-white/60 whitespace-pre-wrap font-sans line-clamp-4">
        {item.text}
      </pre>
      <button
        type="button"
        onClick={handleCopy}
        className="absolute top-2 right-2 p-1.5 rounded-md bg-white/10 hover:bg-white/20 transition-colors"
        title="Copiar"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-green-400" />
        ) : (
          <Copy className="w-3.5 h-3.5 text-white/60" />
        )}
      </button>
    </div>
  )
}
