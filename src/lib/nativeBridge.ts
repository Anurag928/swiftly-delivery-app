import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Geolocation } from '@capacitor/geolocation';
import { Network } from '@capacitor/network';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export interface PartnerGeoPosition {
  lat: number;
  lng: number;
  accuracy?: number;
}

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

export async function hideNativeSplash(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await SplashScreen.hide({ fadeOutDuration: 240 });
  } catch {
    // Ignore if splash screen already hidden
  }
}

export async function syncNativeSystemBars(darkMode: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    const win = window as unknown as {
      SwiftlySystemBars?: { setTheme?: (isDark: boolean) => void };
    };
    win.SwiftlySystemBars?.setTheme?.(darkMode);
  } catch {
    // Fallback to Capacitor StatusBar plugin below
  }

  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({
      color: darkMode ? '#0D0E12' : '#FFFFFF',
    });
    await StatusBar.setStyle({
      style: darkMode ? Style.Dark : Style.Light,
    });
  } catch {
    // Ignore on unsupported platforms
  }
}

export function subscribeNativeBackButton(onBack: () => void): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let removed = false;
  let listenerHandle: { remove: () => Promise<void> } | null = null;

  CapacitorApp.addListener('backButton', () => {
    onBack();
  })
    .then((handle) => {
      if (removed) {
        void handle.remove();
      } else {
        listenerHandle = handle;
      }
    })
    .catch(() => {
      // Ignore listener registration failures
    });

  return () => {
    removed = true;
    if (listenerHandle) {
      void listenerHandle.remove();
    }
  };
}

export async function exitNativeApp(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await CapacitorApp.exitApp();
  } catch {
    // Ignore
  }
}

export function subscribeNetworkStatus(
  onStatusChange: (connected: boolean, connectionType: string) => void
): () => void {
  let active = true;
  let capHandle: { remove: () => Promise<void> } | null = null;

  const notifyBrowser = () => {
    if (!active) return;
    onStatusChange(navigator.onLine, navigator.onLine ? 'wifi' : 'none');
  };

  window.addEventListener('online', notifyBrowser);
  window.addEventListener('offline', notifyBrowser);

  if (Capacitor.isNativePlatform()) {
    Network.getStatus()
      .then((status) => {
        if (active) {
          onStatusChange(status.connected, status.connectionType);
        }
      })
      .catch(() => notifyBrowser());

    Network.addListener('networkStatusChange', (status) => {
      if (active) {
        onStatusChange(status.connected, status.connectionType);
      }
    })
      .then((handle) => {
        if (!active) {
          void handle.remove();
        } else {
          capHandle = handle;
        }
      })
      .catch(() => {
        // Fallback to browser online/offline listeners
      });
  } else {
    notifyBrowser();
  }

  return () => {
    active = false;
    window.removeEventListener('online', notifyBrowser);
    window.removeEventListener('offline', notifyBrowser);
    if (capHandle) {
      void capHandle.remove();
    }
  };
}

/**
 * Requests location permission ONLY when explicitly invoked by the delivery partner
 * during an active delivery (never on launch).
 */
export async function requestDeliveryGpsLocation(): Promise<PartnerGeoPosition> {
  if (Capacitor.isNativePlatform()) {
    const perms = await Geolocation.checkPermissions();
    let granted = perms.location === 'granted' || perms.coarseLocation === 'granted';

    if (!granted) {
      const requested = await Geolocation.requestPermissions({
        permissions: ['location'],
      });
      granted =
        requested.location === 'granted' || requested.coarseLocation === 'granted';
    }

    if (!granted) {
      throw new Error(
        'Location permission denied. Enable location access in Android Settings to locate your scooter.'
      );
    }

    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
    });

    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
    };
  }

  if (!('geolocation' in navigator)) {
    throw new Error('Location services are not supported in this browser.');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission was denied.'));
        } else {
          reject(new Error('Unable to acquire GPS fix right now.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  });
}
