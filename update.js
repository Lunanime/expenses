/* =====================================================================
   Updatecontrole: vergelijkt APP_VERSION met version.json op de server.
   Is er een nieuwere versie, dan verschijnt een melding met "Nu bijwerken".
   Bijwerken = service worker afmelden + app-cache wissen + pagina vers herladen.
   De ingevulde gegevens (IndexedDB / localStorage) blijven altijd behouden.
   ===================================================================== */
'use strict';
(function () {
  Object.assign(I18N.nl, {
    'upd.check': 'Controleren op updates', 'upd.checking': 'Controleren…', 'upd.now': 'Nu bijwerken', 'upd.busy': 'Bijwerken…',
    'upd.latest': 'Je werkt met de laatste versie ({v}).', 'upd.avail': 'Er is een nieuwe versie beschikbaar: {v} (jij hebt {cur}).',
    'upd.bannerTitle': 'Nieuwe versie beschikbaar', 'upd.bannerText': 'Versie {v} staat klaar. Werk de app bij; je ingevulde gegevens en bonnetjes blijven bewaard.',
    'upd.offline': 'Kan niet controleren: geen internetverbinding.', 'upd.done': 'De app is bijgewerkt naar versie {v}.',
    'upd.last': 'Laatst gecontroleerd om {t}.'
  });
  Object.assign(I18N.en, {
    'upd.check': 'Check for updates', 'upd.checking': 'Checking…', 'upd.now': 'Update now', 'upd.busy': 'Updating…',
    'upd.latest': 'You are using the latest version ({v}).', 'upd.avail': 'A new version is available: {v} (you have {cur}).',
    'upd.bannerTitle': 'New version available', 'upd.bannerText': 'Version {v} is ready. Update the app; the details and receipts you entered are kept.',
    'upd.offline': 'Cannot check: no internet connection.', 'upd.done': 'The app has been updated to version {v}.',
    'upd.last': 'Last checked at {t}.'
  });
  Object.assign(I18N.fr, {
    'upd.check': 'Rechercher des mises à jour', 'upd.checking': 'Vérification…', 'upd.now': 'Mettre à jour', 'upd.busy': 'Mise à jour…',
    'upd.latest': 'Vous utilisez la dernière version ({v}).', 'upd.avail': 'Une nouvelle version est disponible : {v} (vous avez {cur}).',
    'upd.bannerTitle': 'Nouvelle version disponible', 'upd.bannerText': 'La version {v} est prête. Mettez l’app à jour ; les données et justificatifs saisis sont conservés.',
    'upd.offline': 'Vérification impossible : pas de connexion internet.', 'upd.done': 'L’app a été mise à jour vers la version {v}.',
    'upd.last': 'Dernière vérification à {t}.'
  });

  const newer = (a, b) => {           // is versie a hoger dan b?
    const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const x = pa[i] || 0, y = pb[i] || 0; if (x !== y) return x > y; }
    return false;
  };
  let remote = null, status = 'idle', lastAt = null, lastCheck = 0, busy = false;

  function render() {
    const st = document.getElementById('updStatus'), btn = document.getElementById('btnUpd'), ban = document.getElementById('updBanner');
    if (!st) return;
    const avail = remote && newer(remote, APP_VERSION);
    let txt = '';
    if (status === 'checking') txt = t('upd.checking');
    else if (status === 'offline') txt = t('upd.offline');
    else if (avail) txt = t('upd.avail', { v: remote, cur: APP_VERSION });
    else if (status === 'ok') txt = t('upd.latest', { v: APP_VERSION }) + (lastAt ? ' ' + t('upd.last', { t: lastAt.toLocaleTimeString(LOCALES[LANG], { hour: '2-digit', minute: '2-digit' }) }) : '');
    st.textContent = txt;
    st.className = 'upd-status' + (avail ? ' avail' : '');
    btn.textContent = busy ? t('upd.busy') : avail ? t('upd.now') : t('upd.check');
    btn.className = avail ? 'primary' : '';
    btn.disabled = busy || status === 'checking';
    ban.classList.toggle('hidden', !avail);
    if (avail) {
      document.getElementById('updBannerTitle').textContent = t('upd.bannerTitle');
      document.getElementById('updBannerText').textContent = t('upd.bannerText', { v: remote });
      const b2 = document.getElementById('btnUpdBanner'); b2.textContent = busy ? t('upd.busy') : t('upd.now'); b2.disabled = busy;
    }
  }

  async function check(manual) {
    if (busy) return;
    if (!manual && Date.now() - lastCheck < 5 * 60 * 1000) return;   // automatisch hooguit om de 5 minuten
    lastCheck = Date.now();
    if (manual) { status = 'checking'; render(); }
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      remote = String(j.version || '').trim() || null; status = 'ok'; lastAt = new Date();
    } catch (e) {
      if (manual) status = 'offline';
    }
    render();
  }

  async function doUpdate() {
    if (busy) return;
    busy = true; render();
    await new Promise(r => setTimeout(r, 400));                        // lopende opslag van ingevulde gegevens laten afronden
    try {
      if ('serviceWorker' in navigator) for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister();
      if (window.caches) for (const k of await caches.keys()) if (k.startsWith('onkostennota-')) await caches.delete(k);
    } catch (e) { console.warn('update', e); }
    // vers herladen, buiten elke cache om; de app registreert daarna zelf opnieuw een service worker
    location.replace(location.pathname + '?update=' + encodeURIComponent(remote || Date.now()) + location.hash);
  }

  function setup() {
    document.getElementById('btnUpd').addEventListener('click', () => {
      if (remote && newer(remote, APP_VERSION)) doUpdate(); else check(true);
    });
    document.getElementById('btnUpdBanner').addEventListener('click', doUpdate);
    langHooks.push(render);
    // net bijgewerkt? Adres opschonen en bevestigen
    const q = new URLSearchParams(location.search);
    if (q.has('update')) {
      history.replaceState(null, '', location.pathname + location.hash);
      setTimeout(() => toast(t('upd.done', { v: APP_VERSION }), 4000), 600);
    }
    render();
    check(true);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(false); });
    window.addEventListener('online', () => check(false));
    setInterval(() => check(false), 30 * 60 * 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
  window.UPD = { check: () => check(true) };
})();
