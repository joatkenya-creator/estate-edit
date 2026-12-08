import Script from "next/script";

/**
 * Google Analytics 4, plus the Google Ads tag when NEXT_PUBLIC_GOOGLE_ADS_ID is
 * set, through ONE gtag.js. The few-line `gtag()` queue is defined right after
 * hydration so no event is lost (track() calls just queue in dataLayer); the
 * ~160 KB library itself loads `lazyOnload`, after the page has finished
 * loading, and then replays the queue. Production only, so local traffic
 * doesn't pollute the property.
 */
const GA_MEASUREMENT_ID = "G-T3WMR3MTQB";
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;

export function GoogleAnalytics() {
  if (process.env.NODE_ENV !== "production") return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="lazyOnload"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');${ADS_ID ? `
gtag('config', '${ADS_ID}');` : ""}`}
      </Script>
    </>
  );
}
