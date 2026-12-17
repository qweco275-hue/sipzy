
import { useEffect, useState } from "react";
import {
  Download,
  WifiOff,
  X,
  Smartphone,
  Share
} from "lucide-react";

function isStandaloneApp() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function isAppleMobile() {
  const ua = window.navigator.userAgent || "";
  const platform = window.navigator.platform || "";

  return (
    /iPhone|iPad|iPod/i.test(ua) ||
    (
      platform === "MacIntel" &&
      window.navigator.maxTouchPoints > 1
    )
  );
}

export function PWAControls() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    isStandaloneApp()
  );
  const [isOffline, setIsOffline] = useState(
    !navigator.onLine
  );
  const [isDismissed, setIsDismissed] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const appleMobile = isAppleMobile();

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstall
    );

    window.addEventListener(
      "appinstalled",
      handleInstalled
    );

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstall
      );

      window.removeEventListener(
        "appinstalled",
        handleInstalled
      );

      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowInstructions((current) => !current);
      return;
    }

    try {
      await installPrompt.prompt();

      const choice = await installPrompt.userChoice;

      if (choice?.outcome === "accepted") {
        setIsInstalled(true);
      }
    } catch (error) {
      console.error("Install SIPZY gagal:", error);
    } finally {
      setInstallPrompt(null);
    }
  };

  const canShowInstall =
    !isInstalled &&
    !isDismissed &&
    (Boolean(installPrompt) || appleMobile);

  return (
    <>
      {isOffline && (
        <div className="fixed inset-x-0 top-0 z-[100] flex items-center justify-center gap-2 bg-[#3D2117] px-4 py-2.5 text-center text-xs font-semibold text-white">
          <WifiOff size={15} />

          Anda sedang offline. Transaksi membutuhkan internet.
        </div>
      )}

      {canShowInstall && (
        <div className="fixed bottom-5 right-4 z-[90] w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-[#EAD8C9] bg-white p-4 text-[#3D2117] shadow-xl">
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="absolute right-3 top-3 rounded-full p-1"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>

          <div className="flex items-start gap-3 pr-5">
            <img
              src="/images/sipzy-192.png"
              alt="SIPZY"
              className="h-12 w-12 rounded-xl"
            />

            <div>
              <p className="font-bold">
                Pasang SIPZY di perangkatmu
              </p>

              <p className="mt-1 text-xs text-[#8B7468]">
                Akses coffee shop dan loyalty card
                langsung dari layar utama.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstall}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3D2117] px-4 py-2.5 text-sm font-semibold text-white"
          >
            {appleMobile ? <Share size={16} /> : <Download size={16} />}

            {appleMobile ? "Cara Pasang" : "Install SIPZY"}
          </button>

          {showInstructions && (
            <div className="mt-3 rounded-xl bg-[#FFF9F3] p-3 text-xs leading-relaxed text-[#6B5145]">
              {appleMobile ? (
                <>
                  <p className="mb-1 font-bold">
                    Di iPhone atau iPad
                  </p>

                  Buka Safari, tekan tombol Bagikan,
                  pilih Tambahkan ke Layar Utama,
                  kemudian tekan Tambahkan.
                </>
              ) : (
                <>
                  <p className="mb-1 flex items-center gap-1 font-bold">
                    <Smartphone size={14} />
                    Cara memasang
                  </p>

                  Buka menu browser, lalu pilih
                  Install App atau Tambahkan ke Layar Utama.
                </>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
