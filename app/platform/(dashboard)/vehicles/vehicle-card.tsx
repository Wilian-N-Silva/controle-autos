import Link from 'next/link'
import { ExternalLinkIcon, SparklesIcon } from 'lucide-react'
import type { Vehicle } from '@/types'
import { buildStorefrontUrl } from '@/lib/tenant/url-builder'
import { Badge } from '@/app/components/ui/badge'
import { Card } from '@/app/components/ui/card'

const STATUS_BADGE: Record<
  string,
  { label: string; variant: React.ComponentProps<typeof Badge>['variant'] }
> = {
  available: { label: 'Disponivel', variant: 'success' },
  reserved: { label: 'Reservado', variant: 'warning' },
  sold: { label: 'Vendido', variant: 'destructive' },
  hidden: { label: 'Rascunho', variant: 'muted' },
}

function formatBrl(value: string): string {
  const num = parseFloat(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

type VehicleCardProps = {
  vehicle: Vehicle
  tenantSlug: string
  customDomain: string | null
}

export default function VehicleCard({
  vehicle,
  tenantSlug,
  customDomain,
}: VehicleCardProps) {
  const photos = (vehicle.photos as string[]) ?? []
  const coverPhoto = photos[0]
  const badge = STATUS_BADGE[vehicle.status] ?? STATUS_BADGE.hidden
  const publicUrl = buildStorefrontUrl({
    customDomain,
    slug: tenantSlug,
    pathname: `/veiculo/${vehicle.slug}`,
  })

  return (
    <Card className="relative overflow-hidden transition-colors hover:border-[var(--border-strong)]">
      <Link href={`/vehicles/${vehicle.id}`}>
        <div className="relative aspect-video bg-muted">
          {coverPhoto ? (
            <img
              src={coverPhoto}
              alt={vehicle.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
              Sem foto
            </div>
          )}
          <Badge variant={badge.variant} className="absolute right-2 top-2">
            {badge.label}
          </Badge>
          {vehicle.featured && (
            <Badge variant="info" className="absolute left-2 top-2 gap-1">
              <SparklesIcon className="h-3 w-3" />
              Destaque
            </Badge>
          )}
        </div>
        <div className="flex flex-col gap-1 p-4">
          <h3 className="truncate text-sm font-medium">{vehicle.title}</h3>
          <div>
            {vehicle.promotionalPrice && (
              <p className="text-xs text-muted-foreground line-through">
                {formatBrl(vehicle.price)}
              </p>
            )}
            <p className="text-lg font-semibold text-foreground">
              {formatBrl(vehicle.promotionalPrice ?? vehicle.price)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{vehicle.licensePlate?.toUpperCase()}</span>
            <span>{vehicle.usageValue?.toLocaleString('pt-BR')} km</span>
            <span>
              {vehicle.yearManufacture}/{vehicle.yearModel}
            </span>
          </div>
        </div>
      </Link>
      <a
        href={publicUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-4 right-4 rounded-md bg-background/80 p-1.5 text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        title="Ver pagina publica"
      >
        <ExternalLinkIcon className="h-3.5 w-3.5" />
      </a>
    </Card>
  )
}
