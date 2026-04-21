import { Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer'
import type { TemplateProps } from '../types'
import { formatBrl, formatKm, capitalize } from '../format-helpers'
import { QrSvg } from '../qr-svg'

const s = StyleSheet.create({
  page: {
    flexDirection: 'column',
    padding: 32,
    gap: 20,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1pt solid #e5e5e5',
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
  },
  subtitle: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  dealer: {
    fontSize: 9,
    color: '#999999',
  },
  body: {
    flexDirection: 'row',
    gap: 20,
    flex: 1,
  },
  photoBox: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    maxWidth: '100%',
    maxHeight: 340,
    objectFit: 'contain',
  },
  noPhoto: {
    fontSize: 14,
    color: '#cccccc',
  },
  sidebar: {
    width: 180,
    alignItems: 'center',
    gap: 20,
  },
  qrBorder: {
    border: '1.5pt solid #e0e0e0',
    padding: 8,
    borderRadius: 8,
  },
  price: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
  },
  promoPrice: {
    fontSize: 14,
    color: '#16a34a',
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
  },
  specsRow: {
    flexDirection: 'row',
    borderTop: '1pt solid #e5e5e5',
    paddingTop: 12,
    gap: 16,
  },
  spec: {
    flex: 1,
    alignItems: 'center',
  },
  specLabel: {
    fontSize: 8,
    color: '#999999',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  specValue: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  hint: {
    fontSize: 8,
    color: '#aaaaaa',
    textAlign: 'center',
  },
})

export default function Vitrine({ vehicle, qrUrl }: TemplateProps) {
  const photos = (vehicle.photos as string[]) ?? []
  const mainPhoto = photos[0]

  return (
    <Page size="A4" style={s.page}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.title}>
            {capitalize(vehicle.brand)} {capitalize(vehicle.model)}
          </Text>
          <Text style={s.subtitle}>
            {capitalize(vehicle.version)} · {vehicle.yearManufacture}/{vehicle.yearModel}
          </Text>
        </View>
        <Text style={s.dealer}>{vehicle.tenant.businessName}</Text>
      </View>

      {/* Photo + QR */}
      <View style={s.body}>
        <View style={s.photoBox}>
          {mainPhoto ? (
            <Image src={mainPhoto} style={s.photo} />
          ) : (
            <Text style={s.noPhoto}>Sem foto</Text>
          )}
        </View>

        <View style={s.sidebar}>
          <View style={s.qrBorder}>
            <QrSvg value={qrUrl} size={150} />
          </View>
          <Text style={s.price}>{formatBrl(vehicle.price)}</Text>
          {vehicle.promotionalPrice && (
            <Text style={s.promoPrice}>{formatBrl(vehicle.promotionalPrice)}</Text>
          )}
        </View>
      </View>

      {/* Specs */}
      <View style={s.specsRow}>
        <View style={s.spec}>
          <Text style={s.specLabel}>Km</Text>
          <Text style={s.specValue}>{formatKm(vehicle.usageValue)}</Text>
        </View>
        <View style={s.spec}>
          <Text style={s.specLabel}>Cor</Text>
          <Text style={s.specValue}>{capitalize(vehicle.color)}</Text>
        </View>
        <View style={s.spec}>
          <Text style={s.specLabel}>Câmbio</Text>
          <Text style={s.specValue}>{capitalize(vehicle.transmissionType)}</Text>
        </View>
        <View style={s.spec}>
          <Text style={s.specLabel}>Combustível</Text>
          <Text style={s.specValue}>{capitalize(vehicle.fuelType)}</Text>
        </View>
      </View>

      <Text style={s.hint}>
        Aponte a câmera do celular para ver todos os detalhes e fotos
      </Text>
    </Page>
  )
}
