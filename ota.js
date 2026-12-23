(function () {
    const CURRENT_VERSION = "1.0.0";
    const VERSION_URL = "https://raw.githubusercontent.com/novalang-dev/nctkgs-go/main/version.json";
  
    function isNewer(remote, local) {
      const r = String(remote).split(".").map(Number);
      const l = String(local).split(".").map(Number);
      for (let i = 0; i < Math.max(r.length, l.length); i++) {
        const rv = r[i] || 0, lv = l[i] || 0;
        if (rv > lv) return true;
        if (rv < lv) return false;
      }
      return false;
    }
  
    async function checkOTAUpdate() {
      try {
        const res = await fetch(VERSION_URL + "?t=" + Date.now(), { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
  
        if (data.version && isNewer(data.version, CURRENT_VERSION)) {
          const result = await Swal.fire({
            title: `<i class="fa-solid fa-cloud-arrow-down"></i> Güncelleme Mevcut (v${data.version})`,
            html: `<p style="font-size:15px;">${data.notes || "Yeni bir sürüm yayınlandı."}</p>`,
            icon: "info",
            showCancelButton: true,
            confirmButtonText: '<i class="fa-solid fa-download"></i> İndir ve Güncelle',
            cancelButtonText: "Sonra",
            confirmButtonColor: "#116CCB"
          });
  
          if (result.isConfirmed && data.apkUrl) {
            if (window.AndroidUpdater && typeof window.AndroidUpdater.downloadAndInstall === "function") {
              window.AndroidUpdater.downloadAndInstall(data.apkUrl);
            } else {
              window.open(data.apkUrl, "_blank");
            }
          }
        }
      } catch (e) {
        console.warn("OTA kontrol hatası:", e);
      }
    }
  
    // Uygulama açılışından 2 saniye sonra kontrol et
    window.addEventListener("load", () => setTimeout(checkOTAUpdate, 2000));
  })();