import { Page, View, Text, StyleSheet } from '@react-pdf/renderer'
import type { TemplateProps } from '../types'
import { formatBrl, capitalize } from '../format-helpers'
import { QrSvg } from '../qr-svg'

const s = StyleSheet.create({
  page: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: '#ffffff',
  },
  label: {
    width: 250,
    height: 170,
    border: '1pt solid #cccccc',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  dealer: {
    fontSize: 7,
    color: '#999999',
  },
  title: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  subtitle: {
    fontSize: 8,
    color: '#666666',
  },
  price: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    marginTop: 'auto',
  },
})

function Label({ vehicle, qrUrl }: TemplateProps) {
  return (
    <View style={s.label}>
      <QrSvg value={qrUrl} size={100} />
      <View style={s.info}>
        <Text style={s.dealer}>{vehicle.tenant.businessName}</Text>
        <Text style={s.title}>
          {capitalize(vehicle.brand)} {capitalize(vehicle.model)}
        </Text>
        <Text style={s.subtitle}>
          {capitalize(vehicle.version)} · {vehicle.yearManufacture}/{vehicle.yearModel}
        </Text>
        <Text style={s.price}>{formatBrl(vehicle.price)}</Text>
      </View>
    </View>
  )
}

export default function Etiqueta({ vehicle, qrUrl }: TemplateProps) {
  return (
    <Page size="A4" style={s.page}>
      <Label vehicle={vehicle} qrUrl={qrUrl} />
      <Label vehicle={vehicle} qrUrl={qrUrl} />
      <Label vehicle={vehicle} qrUrl={qrUrl} />
      <Label vehicle={vehicle} qrUrl={qrUrl} />
    </Page>
  )
}
