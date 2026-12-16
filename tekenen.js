/* =====================================================================
   Verborgen module voor de line producer: een ontvangen, door de medewerker
   ondertekende voorschotovereenkomst (PDF uit deze app) tekenen in naam van Lunanime BV.

   Zichtbaar maken (per toestel):
     - op een computer: typ de geheime code op het startscherm (niet in een invulveld), of
     - op elk toestel: tik 5 keer snel op het versienummer onderaan en vul de code in.
   De codes staan hier niet leesbaar in de broncode, enkel als SHA-256-hash.
   Let op: dit is afscherming, geen echte beveiliging (de app is openbaar).
   ===================================================================== */
'use strict';
(function () {

  /* sha256('lunanime-lp:' + code in kleine letters) → productie */
  const CODES = {
    'afca0aa5fabd5676ca00688e463456b558a277e5432e47709fbf144d33e8ae58': 'Royal Blood',
    '78333e78b9be6687bb688be67bea380fb9f1c1cb9fb0c1ca8a8d172b7123768b': 'Hormonen'
  };
  const CODE_LENGTHS = [8, 10];
  const ALL_PRODS = ['Royal Blood', 'Hormonen'];
  const MAIL_CC = 'melly@lumiere.be';
  const LOGO_URL = 'icons/logo-lunanime.png';
  const KEYWORD = 'lunanime-producer-signed';
  const LS_UNLOCK = 'lpUnlock', LS_NAME = 'lpName';

  /* ---------- Vertalingen ---------- */
  Object.assign(I18N.nl, {
    'lp.tile': 'Voorschot tekenen', 'lp.tileSub': 'Line producer: teken een ontvangen voorschotaanvraag in naam van Lunanime.',
    'lp.title': 'Voorschot tekenen (line producer)',
    'lp.intro': 'Laad de ondertekende voorschotovereenkomst op die je van de medewerker kreeg. Vul je naam in en teken in naam van Lunanime BV. Je handtekening en het Lunanime-watermerk komen bij "Voor de Producent".',
    'lp.prompt': 'Geheime code:', 'lp.unlocked': 'Tekenmodule geactiveerd voor {prod}.', 'lp.badCode': 'Onbekende code.',
    'lp.fileTitle': 'Voorschotovereenkomst', 'lp.pick': 'PDF kiezen…', 'lp.noFile': 'Nog geen PDF gekozen.',
    'lp.reading': 'PDF wordt gelezen…', 'lp.prod': 'Productie', 'lp.pages': '{n} pagina’s',
    'lp.signTitle': 'Ondertekenen', 'lp.name': 'Jouw naam (line producer) *', 'lp.project': 'Productie *',
    'lp.agree': 'Ik heb de overeenkomst nagekeken en teken digitaal in naam van Lunanime BV.',
    'lp.sign': 'Ondertekenen', 'lp.busy': 'PDF wordt ondertekend…', 'lp.ready': 'De overeenkomst is ondertekend door Lunanime.',
    'lp.mailNote': 'Bezorg de ondertekende overeenkomst terug aan de medewerker, met {cc} in cc. Sla eerst de PDF op en voeg hem toe als bijlage.',
    'lp.mailBody': 'Beste,\n\nIn bijlage vind je de voorschotovereenkomst, nu ook ondertekend door Lunanime.\n\nMet vriendelijke groeten,\n{naam}',
    'lp.lock': 'Module verbergen op dit toestel', 'lp.confirmLock': 'De tekenmodule verbergen op dit toestel? Je kan ze later opnieuw activeren met je code.',
    'lp.locked': 'De tekenmodule is verborgen.', 'lp.new': 'Andere PDF tekenen',
    'lpErr.notPdf': 'Dit bestand is geen leesbare PDF.',
    'lpErr.notOurs': 'Dit lijkt geen voorschotovereenkomst uit deze app te zijn ("Voor de Producent" niet gevonden).',
    'lpErr.unsigned': 'De medewerker heeft deze overeenkomst nog niet digitaal ondertekend.',
    'lpErr.already': 'Deze overeenkomst is al ondertekend in naam van Lunanime.',
    'lpErr.otherProd': 'Deze overeenkomst hoort bij de productie {prod}. Je kan ze niet tekenen.',
    'lpErr.name': 'Vul je naam in.',
    'lpHelp.1': 'Je krijgt van de medewerker per e-mail de <b>ondertekende voorschotovereenkomst</b> (PDF). Bewaar die PDF op dit toestel.',
    'lpHelp.2': 'Klik op <b>PDF kiezen</b> en kies die PDF. De app controleert of ze uit deze app komt, door de medewerker ondertekend is en bij <b>jouw productie</b> hoort.',
    'lpHelp.3': 'Vul je <b>naam</b> in (die wordt op dit toestel onthouden) en vink het vakje aan.',
    'lpHelp.4': 'Klik op <b>Ondertekenen</b>. Je handtekening en het Lunanime-watermerk komen bij "Voor de Producent".',
    'lpHelp.5': 'Klik op <b>PDF downloaden</b> en daarna op <b>E-mail opstellen</b>. Het onderwerp, de tekst en melly@lumiere.be in cc staan er al in. Vul het e-mailadres van de <b>medewerker</b> in, voeg de gedownloade PDF toe als <b>bijlage</b> en verstuur.',
    'lpHelp.note': 'Werkt <b>E-mail opstellen</b> niet? Stel dan zelf een e-mail op naar de medewerker met <b>melly@lumiere.be</b> in cc en voeg de ondertekende PDF toe als bijlage. Gebruik je een gedeeld toestel, verberg de module dan met de knop onderaan. Opnieuw activeren doe je met je code: typ ze op het startscherm of tik 5 keer op het versienummer onderaan.'
  });
  Object.assign(I18N.en, {
    'lp.tile': 'Sign an advance', 'lp.tileSub': 'Line producer: sign a received advance request on behalf of Lunanime.',
    'lp.title': 'Sign an advance (line producer)',
    'lp.intro': 'Upload the signed advance agreement you received from the crew member. Enter your name and sign on behalf of Lunanime BV. Your signature and the Lunanime watermark are placed under "For the Producer".',
    'lp.prompt': 'Secret code:', 'lp.unlocked': 'Signing module activated for {prod}.', 'lp.badCode': 'Unknown code.',
    'lp.fileTitle': 'Advance agreement', 'lp.pick': 'Choose PDF…', 'lp.noFile': 'No PDF chosen yet.',
    'lp.reading': 'Reading PDF…', 'lp.prod': 'Production', 'lp.pages': '{n} pages',
    'lp.signTitle': 'Sign', 'lp.name': 'Your name (line producer) *', 'lp.project': 'Production *',
    'lp.agree': 'I have checked the agreement and sign digitally on behalf of Lunanime BV.',
    'lp.sign': 'Sign', 'lp.busy': 'Signing PDF…', 'lp.ready': 'The agreement has been signed by Lunanime.',
    'lp.mailNote': 'Send the signed agreement back to the crew member, with {cc} in cc. Save the PDF first and add it as an attachment.',
    'lp.mailBody': 'Hello,\n\nPlease find attached the advance agreement, now also signed by Lunanime.\n\nKind regards,\n{naam}',
    'lp.lock': 'Hide module on this device', 'lp.confirmLock': 'Hide the signing module on this device? You can activate it again later with your code.',
    'lp.locked': 'The signing module is hidden.', 'lp.new': 'Sign another PDF',
    'lpErr.notPdf': 'This file is not a readable PDF.',
    'lpErr.notOurs': 'This does not seem to be an advance agreement from this app ("For the Producer" not found).',
    'lpErr.unsigned': 'The crew member has not digitally signed this agreement yet.',
    'lpErr.already': 'This agreement has already been signed on behalf of Lunanime.',
    'lpErr.otherProd': 'This agreement belongs to the production {prod}. You cannot sign it.',
    'lpErr.name': 'Please enter your name.',
    'lpHelp.1': 'The crew member emails you the <b>signed advance agreement</b> (PDF). Save that PDF on this device.',
    'lpHelp.2': 'Click <b>Choose PDF</b> and select that PDF. The app checks that it comes from this app, has been signed by the crew member and belongs to <b>your production</b>.',
    'lpHelp.3': 'Enter your <b>name</b> (it is remembered on this device) and tick the box.',
    'lpHelp.4': 'Click <b>Sign</b>. Your signature and the Lunanime watermark are placed under "For the Producer".',
    'lpHelp.5': 'Click <b>Download PDF</b> and then <b>Compose email</b>. The subject, text and melly@lumiere.be in cc are already filled in. Enter the <b>crew member\'s</b> email address, add the downloaded PDF as an <b>attachment</b> and send.',
    'lpHelp.note': 'Does <b>Compose email</b> not work? Then write an email yourself to the crew member with <b>melly@lumiere.be</b> in cc and attach the signed PDF. On a shared device, hide the module with the button at the bottom. To activate it again, use your code: type it on the start screen or tap the version number at the bottom 5 times.'
  });
  Object.assign(I18N.fr, {
    'lp.tile': 'Signer une avance', 'lp.tileSub': 'Line producer : signez une demande d’avance reçue au nom de Lunanime.',
    'lp.title': 'Signer une avance (line producer)',
    'lp.intro': 'Chargez la convention d’avance signée reçue du collaborateur. Indiquez votre nom et signez au nom de Lunanime BV. Votre signature et le filigrane Lunanime sont placés sous « Pour le Producteur ».',
    'lp.prompt': 'Code secret :', 'lp.unlocked': 'Module de signature activé pour {prod}.', 'lp.badCode': 'Code inconnu.',
    'lp.fileTitle': 'Convention d’avance', 'lp.pick': 'Choisir le PDF…', 'lp.noFile': 'Aucun PDF choisi.',
    'lp.reading': 'Lecture du PDF…', 'lp.prod': 'Production', 'lp.pages': '{n} pages',
    'lp.signTitle': 'Signer', 'lp.name': 'Votre nom (line producer) *', 'lp.project': 'Production *',
    'lp.agree': 'J’ai vérifié la convention et je signe numériquement au nom de Lunanime BV.',
    'lp.sign': 'Signer', 'lp.busy': 'Signature du PDF…', 'lp.ready': 'La convention a été signée par Lunanime.',
    'lp.mailNote': 'Renvoyez la convention signée au collaborateur, avec {cc} en copie. Enregistrez d’abord le PDF et joignez-le en annexe.',
    'lp.mailBody': 'Bonjour,\n\nVous trouverez en annexe la convention d’avance, désormais également signée par Lunanime.\n\nBien cordialement,\n{naam}',
    'lp.lock': 'Masquer le module sur cet appareil', 'lp.confirmLock': 'Masquer le module de signature sur cet appareil ? Vous pourrez le réactiver avec votre code.',
    'lp.locked': 'Le module de signature est masqué.', 'lp.new': 'Signer un autre PDF',
    'lpErr.notPdf': 'Ce fichier n’est pas un PDF lisible.',
    'lpErr.notOurs': 'Ceci ne semble pas être une convention d’avance de cette app (« Pour le Producteur » introuvable).',
    'lpErr.unsigned': 'Le collaborateur n’a pas encore signé numériquement cette convention.',
    'lpErr.already': 'Cette convention a déjà été signée au nom de Lunanime.',
    'lpErr.otherProd': 'Cette convention concerne la production {prod}. Vous ne pouvez pas la signer.',
    'lpErr.name': 'Indiquez votre nom.',
    'lpHelp.1': 'Le collaborateur vous envoie par e-mail la <b>convention d’avance signée</b> (PDF). Enregistrez ce PDF sur cet appareil.',
    'lpHelp.2': 'Cliquez sur <b>Choisir le PDF</b> et sélectionnez ce PDF. L’app vérifie qu’il provient de cette app, qu’il a été signé par le collaborateur et qu’il concerne <b>votre production</b>.',
    'lpHelp.3': 'Indiquez votre <b>nom</b> (il est mémorisé sur cet appareil) et cochez la case.',
    'lpHelp.4': 'Cliquez sur <b>Signer</b>. Votre signature et le filigrane Lunanime sont placés sous « Pour le Producteur ».',
    'lpHelp.5': 'Cliquez sur <b>Télécharger le PDF</b> puis sur <b>Rédiger l’e-mail</b>. L’objet, le texte et melly@lumiere.be en copie sont déjà remplis. Indiquez l’adresse e-mail du <b>collaborateur</b>, ajoutez le PDF téléchargé en <b>pièce jointe</b> et envoyez.',
    'lpHelp.note': '<b>Rédiger l’e-mail</b> ne fonctionne pas ? Rédigez alors vous-même un e-mail au collaborateur avec <b>melly@lumiere.be</b> en copie et joignez-y le PDF signé. Sur un appareil partagé, masquez le module avec le bouton en bas. Pour le réactiver, utilisez votre code : tapez-le sur l’écran d’accueil ou touchez 5 fois le numéro de version en bas.'
  });

  /* Teksten in de PDF, in de taal van de overeenkomst */
  const PDF_TXT = {
    nl: { label: 'Voor de Producent', signed: 'Digitaal ondertekend op', ga: 'Gelezen en goedgekeurd',
      stamp: 'Digitaal ondertekend in naam van Lunanime BV door {naam}, line producer, op {d} om {t} ({tz})', file: 'ondertekend door Lunanime' },
    en: { label: 'For the Producer', signed: 'Digitally signed on', ga: 'Read and approved',
      stamp: 'Digitally signed on behalf of Lunanime BV by {naam}, line producer, on {d} at {t} ({tz})', file: 'signed by Lunanime' },
    fr: { label: 'Pour le Producteur', signed: 'Signé numériquement le', ga: 'Lu et approuvé',
      stamp: 'Signé numériquement au nom de Lunanime BV par {naam}, line producer, le {d} à {t} ({tz})', file: 'signée par Lunanime' }
  };

  /* ---------- Ontgrendeling ---------- */
  const unlocked = () => { try { return JSON.parse(localStorage.getItem(LS_UNLOCK) || '[]').filter(p => ALL_PRODS.includes(p)); } catch (e) { return []; } };
  const setUnlocked = list => list.length ? localStorage.setItem(LS_UNLOCK, JSON.stringify(list)) : localStorage.removeItem(LS_UNLOCK);
  async function sha(s) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lunanime-lp:' + s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  async function tryCode(code) {
    if (!window.crypto || !crypto.subtle) return null;
    const prod = CODES[await sha(String(code || '').trim().toLowerCase())];
    if (!prod) return null;
    const list = unlocked(); if (!list.includes(prod)) list.push(prod);
    setUnlocked(list); renderTile(); toast(t('lp.unlocked', { prod }), 3500);
    location.hash = 'tekenen';
    return prod;
  }
  // 1) typen op het startscherm (buiten invulvelden)
  let buf = '';
  document.addEventListener('keydown', async e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    const tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
    buf = (buf + e.key.toLowerCase()).slice(-16);
    for (const n of CODE_LENGTHS) if (buf.length >= n && await tryCode(buf.slice(-n))) { buf = ''; return; }
  });
  // 2) 5× tikken op het versienummer
  let taps = [];
  function onVersionTap() {
    const now = Date.now(); taps = taps.filter(x => now - x < 3000); taps.push(now);
    if (taps.length < 5) return;
    taps = [];
    const code = prompt(t('lp.prompt'));
    if (code) tryCode(code).then(p => { if (!p) toast(t('lp.badCode')); });
  }

  /* ---------- Scherm ---------- */
  const ICON_PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21c3-1 5-3 7-5M14 4l6 6-9 9-5 1 1-5z"/><path d="M3 21h18" opacity=".5"/></svg>';
  function inject() {
    document.querySelector('#viewHome .tiles').insertAdjacentHTML('beforeend',
      `<a class="tile hidden" href="#tekenen" id="lpTile">${ICON_PEN}<b data-i18n="lp.tile"></b><span data-i18n="lp.tileSub"></span></a>`);
    document.querySelector('footer.appfoot').insertAdjacentHTML('beforebegin', `
  <div id="viewSign" class="view hidden">
    <a href="#start" class="back" data-i18n="nav.back"></a>
    <p class="intro" data-i18n="lp.intro"></p>
    <details class="help" id="lpHelp">
      <summary data-i18n="help.title"></summary>
      <ol>
        <li data-i18n-html="lpHelp.1"></li>
        <li data-i18n-html="lpHelp.2"></li>
        <li data-i18n-html="lpHelp.3"></li>
        <li data-i18n-html="lpHelp.4"></li>
        <li data-i18n-html="lpHelp.5"></li>
      </ol>
      <p class="sub" data-i18n-html="lpHelp.note"></p>
    </details>
    <section class="card">
      <div class="card-head"><h2 data-i18n="lp.fileTitle"></h2><span class="pill" id="lpFileStatus"></span></div>
      <input type="file" id="lpFile" accept="application/pdf,.pdf" class="hidden">
      <div class="actions left"><button type="button" class="primary" id="lpPick" data-i18n="lp.pick"></button></div>
      <div class="lp-file" id="lpFileInfo"></div>
      <div class="errors" id="lpErr"></div>
    </section>
    <section class="card hidden" id="lpSignCard">
      <div class="card-head"><h2 data-i18n="lp.signTitle"></h2></div>
      <div class="grid">
        <label class="f"><span data-i18n="lp.name"></span><input id="lpName" autocomplete="name"></label>
      </div>
      <div class="sigbox hidden" id="lpSigPreview"><div class="sig-ga" id="lpSigGa"></div><div class="sig-name" id="lpSigName"></div></div>
      <label class="agree" id="lpAgreeBox"><input type="checkbox" id="lpAgree"><span data-i18n="lp.agree"></span></label>
      <div class="actions left"><button type="button" class="primary" id="lpSign" data-i18n="lp.sign" disabled></button></div>
      <div class="result hidden" id="lpResult">
        <div id="lpMsg"></div>
        <div id="lpMailNote" class="mailnote"></div>
        <div class="actions">
          <a id="lpDownload" class="btn primary hidden" download data-i18n="adv.download"></a>
          <a id="lpMail" class="btn hidden" data-i18n="adv.mailBtn"></a>
          <a id="lpOpen" class="btn hidden" target="_blank" rel="noopener" data-i18n="pdf.open"></a>
          <button type="button" id="lpShare" class="hidden" data-i18n="pdf.share"></button>
        </div>
        <div class="actions left"><button type="button" id="lpNew" data-i18n="lp.new"></button></div>
      </div>
    </section>
    <div class="actions"><button type="button" class="danger ghost" id="lpLock" data-i18n="lp.lock"></button></div>
  </div>`);
    const st = document.createElement('style');
    st.textContent = '.lp-file{margin-top:10px}.lp-file:empty{display:none}.lp-file .sub{margin:2px 0}#lpSign[disabled]{opacity:.5;cursor:not-allowed}#lpFileStatus:empty{display:none}';
    document.head.appendChild(st);
  }

  // toestand van het gekozen bestand
  let cur = null;   // { name, bytes, lang, prod, pageIdx, x, y, pages }
  let out = null;   // { url, file }

  function renderTile() {
    const tile = $('lpTile'); if (tile) tile.classList.toggle('hidden', !unlocked().length);
  }
  function render() {
    const st = $('lpFileStatus');
    st.textContent = cur ? (out ? t('adv.signed') : t('adv.unsigned')) : '';
    st.className = 'pill ' + (cur ? (out ? 'ok' : 'warn') : '');
    if (!cur && !$('lpErr').innerHTML) $('lpFileInfo').innerHTML = `<p class="sub">${esc(t('lp.noFile'))}</p>`;
    $('lpSignCard').classList.toggle('hidden', !cur);
    const name = $('lpName').value.trim();
    $('lpSigPreview').classList.toggle('hidden', !name);
    $('lpSigGa').textContent = PDF_TXT[(cur && cur.lang) || LANG].ga;
    $('lpSigName').textContent = name;
    $('lpSign').disabled = !cur || !name || !$('lpAgree').checked || !!out;
    $('lpAgreeBox').classList.toggle('on', $('lpAgree').checked);
  }

  /* ---------- PDF inlezen en controleren ---------- */
  const norm = s => s.replace(/[\s  ]+/g, ' ').trim();
  async function readFile(file) {
    cur = null; resetOut(); $('lpAgree').checked = false;
    $('lpErr').innerHTML = ''; $('lpFileInfo').innerHTML = `<p class="sub">${esc(t('lp.reading'))}</p>`; render();
    const fail = (k, vars) => { cur = null; $('lpFileInfo').innerHTML = `<p class="sub">${esc(file.name)}</p>`; $('lpErr').innerHTML = `<ul><li>${esc(t(k, vars))}</li></ul>`; render(); };
    let bytes, pdf;
    try {
      bytes = new Uint8Array(await file.arrayBuffer());
      const lib = await loadPdfJs();
      pdf = await lib.getDocument({ data: bytes.slice() }).promise;
    } catch (e) { console.warn(e); return fail('lpErr.notPdf'); }

    // tekst per pagina + plaats van "Voor de Producent"
    let all = '', found = null;
    for (let i = 1; i <= pdf.numPages; i++) {
      const tc = await (await pdf.getPage(i)).getTextContent();
      all += ' ' + tc.items.map(it => it.str).join(' ');
      for (const it of tc.items) {
        const s = norm(it.str);
        for (const [lang, T] of Object.entries(PDF_TXT)) if (s === T.label) found = { lang, pageIdx: i - 1, x: it.transform[4], y: it.transform[5] };
      }
    }
    all = norm(all);
    let keywords = '';
    try { const meta = await pdf.getMetadata(); keywords = (meta && meta.info && meta.info.Keywords) || ''; } catch (e) { }
    if (!found) return fail('lpErr.notOurs');
    const T = PDF_TXT[found.lang];
    if (keywords.includes(KEYWORD) || /in naam van Lunanime BV|on behalf of Lunanime BV|au nom de Lunanime BV/.test(all)) return fail('lpErr.already');
    if (!all.includes(T.signed)) return fail('lpErr.unsigned');
    const prods = ALL_PRODS.filter(p => all.includes(p));
    const prod = prods.length === 1 ? prods[0] : '';
    const mine = unlocked();
    if (prod && !mine.includes(prod)) return fail('lpErr.otherProd', { prod });

    cur = { name: file.name, bytes, ...found, prod, pages: pdf.numPages };
    $('lpFileInfo').innerHTML = `<p><b>${esc(file.name)}</b></p><p class="sub">${esc(t('lp.prod'))}: ${esc(prod || '–')} · ${esc(t('lp.pages', { n: pdf.numPages }))}</p>`;
    render();
  }

  /* ---------- Handtekening als afbeelding ---------- */
  async function signatureImage(name) {
    try { await document.fonts.load('64px "Lunanime Sign"', name); } catch (e) { }
    const fs = 120, c = document.createElement('canvas'), ctx = c.getContext('2d');
    ctx.font = `${fs}px "Lunanime Sign", cursive`;
    c.width = Math.min(4000, Math.ceil(ctx.measureText(name).width) + fs * 0.6); c.height = Math.ceil(fs * 1.5);
    ctx.font = `${fs}px "Lunanime Sign", cursive`; ctx.fillStyle = '#1b2a6b'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(name, fs * 0.2, fs * 1.08);
    return { bytes: new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()), w: c.width, h: c.height };
  }
  function tzLabel(d) { const o = -d.getTimezoneOffset(), s = o >= 0 ? '+' : '-', a = Math.abs(o); return `UTC${s}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`; }

  /* ---------- Tekenen in de PDF ---------- */
  async function signPdf(naam) {
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const T = PDF_TXT[cur.lang];
    const doc = await PDFDocument.load(cur.bytes, { updateMetadata: false });
    const page = doc.getPage(cur.pageIdx);
    const F = await doc.embedFont(StandardFonts.Helvetica);
    const safe = s => { let o = ''; for (const ch of String(s).replace(/[\s  ]+/g, ' ')) { try { F.encodeText(ch); o += ch; } catch (e) { o += '?'; } } return o; };
    const W = page.getWidth(), M = 70.85, colW = (W - 2 * M - 30) / 2;
    const X = cur.x, Y = cur.y, FS = 11;   // Y = basislijn van "Voor de Producent"

    // stippellijn onder "Voor de Producent" wegwerken
    page.drawRectangle({ x: X - 1, y: Y - 66, width: colW + 2, height: 14, color: rgb(1, 1, 1) });

    // watermerk: Lunanime-logo, licht, achter de handtekening
    try {
      const logo = await doc.embedPng(await (await fetch(LOGO_URL)).arrayBuffer());
      const lw = Math.min(colW, 170), lh = logo.height * lw / logo.width;
      page.drawImage(logo, { x: X + (colW - lw) / 2, y: Y - 48 - lh / 2, width: lw, height: lh, opacity: 0.16 });
    } catch (e) { console.warn('logo', e); }

    page.drawText(safe(T.ga), { x: X, y: Y - 20, size: FS, font: F, color: rgb(0, 0, 0) });
    const im = await signatureImage(naam), png = await doc.embedPng(im.bytes);
    const h = 44, w = Math.min(colW, im.w * h / im.h), hh = w * im.h / im.w;
    page.drawImage(png, { x: X - 4, y: Y - 26 - hh, width: w, height: hh });

    const now = new Date();
    const time = now.toLocaleTimeString(LOCALES[cur.lang], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const day = now.toLocaleDateString('nl-BE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const stamp = safe(T.stamp.replace('{naam}', naam).replace('{d}', day).replace('{t}', time).replace('{tz}', tzLabel(now)));
    // opsplitsen over de kolombreedte (8 pt)
    const lines = []; let ln = '';
    for (const word of stamp.split(' ')) { const tr = ln ? ln + ' ' + word : word; if (ln && F.widthOfTextAtSize(tr, 8) > colW) { lines.push(ln); ln = word; } else ln = tr; }
    if (ln) lines.push(ln);
    let sy = Y - 34 - hh;
    for (const l of lines) { page.drawText(l, { x: X, y: sy - 8, size: 8, font: F, color: rgb(0.4, 0.4, 0.4) }); sy -= 10.5; }

    const kw = (doc.getKeywords() || '').split(/[\s,;]+/).filter(Boolean);
    doc.setKeywords([...kw, KEYWORD]);
    doc.setModificationDate(now);
    return doc.save();
  }

  function resetOut() {
    if (out) URL.revokeObjectURL(out.url); out = null;
    $('lpResult').classList.add('hidden');
    ['lpDownload', 'lpOpen', 'lpMail', 'lpShare'].forEach(id => $(id).classList.add('hidden'));
  }
  async function doSign() {
    const naam = $('lpName').value.trim();
    if (!naam) { $('lpErr').innerHTML = `<ul><li>${esc(t('lpErr.name'))}</li></ul>`; return; }
    if (!cur || !$('lpAgree').checked) return;
    localStorage.setItem(LS_NAME, naam);
    $('lpSign').disabled = true;
    $('lpResult').classList.remove('hidden'); $('lpMsg').textContent = t('lp.busy'); $('lpMailNote').innerHTML = '';
    try {
      const bytes = await signPdf(naam);
      const base = cur.name.replace(/\.pdf$/i, '');
      const name = `${base} - ${PDF_TXT[cur.lang].file}.pdf`.replace(/[\\/:*?"<>|]/g, '');
      const blob = new Blob([bytes], { type: 'application/pdf' });
      out = { url: URL.createObjectURL(blob), file: new File([blob], name, { type: 'application/pdf' }) };
      $('lpDownload').href = out.url; $('lpDownload').download = name; $('lpOpen').href = out.url;
      const subj = name.replace(/\.pdf$/i, '');
      $('lpMail').href = `mailto:?cc=${encodeURIComponent(MAIL_CC)}&subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(t('lp.mailBody', { naam }))}`;
      ['lpDownload', 'lpOpen', 'lpMail'].forEach(id => $(id).classList.remove('hidden'));
      $('lpShare').classList.toggle('hidden', !(navigator.canShare && navigator.canShare({ files: [out.file] })));
      $('lpMsg').innerHTML = `<b>${esc(t('lp.ready'))}</b> ${esc(name)}`;
      $('lpMailNote').innerHTML = t('lp.mailNote', { cc: `<a href="mailto:${MAIL_CC}">${esc(MAIL_CC)}</a>` });
    } catch (err) {
      console.error(err);
      $('lpMsg').innerHTML = `<span style="color:var(--err)">${esc(t('pdf.fail'))} ${esc(err.message || err)}</span>`;
    }
    render();
  }

  function bind() {
    $('lpPick').addEventListener('click', () => $('lpFile').click());
    $('lpFile').addEventListener('change', () => { const f = $('lpFile').files[0]; $('lpFile').value = ''; if (f) readFile(f); });
    $('lpName').value = localStorage.getItem(LS_NAME) || '';
    $('lpName').addEventListener('input', () => { if (out) { resetOut(); $('lpAgree').checked = false; } render(); });
    $('lpAgree').addEventListener('change', render);
    $('lpSign').addEventListener('click', doSign);
    $('lpShare').addEventListener('click', async () => { try { await navigator.share({ files: [out.file], title: out.file.name }); } catch (e) { } });
    $('lpNew').addEventListener('click', () => { cur = null; resetOut(); $('lpAgree').checked = false; $('lpErr').innerHTML = ''; render(); $('lpFile').click(); });
    $('lpLock').addEventListener('click', () => {
      if (!confirm(t('lp.confirmLock'))) return;
      setUnlocked([]); cur = null; resetOut(); renderTile(); toast(t('lp.locked')); location.hash = 'start';
    });
    $('appVersion').style.cursor = 'default';
    $('appVersion').addEventListener('click', onVersionTap);
  }

  inject();
  window.LP = { unlocked: () => unlocked().length > 0, tryCode };
  VIEWS.tekenen = 'viewSign';
  document.addEventListener('DOMContentLoaded', () => {
    bind(); renderTile(); render();
    langHooks.push(render);
  });
})();
