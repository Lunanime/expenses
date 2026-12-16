/* =====================================================================
   Installatiehandleiding op het startscherm (inklapbaar, NL/EN/FR).
   Markeert het platform van dit toestel en verbergt zich in de geïnstalleerde app.
   ===================================================================== */
'use strict';
(function () {
  const URL_APP = '<b>onkostenlunanime.netlify.app</b>';

  Object.assign(I18N.nl, {
    'local.title': 'Belangrijk: je gegevens blijven op dit toestel',
    'local.text': 'De app werkt enkel optimaal als ze <b>lokaal op je toestel</b> is opgeslagen<span class="ig-ref"> (installeer ze, zie onderaan)</span>. Alles wat je invult, wordt alleen op dit toestel en in deze browser bewaard. Gegevens kunnen <b>niet worden overgezet naar een ander toestel</b>. Start een onkostennota dus meteen op het <b>toestel waarop je ze wil afwerken</b>: wissel je van toestel, dan ben je de eerder ingevulde gegevens en bonnetjes kwijt.',
    'ig.title': 'Hoe installeer ik de app?',
    'ig.intro': `Installeer de app één keer, dan start je ze voortaan met één icoon, net als een gewone app. Open eerst ${URL_APP} in de browser en volg dan de stappen voor jouw toestel. Het toestel waarop je nu kijkt, is gemarkeerd.`,
    'ig.mine': 'Dit toestel',
    'ig.win': 'Windows', 'ig.mac': 'Mac', 'ig.android': 'Android', 'ig.ios': 'iPhone en iPad',
    'ig.winChrome': '<li>Klik rechts in de adresbalk op het icoon <b>App installeren</b> (scherm met pijltje).</li><li>Zie je dat niet? Klik op <kbd>⋮</kbd> → <b>Casten, opslaan en delen</b> → <b>Pagina installeren als app…</b></li><li>Klik op <b>Installeren</b>. De app staat nu in het Startmenu; klik er met de rechtermuisknop op om ze aan de taakbalk vast te maken.</li>',
    'ig.winEdge': '<li>Klik op <kbd>…</kbd> (Instellingen en meer) → <b>Apps</b> → <b>Deze site als app installeren</b>.</li><li>Klik op <b>Installeren</b>.</li><li>Kies eventueel <b>Vastmaken aan taakbalk</b> of <b>Vastmaken aan Start</b>.</li>',
    'ig.macSafari': '<li>Kies in de menubalk <b>Archief</b> → <b>Voeg toe aan Dock…</b> (vanaf macOS Sonoma 14).</li><li>Klik op <b>Voeg toe</b>. De app verschijnt in het Dock en in de map Apps.</li><li>Oudere macOS? Gebruik dan Chrome of Edge.</li>',
    'ig.macChrome': '<li>Klik rechts in de adresbalk op het icoon <b>App installeren</b>, of op <kbd>⋮</kbd> → <b>Casten, opslaan en delen</b> → <b>Pagina installeren als app…</b></li><li>Klik op <b>Installeren</b>. De app staat in Launchpad en in de map Apps; zet ze in het Dock via <b>Opties → Bewaar in Dock</b>.</li>',
    'ig.macEdge': '<li>Klik op <kbd>…</kbd> → <b>Apps</b> → <b>Deze site als app installeren</b>.</li><li>Klik op <b>Installeren</b>.</li>',
    'ig.androidChrome': '<li>Tik rechtsboven op <kbd>⋮</kbd>.</li><li>Tik op <b>App installeren</b> (of <b>Toevoegen aan startscherm</b> → <b>Installeren</b>).</li><li>Bevestig. Het icoon staat nu op je startscherm en in de app-lade.</li>',
    'ig.androidSamsung': '<li>Tik onderaan op <kbd>☰</kbd>.</li><li>Tik op <b>Pagina toevoegen aan</b> → <b>Startscherm</b> → <b>Toevoegen</b>.</li>',
    'ig.iosSafari': '<li>Tik op de knop <b>Deel</b> (vierkantje met pijl omhoog).</li><li>Scrol en tik op <b>Zet op beginscherm</b>.</li><li>Laat <b>Open als webapp</b> aan staan en tik op <b>Voeg toe</b>.</li>',
    'ig.iosOther': '<li>Tik op de knop <b>Deel</b> (in Chrome rechts in de adresbalk; in Edge via het menu).</li><li>Tik op <b>Zet op beginscherm</b> → <b>Voeg toe</b>. Dit kan vanaf iOS 16.4.</li>',
    'ig.note': 'Let op: je gegevens worden per browser en per toestel bewaard. Op iPhone, iPad en bij Safari op de Mac heeft de geïnstalleerde app een <b>eigen opslag</b>: wat je eerder in de browser invulde, zie je daar niet. Werk dus best altijd vanuit de geïnstalleerde app. Firefox kan de app niet installeren; gebruik daarvoor een van de browsers hierboven.'
  });

  Object.assign(I18N.en, {
    'local.title': 'Important: your data stays on this device',
    'local.text': 'The app only works optimally when it is <b>stored locally on your device</b><span class="ig-ref"> (install it, see below)</span>. Everything you enter is kept only on this device and in this browser. Data <b>cannot be transferred to another device</b>. So start an expense report on the <b>device where you want to finish it</b>: if you switch devices, the information and receipts you entered earlier will be lost.',
    'ig.title': 'How do I install the app?',
    'ig.intro': `Install the app once and from then on you start it with one icon, just like a regular app. First open ${URL_APP} in your browser, then follow the steps for your device. The device you are using now is highlighted.`,
    'ig.mine': 'This device',
    'ig.win': 'Windows', 'ig.mac': 'Mac', 'ig.android': 'Android', 'ig.ios': 'iPhone and iPad',
    'ig.winChrome': '<li>Click the <b>Install app</b> icon (screen with an arrow) on the right of the address bar.</li><li>Don’t see it? Click <kbd>⋮</kbd> → <b>Cast, save and share</b> → <b>Install page as app…</b></li><li>Click <b>Install</b>. The app is now in the Start menu; right-click it to pin it to the taskbar.</li>',
    'ig.winEdge': '<li>Click <kbd>…</kbd> (Settings and more) → <b>Apps</b> → <b>Install this site as an app</b>.</li><li>Click <b>Install</b>.</li><li>Optionally choose <b>Pin to taskbar</b> or <b>Pin to Start</b>.</li>',
    'ig.macSafari': '<li>In the menu bar choose <b>File</b> → <b>Add to Dock…</b> (macOS Sonoma 14 or later).</li><li>Click <b>Add</b>. The app appears in the Dock and in the Applications folder.</li><li>Older macOS? Use Chrome or Edge instead.</li>',
    'ig.macChrome': '<li>Click the <b>Install app</b> icon on the right of the address bar, or <kbd>⋮</kbd> → <b>Cast, save and share</b> → <b>Install page as app…</b></li><li>Click <b>Install</b>. The app is in Launchpad and the Applications folder; keep it in the Dock via <b>Options → Keep in Dock</b>.</li>',
    'ig.macEdge': '<li>Click <kbd>…</kbd> → <b>Apps</b> → <b>Install this site as an app</b>.</li><li>Click <b>Install</b>.</li>',
    'ig.androidChrome': '<li>Tap <kbd>⋮</kbd> at the top right.</li><li>Tap <b>Install app</b> (or <b>Add to Home screen</b> → <b>Install</b>).</li><li>Confirm. The icon is now on your home screen and in the app drawer.</li>',
    'ig.androidSamsung': '<li>Tap <kbd>☰</kbd> at the bottom.</li><li>Tap <b>Add page to</b> → <b>Home screen</b> → <b>Add</b>.</li>',
    'ig.iosSafari': '<li>Tap the <b>Share</b> button (square with an upward arrow).</li><li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Leave <b>Open as Web App</b> switched on and tap <b>Add</b>.</li>',
    'ig.iosOther': '<li>Tap the <b>Share</b> button (in Chrome on the right of the address bar; in Edge via the menu).</li><li>Tap <b>Add to Home Screen</b> → <b>Add</b>. This works from iOS 16.4.</li>',
    'ig.note': 'Note: your data is stored per browser and per device. On iPhone, iPad and with Safari on the Mac, the installed app has its <b>own storage</b>: what you entered earlier in the browser will not show there. So it is best to always work from the installed app. Firefox cannot install the app; use one of the browsers above.'
  });

  Object.assign(I18N.fr, {
    'local.title': 'Important : vos données restent sur cet appareil',
    'local.text': 'L’app ne fonctionne de manière optimale que si elle est <b>enregistrée localement sur votre appareil</b><span class="ig-ref"> (installez-la, voir ci-dessous)</span>. Tout ce que vous saisissez est conservé uniquement sur cet appareil et dans ce navigateur. Les données <b>ne peuvent pas être transférées vers un autre appareil</b>. Commencez donc une note de frais sur l’<b>appareil sur lequel vous voulez la terminer</b> : si vous changez d’appareil, les informations et justificatifs saisis auparavant seront perdus.',
    'ig.title': 'Comment installer l’app ?',
    'ig.intro': `Installez l’app une seule fois : vous la lancerez ensuite d’une seule icône, comme une app classique. Ouvrez d’abord ${URL_APP} dans le navigateur, puis suivez les étapes pour votre appareil. L’appareil que vous utilisez maintenant est mis en évidence.`,
    'ig.mine': 'Cet appareil',
    'ig.win': 'Windows', 'ig.mac': 'Mac', 'ig.android': 'Android', 'ig.ios': 'iPhone et iPad',
    'ig.winChrome': '<li>Cliquez à droite de la barre d’adresse sur l’icône <b>Installer l’application</b> (écran avec une flèche).</li><li>Vous ne la voyez pas ? Cliquez sur <kbd>⋮</kbd> → <b>Caster, enregistrer et partager</b> → <b>Installer la page en tant qu’application…</b></li><li>Cliquez sur <b>Installer</b>. L’app se trouve dans le menu Démarrer ; clic droit pour l’épingler à la barre des tâches.</li>',
    'ig.winEdge': '<li>Cliquez sur <kbd>…</kbd> (Paramètres et plus) → <b>Applications</b> → <b>Installer ce site en tant qu’application</b>.</li><li>Cliquez sur <b>Installer</b>.</li><li>Choisissez éventuellement <b>Épingler à la barre des tâches</b> ou <b>Épingler à l’écran de démarrage</b>.</li>',
    'ig.macSafari': '<li>Dans la barre des menus, choisissez <b>Fichier</b> → <b>Ajouter au Dock…</b> (à partir de macOS Sonoma 14).</li><li>Cliquez sur <b>Ajouter</b>. L’app apparaît dans le Dock et dans le dossier Applications.</li><li>macOS plus ancien ? Utilisez Chrome ou Edge.</li>',
    'ig.macChrome': '<li>Cliquez sur l’icône <b>Installer l’application</b> à droite de la barre d’adresse, ou sur <kbd>⋮</kbd> → <b>Caster, enregistrer et partager</b> → <b>Installer la page en tant qu’application…</b></li><li>Cliquez sur <b>Installer</b>. L’app se trouve dans Launchpad et dans le dossier Applications ; gardez-la dans le Dock via <b>Options → Garder dans le Dock</b>.</li>',
    'ig.macEdge': '<li>Cliquez sur <kbd>…</kbd> → <b>Applications</b> → <b>Installer ce site en tant qu’application</b>.</li><li>Cliquez sur <b>Installer</b>.</li>',
    'ig.androidChrome': '<li>Touchez <kbd>⋮</kbd> en haut à droite.</li><li>Touchez <b>Installer l’application</b> (ou <b>Ajouter à l’écran d’accueil</b> → <b>Installer</b>).</li><li>Confirmez. L’icône se trouve sur l’écran d’accueil et dans le tiroir d’applications.</li>',
    'ig.androidSamsung': '<li>Touchez <kbd>☰</kbd> en bas.</li><li>Touchez <b>Ajouter la page à</b> → <b>Écran d’accueil</b> → <b>Ajouter</b>.</li>',
    'ig.iosSafari': '<li>Touchez le bouton <b>Partager</b> (carré avec une flèche vers le haut).</li><li>Faites défiler et touchez <b>Sur l’écran d’accueil</b>.</li><li>Laissez <b>Ouvrir comme app web</b> activé et touchez <b>Ajouter</b>.</li>',
    'ig.iosOther': '<li>Touchez le bouton <b>Partager</b> (dans Chrome à droite de la barre d’adresse ; dans Edge via le menu).</li><li>Touchez <b>Sur l’écran d’accueil</b> → <b>Ajouter</b>. Possible à partir d’iOS 16.4.</li>',
    'ig.note': 'Attention : vos données sont conservées par navigateur et par appareil. Sur iPhone, iPad et avec Safari sur Mac, l’app installée a son <b>propre stockage</b> : ce que vous avez saisi auparavant dans le navigateur n’y apparaît pas. Travaillez donc de préférence toujours depuis l’app installée. Firefox ne peut pas installer l’app ; utilisez l’un des navigateurs ci-dessus.'
  });

  function detectOs() {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/.test(ua)) return 'android';
    if (/Macintosh|Mac OS X/.test(ua)) return 'mac';
    if (/Windows/.test(ua)) return 'win';
    return '';
  }
  function setup() {
    const g = document.getElementById('installGuide'); if (!g) return;
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (standalone) { g.classList.add('hidden'); document.body.classList.add('is-app'); return; }       // al geïnstalleerd: handleiding niet nodig
    const os = detectOs();
    g.querySelectorAll('.ig').forEach(s => s.classList.toggle('mine', s.dataset.os === os));
    // eigen toestel eerst tonen
    const mine = g.querySelector('.ig.mine'); if (mine) mine.parentNode.prepend(mine);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
