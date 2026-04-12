import { serializeJsonForHtmlScript } from '@/lib/security/safe-json'
import type { TenantConfig } from '@/types/tenant-config'

type Props = {
  config: TenantConfig
}

export default function TrackingScripts({ config }: Props) {
  if (!config.gtmId && !config.gaId && !config.metaPixelId) return null

  const gtmId = config.gtmId
    ? serializeJsonForHtmlScript(config.gtmId)
    : null
  const gaId = config.gaId
    ? serializeJsonForHtmlScript(config.gaId)
    : null
  const metaPixelId = config.metaPixelId
    ? serializeJsonForHtmlScript(config.metaPixelId)
    : null

  return (
    <>
      {/* Google Tag Manager */}
      {config.gtmId && (
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer',${gtmId});`,
          }}
        />
      )}

      {/* Google Analytics (gtag.js) */}
      {config.gaId && (
        <>
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.gaId)}`}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
              gtag('js',new Date());gtag('config',${gaId});`,
            }}
          />
        </>
      )}

      {/* Meta Pixel */}
      {config.metaPixelId && (
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
            (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init',${metaPixelId});fbq('track','PageView');`,
          }}
        />
      )}
    </>
  )
}
