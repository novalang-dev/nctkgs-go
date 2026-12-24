(function () {
  var CURRENT_VERSION = "1.0.2";
  var VERSION_URL = "https://raw.githubusercontent.com/novalang-dev/nctkgs-go/main/version.json";

  function isNewer(remote, local) {
    var r = String(remote).split(".");
    var l = String(local).split(".");
    var len = Math.max(r.length, l.length);
    for (var i = 0; i < len; i++) {
      var rv = parseInt(r[i], 10) || 0;
      var lv = parseInt(l[i], 10) || 0;
      if (rv > lv) return true;
      if (rv < lv) return false;
    }
    return false;
  }

  function showUpdatePrompt(data) {
    if (typeof window.showNativeModal === "function") {
      window.showNativeModal({
        title: '<i class="fa-solid fa-cloud-arrow-down"></i> Güncelleme Mevcut (v' + data.version + ')',
        html: '<p style="font-size:15px;">' + (data.notes || 'Yeni bir sürüm yayınlandı.') + '</p>',
        showCancel: true,
        confirmText: 'İndir ve Güncelle',
        cancelText: 'Sonra',
        onConfirm: function () {
          if (!data.apkUrl) return;
          if (window.AndroidUpdater && typeof window.AndroidUpdater.downloadAndInstall === "function") {
            window.AndroidUpdater.downloadAndInstall(data.apkUrl);
          } else {
            window.open(data.apkUrl, "_blank");
          }
        }
      });
    } else {
      var ok = window.confirm(
        "Güncelleme Mevcut (v" + data.version + ")\n" +
        (data.notes || "Yeni bir sürüm yayınlandı.") +
        "\n\nİndirip güncellemek ister misiniz?"
      );
      if (ok && data.apkUrl) {
        if (window.AndroidUpdater && typeof window.AndroidUpdater.downloadAndInstall === "function") {
          window.AndroidUpdater.downloadAndInstall(data.apkUrl);
        } else {
          window.open(data.apkUrl, "_blank");
        }
      }
    }
  }

  function checkOTAUpdate() {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("GET", VERSION_URL + "?t=" + Date.now(), true);
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status < 200 || xhr.status >= 300) return;
        try {
          var data = JSON.parse(xhr.responseText);
          if (data && data.version && isNewer(data.version, CURRENT_VERSION)) {
            showUpdatePrompt(data);
          }
        } catch (parseErr) {
          if (window.console && console.warn) {
            console.warn("OTA JSON hatası:", parseErr);
          }
        }
      };
      xhr.send();
    } catch (e) {
      if (window.console && console.warn) {
        console.warn("OTA kontrol hatası:", e);
      }
    }
  }

  window.addEventListener("load", function () {
    setTimeout(checkOTAUpdate, 2000);
  });
})();