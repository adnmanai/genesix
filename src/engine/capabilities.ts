import { XRCapabilities } from '../types';

let cachedCapabilities: XRCapabilities | null = null;

export async function detectXRCapabilities(): Promise<XRCapabilities> {
  if (cachedCapabilities) return cachedCapabilities;

  const ua = navigator.userAgent || '';
  const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || isIPadOS;
  const isAndroid = /Android/i.test(ua);
  const isQuest = /OculusBrowser|Quest|Meta Quest/i.test(ua);
  const isMobile = isIOS || isAndroid || /Mobi/i.test(ua);
  const secureContext = window.isSecureContext;

  let webXRSupported = false;
  let arSupported = false;
  let vrSupported = false;

  const xr = (navigator as Navigator & {
    xr?: { isSessionSupported: (mode: string) => Promise<boolean> };
  }).xr;

  if (xr && typeof xr.isSessionSupported === 'function') {
    webXRSupported = true;
    try {
      const [ar, vr] = await Promise.all([
        xr.isSessionSupported('immersive-ar').catch(() => false),
        xr.isSessionSupported('immersive-vr').catch(() => false)
      ]);
      arSupported = Boolean(ar);
      vrSupported = Boolean(vr);
    } catch {
      arSupported = false;
      vrSupported = false;
    }
  }

  // Detect iOS Quick Look support via anchor relList
  let iosQuickLookSupported = false;
  try {
    const a = document.createElement('a');
    iosQuickLookSupported = Boolean(a.relList && a.relList.supports && a.relList.supports('ar'));
  } catch {
    iosQuickLookSupported = isIOS;
  }

  cachedCapabilities = {
    webXRSupported,
    arSupported,
    vrSupported,
    handTrackingLikely: isQuest || vrSupported,
    isIOS,
    isAndroid,
    isQuest,
    isMobile,
    iosQuickLookSupported: iosQuickLookSupported || isIOS,
    secureContext
  };

  return cachedCapabilities;
}

export function getCapabilitySummaryLabel(caps: XRCapabilities): string {
  if (caps.arSupported && caps.vrSupported) return 'AR + VR Ready';
  if (caps.vrSupported) return 'WebXR VR Ready';
  if (caps.arSupported) return 'WebXR AR Ready';
  if (caps.iosQuickLookSupported) return 'iOS AR Ready';
  if (caps.isAndroid) return 'Android AR Ready';
  return 'WebGL Studio';
}
