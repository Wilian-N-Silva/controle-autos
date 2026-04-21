import { Page, View, Text, StyleSheet } from '@react-pdf/renderer'
import type { TemplateProps } from '../types'
import { formatBrl, capitalize } from '../format-helpers'
import { QrSvg } from '../qr-svg'

const s = StyleSheet.create({
  page: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 28,
    backgroundColor: '#ffffff',
  },
  dealer: {
    fontSize: 10,
    color: '#888888',
    textTransform: 'uppercase',
    letterSpacing: 4,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#555555',
  },
  qrBorder: {
    border: '3pt solid black',
    padding: 12,
    borderRadius: 12,
  },
  price: {
    fontSize: 32,
    fontFamily: 'Helvetica-Bold',
  },
  hint: {
    fontSize: 9,
    color: '#aaaaaa',
  },
})

export default function Classico({ vehicle, qrUrl }: TemplateProps) {
  return (
    <Page size="A4" style={s.page}>
      <Text style={s.dealer}>{vehicle.tenant.businessName}</Text>

      <Text style={s.title}>
        {capitalize(vehicle.brand)} {capitalize(vehicle.model)}
      </Text>

      <Text style={s.subtitle}>
        {capitalize(vehicle.version)} · {vehicle.yearManufacture}/{vehicle.yearModel}
      </Text>

      <View style={s.qrBorder}>
        <QrSvg value={qrUrl} size={240} />
      </View>

      <Text style={s.price}>{formatBrl(vehicle.price)}</Text>

      <Text style={s.hint}>Aponte a câmera do celular para o QR Code</Text>
    </Page>
  )
}
