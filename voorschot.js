/* =====================================================================
   Voorschot aanvragen — overeenkomst tot toekenning van een productievoorschot
   Gebruikt de hulpfuncties van index.html (t, $, esc, DB, parseNum, ibanValid, …).
   De teksten van de overeenkomsten volgen de Word-sjablonen in de map "Bonnen indienen".
   ===================================================================== */
'use strict';
(function () {

  /* ---------- Vaste gegevens ---------- */
  const PRODUCTIES = { 'Royal Blood': 'BE05 7370 3231 3975', 'Hormonen': 'BE61 7340 4686 1517' };
  const STATUTEN = ['payroll', 'crew', 'zelfstandig'];
  // ontvangers van de ondertekende overeenkomst per productie (production accountant altijd in cc)
  const MAIL_TO = { 'Royal Blood': 'kerremans.nina@gmail.com', 'Hormonen': 'gladys@lumiere.be' };
  const MAIL_CC = 'melly@lumiere.be';
  const LOGO_URL = 'icons/logo-lunanime.png';
  const DOTS = '…………………………………';
  const DATE_DOTS = '…… / …… / …………';

  /* ---------- Vertalingen (scherm) ---------- */
  Object.assign(I18N.nl, {
    version: 'Versie', 'home.title': 'Onkosten & voorschotten', 'home.docTitle': 'Lunanime · Onkosten & voorschotten', 'home.q': 'Wat wil je doen?',
    'home.exp': 'Onkosten indienen', 'home.expSub': 'Vul je onkosten lijn per lijn in, voeg de bonnetjes toe en maak er één PDF van.',
    'home.adv': 'Voorschot aanvragen', 'home.advSub': 'Vraag een productievoorschot aan en onderteken de overeenkomst digitaal.',
    'nav.back': 'Terug naar start', 'nav.home': 'Naar het startscherm',
    'adv.title': 'Voorschot aanvragen',
    'adv.intro': 'Kies je statuut en vul je gegevens in. Bekijk daarna de ingevulde overeenkomst en onderteken digitaal door het vakje aan te vinken. De ondertekende overeenkomst kan je als PDF opslaan, openen of delen. Alles blijft enkel op dit toestel bewaard.',
    'adv.stTitle': 'Statuut', 'adv.statuut': 'Statuut *', 'sel.statuut': 'Kies je statuut…',
    'st.payroll': 'Payroll', 'st.crew': 'SBK (Amplo - Monstera - Everstory - Andere)', 'st.zelfstandig': 'Zelfstandig',
    'adv.dataTitle': 'Gegevens', 'adv.naam': 'Naam *', 'adv.naamZ': 'Naam / benaming *', 'adv.adres': 'Adres *', 'adv.adresPh': 'Straat en nr, postcode en gemeente',
    'adv.kbo': 'Ondernemingsnummer *', 'adv.productie': 'Naam van de productie *', 'sel.productie': 'Kies de productie…',
    'adv.tewerk': 'Tewerkgesteld door *', 'adv.tewerkPh': 'Werkgever of uitzendkantoor', 'adv.functie': 'Functie binnen de productie *', 'adv.werkzaam': 'Werkzaam als *',
    'adv.bedrag': 'Bedrag voorschot (€) *', 'adv.iban': 'Jouw IBAN-nummer *',
    'adv.prodIban': 'IBAN van de producent (productierekening)', 'adv.prodIbanHint': 'Volgt automatisch uit de productie. Hierop betaal je een niet-gebruikt saldo terug.',
    'adv.docTitle': 'Overeenkomst', 'adv.preview': 'Bekijk de ingevulde overeenkomst', 'adv.previewSigned': 'Bekijk de ondertekende overeenkomst',
    'adv.agree': 'Ik heb de overeenkomst gelezen en ga akkoord. Ik onderteken digitaal met mijn naam.',
    'adv.unsigned': 'Niet ondertekend', 'adv.signed': 'Ondertekend', 'adv.wm': 'NIET ONDERTEKEND',
    'adv.fixFirst': 'Vul eerst alle gegevens correct in:', 'adv.unsignedToast': 'Je gegevens zijn gewijzigd: de handtekening is ingetrokken. Onderteken opnieuw.',
    'adv.mailBtn': 'E-mail opstellen', 'adv.mailNote': 'Mail de ondertekende overeenkomst naar {to} (cc {cc}). Sla eerst de PDF op en voeg hem toe als bijlage.',
    'adv.mailBody': 'Beste,\n\nIn bijlage vind je mijn ondertekende overeenkomst tot toekenning van een productievoorschot.\n\nProductie: {prod}\nBedrag: EUR {eur}\n\nMet vriendelijke groeten,\n{naam}',
    'adv.download': 'PDF downloaden', 'adv.ready': 'De ondertekende overeenkomst is klaar.', 'adv.busy': 'PDF wordt gemaakt…',
    'adv.reset': 'Nieuwe aanvraag', 'adv.confirmReset': 'Een nieuwe aanvraag starten? Productie, bedrag en handtekening worden gewist; je andere gegevens blijven bewaard.',
    'adv.kboBadMsg': 'Dit ondernemingsnummer lijkt niet te kloppen.',
    'advErr.statuut': 'Statuut ontbreekt.', 'advErr.naam': 'Naam ontbreekt.', 'advErr.adres': 'Adres ontbreekt.', 'advErr.kbo': 'Ondernemingsnummer ontbreekt.',
    'advErr.kboBad': 'Ondernemingsnummer is niet geldig.', 'advErr.productie': 'Productie ontbreekt.', 'advErr.tewerk': '"Tewerkgesteld door" ontbreekt.',
    'advErr.functie': 'Functie binnen de productie ontbreekt.', 'advErr.werkzaam': '"Werkzaam als" ontbreekt.', 'advErr.bedrag': 'Bedrag ontbreekt.',
    'advErr.bedragBad': 'Bedrag moet een getal groter dan 0 zijn.', 'advErr.iban': 'IBAN-nummer ontbreekt.', 'advErr.ibanBad': 'IBAN-nummer is niet geldig.',
    'advHelp.1': 'Kies je <b>statuut</b> en vul al je <b>gegevens</b> in. Kies zeker de juiste <b>productie</b>: daarvan hangt af naar wie de overeenkomst gaat.',
    'advHelp.2': 'Klik op <b>Bekijk de ingevulde overeenkomst</b> en lees ze na.',
    'advHelp.3': 'Vink het vakje aan om <b>digitaal te ondertekenen</b>. Wijzig je daarna nog iets, dan moet je opnieuw ondertekenen.',
    'advHelp.4': 'Klik op <b>PDF downloaden</b> en bewaar de ondertekende overeenkomst op je toestel.',
    'advHelp.5': 'Klik op <b>E-mail opstellen</b>. De juiste ontvangers, het onderwerp en de tekst staan er al in. Voeg de gedownloade PDF toe als <b>bijlage</b> en verstuur de e-mail.',
    'advHelp.note': 'Werkt <b>E-mail opstellen</b> niet (bv. omdat er geen mailprogramma is ingesteld)? Stel dan zelf een e-mail op naar de adressen in het <b>groene kader</b> en voeg de gedownloade PDF met je handtekening toe als bijlage. Royal Blood: kerremans.nina@gmail.com · Hormonen: gladys@lumiere.be · altijd in cc: melly@lumiere.be.'
  });
  Object.assign(I18N.en, {
    version: 'Version', 'home.title': 'Expenses & advances', 'home.docTitle': 'Lunanime · Expenses & advances', 'home.q': 'What would you like to do?',
    'home.exp': 'Submit expenses', 'home.expSub': 'Enter your expenses line by line, add the receipts and turn it all into one PDF.',
    'home.adv': 'Request an advance', 'home.advSub': 'Request a production advance and sign the agreement digitally.',
    'nav.back': 'Back to start', 'nav.home': 'To the start screen',
    'adv.title': 'Request an advance',
    'adv.intro': 'Choose your status and fill in your details. Then review the completed agreement and sign digitally by ticking the box. You can save, open or share the signed agreement as a PDF. Everything is stored on this device only.',
    'adv.stTitle': 'Status', 'adv.statuut': 'Status *', 'sel.statuut': 'Choose your status…',
    'st.payroll': 'Payroll', 'st.crew': 'SBK (Amplo - Monstera - Everstory - Other)', 'st.zelfstandig': 'Self-employed',
    'adv.dataTitle': 'Your details', 'adv.naam': 'Name *', 'adv.naamZ': 'Name / company name *', 'adv.adres': 'Address *', 'adv.adresPh': 'Street and no., postcode and town',
    'adv.kbo': 'Company number *', 'adv.productie': 'Name of the production *', 'sel.productie': 'Choose the production…',
    'adv.tewerk': 'Employed by *', 'adv.tewerkPh': 'Employer or temp agency', 'adv.functie': 'Position within the production *', 'adv.werkzaam': 'Working as *',
    'adv.bedrag': 'Advance amount (€) *', 'adv.iban': 'Your IBAN *',
    'adv.prodIban': "Producer's IBAN (production account)", 'adv.prodIbanHint': 'Follows automatically from the production. Any unused balance is repaid to this account.',
    'adv.docTitle': 'Agreement', 'adv.preview': 'View the completed agreement', 'adv.previewSigned': 'View the signed agreement',
    'adv.agree': 'I have read the agreement and I agree. I sign digitally with my name.',
    'adv.unsigned': 'Not signed', 'adv.signed': 'Signed', 'adv.wm': 'NOT SIGNED',
    'adv.fixFirst': 'Please complete all details correctly first:', 'adv.unsignedToast': 'Your details have changed: the signature has been withdrawn. Please sign again.',
    'adv.mailBtn': 'Compose email', 'adv.mailNote': 'Email the signed agreement to {to} (cc {cc}). Save the PDF first and add it as an attachment.',
    'adv.mailBody': 'Hello,\n\nPlease find attached my signed agreement for the granting of a production advance.\n\nProduction: {prod}\nAmount: EUR {eur}\n\nKind regards,\n{naam}',
    'adv.download': 'Download PDF', 'adv.ready': 'The signed agreement is ready.', 'adv.busy': 'Creating PDF…',
    'adv.reset': 'New request', 'adv.confirmReset': 'Start a new request? Production, amount and signature will be cleared; your other details are kept.',
    'adv.kboBadMsg': 'This company number does not seem to be valid.',
    'advErr.statuut': 'Status is missing.', 'advErr.naam': 'Name is missing.', 'advErr.adres': 'Address is missing.', 'advErr.kbo': 'Company number is missing.',
    'advErr.kboBad': 'Company number is not valid.', 'advErr.productie': 'Production is missing.', 'advErr.tewerk': '"Employed by" is missing.',
    'advErr.functie': 'Position within the production is missing.', 'advErr.werkzaam': '"Working as" is missing.', 'advErr.bedrag': 'Amount is missing.',
    'advErr.bedragBad': 'Amount must be a number greater than 0.', 'advErr.iban': 'IBAN is missing.', 'advErr.ibanBad': 'IBAN is not valid.',
    'advHelp.1': 'Choose your <b>status</b> and fill in all your <b>details</b>. Make sure you pick the right <b>production</b>: it determines who receives the agreement.',
    'advHelp.2': 'Click <b>View the completed agreement</b> and read it through.',
    'advHelp.3': 'Tick the box to <b>sign digitally</b>. If you change anything afterwards, you have to sign again.',
    'advHelp.4': 'Click <b>Download PDF</b> and save the signed agreement on your device.',
    'advHelp.5': 'Click <b>Compose email</b>. The right recipients, subject and text are already filled in. Add the downloaded PDF as an <b>attachment</b> and send the email.',
    'advHelp.note': 'Does <b>Compose email</b> not work (e.g. because no mail app is set up)? Then write an email yourself to the addresses in the <b>green box</b> and attach the downloaded PDF with your signature. Royal Blood: kerremans.nina@gmail.com · Hormonen: gladys@lumiere.be · always in cc: melly@lumiere.be.'
  });
  Object.assign(I18N.fr, {
    version: 'Version', 'home.title': 'Frais & avances', 'home.docTitle': 'Lunanime · Frais & avances', 'home.q': 'Que souhaitez-vous faire ?',
    'home.exp': 'Soumettre des frais', 'home.expSub': 'Saisissez vos frais ligne par ligne, ajoutez les justificatifs et obtenez un seul PDF.',
    'home.adv': 'Demander une avance', 'home.advSub': 'Demandez une avance de production et signez la convention numériquement.',
    'nav.back': "Retour à l'accueil", 'nav.home': "Vers l'écran d'accueil",
    'adv.title': 'Demander une avance',
    'adv.intro': 'Choisissez votre statut et complétez vos données. Consultez ensuite la convention complétée et signez numériquement en cochant la case. Vous pouvez enregistrer, ouvrir ou partager la convention signée en PDF. Tout reste enregistré uniquement sur cet appareil.',
    'adv.stTitle': 'Statut', 'adv.statuut': 'Statut *', 'sel.statuut': 'Choisissez votre statut…',
    'st.payroll': 'Payroll', 'st.crew': 'SBK (Amplo - Monstera - Everstory - Autre)', 'st.zelfstandig': 'Indépendant',
    'adv.dataTitle': 'Vos données', 'adv.naam': 'Nom *', 'adv.naamZ': 'Nom / dénomination *', 'adv.adres': 'Adresse *', 'adv.adresPh': 'Rue et n°, code postal et commune',
    'adv.kbo': "Numéro d'entreprise *", 'adv.productie': 'Nom de la production *', 'sel.productie': 'Choisissez la production…',
    'adv.tewerk': 'Occupé par *', 'adv.tewerkPh': "Employeur ou agence d'intérim", 'adv.functie': 'Fonction au sein de la production *', 'adv.werkzaam': 'Exerçant en tant que *',
    'adv.bedrag': "Montant de l'avance (€) *", 'adv.iban': 'Votre IBAN *',
    'adv.prodIban': 'IBAN du producteur (compte de production)', 'adv.prodIbanHint': 'Découle automatiquement de la production. Un solde non utilisé est remboursé sur ce compte.',
    'adv.docTitle': 'Convention', 'adv.preview': 'Voir la convention complétée', 'adv.previewSigned': 'Voir la convention signée',
    'adv.agree': "J'ai lu la convention et je marque mon accord. Je signe numériquement avec mon nom.",
    'adv.unsigned': 'Non signée', 'adv.signed': 'Signée', 'adv.wm': 'NON SIGNÉ',
    'adv.fixFirst': "Complétez d'abord correctement toutes les données :", 'adv.unsignedToast': 'Vos données ont été modifiées : la signature a été retirée. Signez à nouveau.',
    'adv.mailBtn': 'Rédiger l’e-mail', 'adv.mailNote': 'Envoyez la convention signée par e-mail à {to} (cc {cc}). Enregistrez d’abord le PDF et joignez-le en annexe.',
    'adv.mailBody': 'Bonjour,\n\nVous trouverez en annexe ma convention signée d’octroi d’une avance de production.\n\nProduction : {prod}\nMontant : EUR {eur}\n\nBien cordialement,\n{naam}',
    'adv.download': 'Télécharger le PDF', 'adv.ready': 'La convention signée est prête.', 'adv.busy': 'Création du PDF…',
    'adv.reset': 'Nouvelle demande', 'adv.confirmReset': 'Commencer une nouvelle demande ? La production, le montant et la signature seront effacés ; vos autres données sont conservées.',
    'adv.kboBadMsg': "Ce numéro d'entreprise ne semble pas correct.",
    'advErr.statuut': 'Le statut manque.', 'advErr.naam': 'Le nom manque.', 'advErr.adres': "L'adresse manque.", 'advErr.kbo': "Le numéro d'entreprise manque.",
    'advErr.kboBad': "Le numéro d'entreprise n'est pas valide.", 'advErr.productie': 'La production manque.', 'advErr.tewerk': '« Occupé par » manque.',
    'advErr.functie': 'La fonction au sein de la production manque.', 'advErr.werkzaam': '« Exerçant en tant que » manque.', 'advErr.bedrag': 'Le montant manque.',
    'advErr.bedragBad': 'Le montant doit être un nombre supérieur à 0.', 'advErr.iban': "L'IBAN manque.", 'advErr.ibanBad': "L'IBAN n'est pas valide.",
    'advHelp.1': 'Choisissez votre <b>statut</b> et complétez toutes vos <b>données</b>. Choisissez bien la bonne <b>production</b> : c’est elle qui détermine les destinataires de la convention.',
    'advHelp.2': 'Cliquez sur <b>Voir la convention complétée</b> et relisez-la.',
    'advHelp.3': 'Cochez la case pour <b>signer numériquement</b>. Si vous modifiez encore quelque chose ensuite, vous devez signer à nouveau.',
    'advHelp.4': 'Cliquez sur <b>Télécharger le PDF</b> et enregistrez la convention signée sur votre appareil.',
    'advHelp.5': 'Cliquez sur <b>Rédiger l’e-mail</b>. Les bons destinataires, l’objet et le texte sont déjà remplis. Ajoutez le PDF téléchargé en <b>pièce jointe</b> et envoyez l’e-mail.',
    'advHelp.note': '<b>Rédiger l’e-mail</b> ne fonctionne pas (p. ex. aucune application de messagerie configurée) ? Rédigez alors vous-même un e-mail aux adresses du <b>cadre vert</b> et joignez-y le PDF signé téléchargé. Royal Blood : kerremans.nina@gmail.com · Hormonen : gladys@lumiere.be · toujours en copie : melly@lumiere.be.'
  });

  /* ---------- Teksten van de overeenkomst (NL = Word-sjablonen; EN/FR = vertaling) ----------
     **…** = vet. Plaatshouders: {PROD} productie · {EUR} bedrag · {IBAN} IBAN aanvrager · {PIBAN} IBAN producent */
  const DOC = {
    nl: {
      title: { payroll: 'OVEREENKOMST TOT TOEKENNING VAN EEN PRODUCTIEVOORSCHOT – WERKNEMER', crew: 'OVEREENKOMST TOT TOEKENNING VAN EEN PRODUCTIEVOORSCHOT – TEWERKGESTELD VIA SBK', zelfstandig: 'OVEREENKOMST TOT TOEKENNING VAN EEN PRODUCTIEVOORSCHOT – ZELFSTANDIGE' },
      intro: 'In het kader van de productie met titel {PROD} (hierna de **“Productie”**) kent LUNANIME BV, met maatschappelijke zetel te Hof Ter Mere 28, 9000 Gent, ondernemingsnummer BE 0439.100.984 (hierna de **“Producent”**), aan:',
      f: { naam: 'Naam', naamZ: 'Naam / benaming', adres: 'Adres', kbo: 'Ondernemingsnummer', tewerk: 'Tewerkgesteld door', functie: 'Functie binnen de Productie', werkzaam: 'Werkzaam als' },
      place: 'Opgemaakt te Gent op {DATE}',
      prod: 'Voor de Producent', party: { payroll: 'Voor de Werknemer', crew: 'Voor het Crewlid', zelfstandig: 'Voor de Dienstverlener' },
      body(s) {
        const zf = s === 'zelfstandig', cr = s === 'crew';
        const R = { payroll: 'de Werknemer', crew: 'het Crewlid', zelfstandig: 'de Dienstverlener' }[s], Rc = R[0].toUpperCase() + R.slice(1);
        const term = { payroll: 'de **“Werknemer”**', crew: 'het **“Crewlid”**', zelfstandig: 'de **“Dienstverlener”**' }[s];
        return [
          `(hierna ${term}) een voorschot toe van **EUR {EUR} (het “Voorschot”)**, dat ${cr ? 'rechtstreeks ' : ''}wordt overgemaakt op rekeningnummer **${zf ? '' : 'IBAN: '}{IBAN}**.`,
          `${Rc} verbindt zich ertoe het Voorschot uitsluitend te gebruiken voor noodzakelijke uitgaven in het kader van de Productie die ${cr ? '' : 'contractueel '}ten laste vallen van de Producent.`,
          'Elke uitgave moet worden gestaafd door een kasticket, betalingsbewijs of factuur op naam van Lunanime BV, met vermelding van haar ondernemingsnummer.',
          `Voor zover redelijkerwijze mogelijk vraagt ${R} voorafgaandelijk het akkoord van de Producent of diens line producer voor de voorgenomen uitgaven.`,
          `Een aanzuivering kan uitsluitend plaatsvinden na voorafgaande goedkeuring door de Producent en op voorwaarde dat ${R} alle bewijsstukken van de reeds gemaakte uitgaven heeft bezorgd. Uitbetaling vindt maximaal 7 kalenderdagen na indiening bewijsstukken plaats.`,
          `Uiterlijk 7 kalenderdagen na afloop van de werkzaamheden voor de Productie bezorgt ${R} alle nog ontbrekende bewijsstukken aan de Producent. De Producent maakt binnen veertien (14) kalenderdagen na afloop van de werkzaamheden de eindafrekening op.`,
          `De eindafrekening wordt geacht door ${R} te zijn goedgekeurd indien deze niet binnen achtenveertig (48) uur na ontvangst${zf ? ' ervan' : ''} schriftelijk en gemotiveerd wordt betwist. Bij gebrek aan tijdige betwisting geldt de eindafrekening als definitief goedgekeurd.`,
          `Indien uit de goedgekeurde eindafrekening blijkt dat het ontvangen Voorschot hoger ligt dan de effectief gemaakte en door de Producent aanvaarde kosten, betaalt ${R} het verschil binnen zeven (7) kalenderdagen na ${zf ? 'ontvangst van de goedgekeurde eindafrekening' : 'goedkeuring van de eindafrekening'} ${cr ? 'rechtstreeks ' : ''}terug aan de Producent op rekeningnummer **IBAN: {PIBAN}** ${zf ? '(de “**Productierekening**”)' : '(de **“Productierekening”**)'}.`,
          `Indien ${R} nalaat de vereiste bewijsstukken tijdig te bezorgen of het niet-aangewende saldo niet tijdig terugbetaalt, is ${R} van rechtswege en zonder ingebrekestelling de wettelijke interest verschuldigd op de bedragen waarvoor geen afdoende bewijsstukken werden voorgelegd of die niet tijdig werden terugbetaald, vanaf het verstrijken van de toepasselijke termijn tot de datum van volledige betaling.`,
          ...(cr ? [] : [`Voor zover wettelijk toegestaan, behoudt de Producent zich het recht voor om elk niet-aangewend of niet-verantwoord gedeelte van het Voorschot te verrekenen met bedragen die de Producent aan ${R} verschuldigd is${zf ? '' : ', met inachtneming van de toepasselijke wettelijke beperkingen inzake loonbescherming'}.`])
        ];
      },
      ga: 'Gelezen en goedgekeurd', signedAt: 'Digitaal ondertekend op {d} om {t} ({tz})', page: 'Pagina {i} / {n}',
      fileBase: 'Overeenkomst productievoorschot'
    },
    en: {
      title: { payroll: 'AGREEMENT FOR THE GRANTING OF A PRODUCTION ADVANCE – EMPLOYEE', crew: 'AGREEMENT FOR THE GRANTING OF A PRODUCTION ADVANCE – EMPLOYED VIA AN SBK', zelfstandig: 'AGREEMENT FOR THE GRANTING OF A PRODUCTION ADVANCE – SELF-EMPLOYED' },
      intro: 'In the context of the production entitled {PROD} (hereinafter the **“Production”**), LUNANIME BV, with registered office at Hof Ter Mere 28, 9000 Gent, company number BE 0439.100.984 (hereinafter the **“Producer”**), grants to:',
      f: { naam: 'Name', naamZ: 'Name / company name', adres: 'Address', kbo: 'Company number', tewerk: 'Employed by', functie: 'Position within the Production', werkzaam: 'Working as' },
      place: 'Drawn up in Ghent on {DATE}',
      prod: 'For the Producer', party: { payroll: 'For the Employee', crew: 'For the Crew Member', zelfstandig: 'For the Service Provider' },
      body(s) {
        const zf = s === 'zelfstandig', cr = s === 'crew';
        const R = { payroll: 'the Employee', crew: 'the Crew Member', zelfstandig: 'the Service Provider' }[s], Rc = R[0].toUpperCase() + R.slice(1);
        const term = { payroll: 'the **“Employee”**', crew: 'the **“Crew Member”**', zelfstandig: 'the **“Service Provider”**' }[s];
        return [
          `(hereinafter ${term}) an advance of **EUR {EUR} (the “Advance”)**, which will be transferred ${cr ? 'directly ' : ''}to account number **${zf ? '' : 'IBAN: '}{IBAN}**.`,
          `${Rc} undertakes to use the Advance exclusively for necessary expenses in the context of the Production that are ${cr ? '' : 'contractually '}borne by the Producer.`,
          'Each expense must be supported by a till receipt, proof of payment or invoice in the name of Lunanime BV, stating its company number.',
          `Insofar as reasonably possible, ${R} shall request the prior approval of the Producer or its line producer for the intended expenses.`,
          `A top-up may only take place after prior approval by the Producer and on condition that ${R} has provided all supporting documents for the expenses already incurred. Payment takes place no later than 7 calendar days after the supporting documents have been submitted.`,
          `No later than 7 calendar days after completion of the work for the Production, ${R} shall provide all outstanding supporting documents to the Producer. The Producer shall draw up the final statement within fourteen (14) calendar days after completion of the work.`,
          `The final statement shall be deemed approved by ${R} if it is not disputed in writing, stating reasons, within forty-eight (48) hours of ${zf ? 'its ' : ''}receipt. In the absence of a timely dispute, the final statement shall be deemed definitively approved.`,
          `If the approved final statement shows that the Advance received exceeds the costs actually incurred and accepted by the Producer, ${R} shall repay the difference ${cr ? 'directly ' : ''}to the Producer within seven (7) calendar days after ${zf ? 'receipt of the approved final statement' : 'approval of the final statement'}, to account number **IBAN: {PIBAN}** ${zf ? '(the “**Production Account**”)' : '(the **“Production Account”**)'}.`,
          `If ${R} fails to provide the required supporting documents on time or fails to repay the unused balance on time, ${R} shall owe, by operation of law and without notice of default, the statutory interest on the amounts for which no adequate supporting documents were submitted or which were not repaid on time, from the expiry of the applicable term until the date of full payment.`,
          ...(cr ? [] : [`To the extent permitted by law, the Producer reserves the right to set off any unused or unjustified part of the Advance against amounts owed by the Producer to ${R}${zf ? '' : ', taking into account the applicable statutory restrictions on the protection of remuneration'}.`])
        ];
      },
      ga: 'Read and approved', signedAt: 'Digitally signed on {d} at {t} ({tz})', page: 'Page {i} / {n}',
      fileBase: 'Production advance agreement'
    },
    fr: {
      title: { payroll: "CONVENTION D'OCTROI D'UNE AVANCE DE PRODUCTION – TRAVAILLEUR", crew: "CONVENTION D'OCTROI D'UNE AVANCE DE PRODUCTION – OCCUPÉ VIA UN SBK", zelfstandig: "CONVENTION D'OCTROI D'UNE AVANCE DE PRODUCTION – INDÉPENDANT" },
      intro: 'Dans le cadre de la production intitulée {PROD} (ci-après la **« Production »**), LUNANIME BV, dont le siège social est établi Hof Ter Mere 28, 9000 Gent, numéro d’entreprise BE 0439.100.984 (ci-après le **« Producteur »**), accorde à :',
      f: { naam: 'Nom', naamZ: 'Nom / dénomination', adres: 'Adresse', kbo: 'Numéro d’entreprise', tewerk: 'Occupé par', functie: 'Fonction au sein de la Production', werkzaam: 'Exerçant en tant que' },
      place: 'Fait à Gand le {DATE}',
      prod: 'Pour le Producteur', party: { payroll: 'Pour le Travailleur', crew: 'Pour le Membre d’équipe', zelfstandig: 'Pour le Prestataire' },
      body(s) {
        const zf = s === 'zelfstandig', cr = s === 'crew';
        const N = { payroll: 'Travailleur', crew: 'Membre d’équipe', zelfstandig: 'Prestataire' }[s];
        const R = 'le ' + N, Rc = 'Le ' + N;
        return [
          `(ci-après le **« ${N} »**) une avance de **EUR {EUR} (l’« Avance »)**, qui est versée ${cr ? 'directement ' : ''}sur le numéro de compte **${zf ? '' : 'IBAN : '}{IBAN}**.`,
          `${Rc} s’engage à utiliser l’Avance exclusivement pour des dépenses nécessaires dans le cadre de la Production qui sont ${cr ? '' : 'contractuellement '}à charge du Producteur.`,
          'Chaque dépense doit être justifiée par un ticket de caisse, une preuve de paiement ou une facture au nom de Lunanime BV, mentionnant son numéro d’entreprise.',
          `Dans la mesure du raisonnablement possible, ${R} demande l’accord préalable du Producteur ou de son line producer pour les dépenses envisagées.`,
          `Une reconstitution ne peut avoir lieu qu’après approbation préalable du Producteur et à condition que ${R} ait remis tous les justificatifs des dépenses déjà effectuées. Le paiement intervient au plus tard 7 jours calendrier après la remise des justificatifs.`,
          `Au plus tard 7 jours calendrier après la fin des travaux pour la Production, ${R} remet au Producteur tous les justificatifs encore manquants. Le Producteur établit le décompte final dans les quatorze (14) jours calendrier suivant la fin des travaux.`,
          `Le décompte final est réputé approuvé par ${R} s’il n’est pas contesté par écrit et de manière motivée dans les quarante-huit (48) heures de sa réception. À défaut de contestation en temps utile, le décompte final est considéré comme définitivement approuvé.`,
          `S’il ressort du décompte final approuvé que l’Avance reçue est supérieure aux frais effectivement exposés et acceptés par le Producteur, ${R} rembourse la différence ${cr ? 'directement ' : ''}au Producteur dans les sept (7) jours calendrier suivant ${zf ? 'la réception du décompte final approuvé' : 'l’approbation du décompte final'}, sur le numéro de compte **IBAN : {PIBAN}** ${zf ? '(le « **Compte de production** »)' : '(le **« Compte de production »**)'}.`,
          `Si ${R} omet de remettre les justificatifs requis en temps utile ou de rembourser le solde non utilisé dans les délais, ${R} est redevable de plein droit et sans mise en demeure de l’intérêt légal sur les montants pour lesquels aucun justificatif suffisant n’a été présenté ou qui n’ont pas été remboursés à temps, à compter de l’expiration du délai applicable jusqu’à la date du paiement intégral.`,
          ...(cr ? [] : [`Dans la mesure où la loi le permet, le Producteur se réserve le droit de compenser toute partie non utilisée ou non justifiée de l’Avance avec les montants dont le Producteur est redevable envers ${R}${zf ? '' : ', dans le respect des limitations légales applicables en matière de protection de la rémunération'}.`])
        ];
      },
      ga: 'Lu et approuvé', signedAt: 'Signé numériquement le {d} à {t} ({tz})', page: 'Page {i} / {n}',
      fileBase: 'Convention avance de production'
    }
  };

  /* ---------- Toestand ---------- */
  const empty = () => ({ statuut: '', naam: '', adres: '', kbo: '', productie: '', tewerk: '', functie: '', bedrag: '', iban: '', signed: null });
  let adv = empty();
  let showErr = false, pdf = null; // pdf = { url, file, key }
  let timer = null;
  const persist = () => { clearTimeout(timer); timer = setTimeout(() => DB.put('kv', 'advance', JSON.parse(JSON.stringify(adv))).catch(() => { }), 200); };

  /* ---------- Controle ---------- */
  function kboCheck(s) {
    const raw = (s || '').trim(); if (!raw) return false;
    const be = /^be/i.test(raw) || /^[\d\s.\-]+$/.test(raw);
    if (!be) return raw.replace(/\s/g, '').length >= 5;            // buitenlands nummer: enkel aanwezigheid
    let d = raw.replace(/\D/g, ''); if (d.length === 9) d = '0' + d;
    if (!/^[01]\d{9}$/.test(d)) return false;
    return 97 - (parseInt(d.slice(0, 8), 10) % 97) === parseInt(d.slice(8), 10);
  }
  const fmtKbo = s => { let d = (s || '').replace(/\D/g, ''); if (d.length === 9) d = '0' + d; return `BE ${d.slice(0, 4)}.${d.slice(4, 7)}.${d.slice(7)}`; };
  function errors() {
    const a = adv, e = [], add = (k, f) => e.push({ k: 'advErr.' + k, f });
    if (!a.statuut) { add('statuut', 'a_statuut'); return e; }
    const zf = a.statuut === 'zelfstandig';
    if (!a.naam.trim()) add('naam', 'a_naam');
    if (!a.adres.trim()) add('adres', 'a_adres');
    if (zf) { if (!a.kbo.trim()) add('kbo', 'a_kbo'); else if (!kboCheck(a.kbo)) add('kboBad', 'a_kbo'); }
    if (!a.productie) add('productie', 'a_productie');
    if (a.statuut === 'crew' && !a.tewerk.trim()) add('tewerk', 'a_tewerk');   // enkel bij Crew
    if (!a.functie.trim()) add(zf ? 'werkzaam' : 'functie', 'a_functie');
    const b = parseNum(a.bedrag);
    if (b == null) add('bedrag', 'a_bedrag'); else if (isNaN(b) || b <= 0) add('bedragBad', 'a_bedrag');
    if (!a.iban.trim()) add('iban', 'a_iban'); else if (!ibanValid(a.iban)) add('ibanBad', 'a_iban');
    return e;
  }

  /* ---------- Documentmodel (gedeeld door voorbeeld en PDF) ---------- */
  const fmtAmount = (v, lang) => new Intl.NumberFormat(LOCALES[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v).replace(/[  ]/g, ' ');
  function tzLabel(d) { const o = -d.getTimezoneOffset(), s = o >= 0 ? '+' : '-', a = Math.abs(o); return `UTC${s}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`; }
  function parseRuns(str, vals) {
    // **vet** → runs; plaatshouders worden pas na het opsplitsen ingevuld (gebruikersinvoer kan dus geen opmaak breken)
    const runs = []; let bold = false;
    for (const part of str.split('**')) {
      if (part) part.split(/(\{[A-Z]+\})/).forEach(p => {
        if (!p) return;
        const m = /^\{([A-Z]+)\}$/.exec(p);
        if (m && m[1] in vals) { const v = vals[m[1]]; runs.push({ s: v || DOTS, b: bold, blank: !v }); }
        else runs.push({ s: p, b: bold });
      });
      bold = !bold;
    }
    return runs;
  }
  function model(lang) {
    const a = adv, D = DOC[lang], s = a.statuut, zf = s === 'zelfstandig';
    const b = parseNum(a.bedrag);
    const vals = {
      PROD: a.productie, EUR: (b != null && !isNaN(b) && b > 0) ? fmtAmount(b, lang) : '',
      IBAN: ibanValid(a.iban) ? fmtIban(a.iban) : a.iban.trim(), PIBAN: PRODUCTIES[a.productie] || '',
      DATE: a.signed ? fmtDate(a.signed.at.slice(0, 10)) : ''
    };
    const fields = zf
      ? [[D.f.naamZ, a.naam], [D.f.kbo, (kboCheck(a.kbo) && /^be|^[\d\s.\-]+$/i.test(a.kbo.trim())) ? fmtKbo(a.kbo) : a.kbo], [D.f.adres, a.adres], [D.f.werkzaam, a.functie]]
      : s === 'crew'
        ? [[D.f.naam, a.naam], [D.f.adres, a.adres], [D.f.tewerk, a.tewerk], [D.f.functie, a.functie]]
        : [[D.f.naam, a.naam], [D.f.adres, a.adres], [D.f.functie, a.functie]];   // Payroll: zoals het Word-sjabloon, zonder "Tewerkgesteld door"
    let sig = null;
    if (a.signed) {
      const d = new Date(a.signed.at);
      const time = d.toLocaleTimeString(LOCALES[lang], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      sig = { ga: D.ga, name: a.signed.name, stamp: D.signedAt.replace('{d}', fmtDate(a.signed.at.slice(0, 10))).replace('{t}', time).replace('{tz}', a.signed.tz || tzLabel(d)) };
    }
    return {
      lang, title: D.title[s],
      intro: parseRuns(D.intro, vals),
      fields: fields.map(([k, v]) => [k + (lang === 'fr' ? ' :' : ':'), (v || '').trim()]),
      body: D.body(s).map(p => parseRuns(p, vals)),
      place: parseRuns(D.place.replace('{DATE}', vals.DATE ? vals.DATE : DATE_DOTS), {}),
      prod: D.prod, party: D.party[s], sig, page: D.page
    };
  }

  /* ---------- HTML-voorbeeld ---------- */
  const runsHtml = runs => runs.map(r => { const x = esc(r.s); return r.blank ? `<span class="blank">${x}</span>` : r.b ? `<b>${x}</b>` : x; }).join('');
  function previewHtml(m, signed) {
    return `<div class="sheet" lang="${m.lang}">${signed ? '' : `<div class="wm">${esc(t('adv.wm'))}</div>`}
      <img class="doc-logo" src="${LOGO_URL}" alt="Lunanime">
      <h3>${esc(m.title)}</h3>
      <p>${runsHtml(m.intro)}</p>
      <div class="fld">${m.fields.map(([k, v]) => `<div><b>${esc(k)}</b> ${v ? esc(v) : `<span class="blank">${DOTS}${DOTS}</span>`}</div>`).join('')}</div>
      ${m.body.map(p => `<p>${runsHtml(p)}</p>`).join('')}
      <p style="margin-top:22px">${runsHtml(m.place)}</p>
      <div class="signs">
        <div><b>${esc(m.prod)}</b><div class="ln">${DOTS}</div></div>
        <div><b>${esc(m.party)}</b>${m.sig ? `<div style="margin-top:8px">${esc(m.sig.ga)}</div><div class="sig-name">${esc(m.sig.name)}</div><div class="stamp">${esc(m.sig.stamp)}</div>` : `<div class="ln">${DOTS}</div>`}</div>
      </div></div>`;
  }
  function openPreview() {
    const lang = adv.signed ? adv.signed.lang : LANG;
    const m = model(lang);
    $('docBarTitle').textContent = adv.signed ? t('adv.previewSigned') : t('adv.preview');
    $('docPaper').innerHTML = previewHtml(m, !!adv.signed);
    $('docModal').classList.add('open'); document.body.style.overflow = 'hidden';
    $('docPaper').scrollTop = 0; $('docClose').focus();
  }
  function closePreview() { $('docModal').classList.remove('open'); document.body.style.overflow = ''; }

  /* ---------- Handtekening als afbeelding (handgeschreven lettertype) ---------- */
  async function signatureImage(name) {
    try { await document.fonts.load('64px "Lunanime Sign"', name); } catch (e) { }
    const fs = 120, c = document.createElement('canvas'), ctx = c.getContext('2d');
    ctx.font = `${fs}px "Lunanime Sign", cursive`;
    const w = Math.ceil(ctx.measureText(name).width) + fs * 0.6;
    c.width = Math.min(4000, w); c.height = Math.ceil(fs * 1.5);
    ctx.font = `${fs}px "Lunanime Sign", cursive`; ctx.fillStyle = '#1b2a6b'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(name, fs * 0.2, fs * 1.08);
    return { bytes: new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()), w: c.width, h: c.height };
  }

  /* ---------- PDF (A4 staand, opmaak zoals het Word-sjabloon: Arial 11, marges 2,5 cm) ---------- */
  async function buildPdf() {
    const { PDFDocument, StandardFonts, rgb } = PDFLib;
    const m = model(adv.signed.lang);
    const doc = await PDFDocument.create();
    doc.setTitle(m.title); doc.setAuthor(adv.naam.trim()); doc.setSubject(`${adv.productie} – ${m.party}`);
    doc.setCreator(`Lunanime app v${APP_VERSION}`); doc.setProducer('pdf-lib'); doc.setLanguage(LOCALES[m.lang]);
    doc.setCreationDate(new Date(adv.signed.at)); doc.setModificationDate(new Date(adv.signed.at));
    const F = await doc.embedFont(StandardFonts.Helvetica), B = await doc.embedFont(StandardFonts.HelveticaBold);
    const INK = rgb(0, 0, 0), GREY = rgb(0.4, 0.4, 0.4);
    const okChar = new Map();
    const safe = s => { s = String(s ?? '').replace(/[    ]/g, ' ').replace(/[\r\n\t]+/g, ' '); let o = ''; for (const ch of s) { let ok = okChar.get(ch); if (ok === undefined) { try { F.encodeText(ch); ok = true; } catch (e) { ok = false; } okChar.set(ch, ok); } o += ok ? ch : '?'; } return o; };

    const W = 595.28, H = 841.89, M = 70.85, CW = W - 2 * M, FS = 11, LH = 15.2, PS = 9;
    let page, y; const pages = [];
    const newPage = () => { page = doc.addPage([W, H]); pages.push(page); y = H - M; };
    const ensure = h => { if (y - h < M) newPage(); };
    newPage();

    // woorden met (eventueel) gemengde opmaak
    const toWords = runs => {
      const words = []; let cur = [];
      const push = () => { if (cur.length) words.push(cur); cur = []; };
      for (const r of runs) {
        const font = r.b ? B : F, parts = safe(r.s).split(' ');
        parts.forEach((p, i) => { if (i > 0) push(); if (p) cur.push({ s: p, font }); });
      }
      push();
      return words.map(segs => ({ segs, w: segs.reduce((s, g) => s + g.font.widthOfTextAtSize(g.s, FS), 0) }));
    };
    const space = F.widthOfTextAtSize(' ', FS);
    const lineBreak = (words, maxW) => {
      const lines = []; let cur = [], w = 0;
      for (const wd of words) {
        const add = cur.length ? space + wd.w : wd.w;
        if (cur.length && w + add > maxW) { lines.push(cur); cur = [wd]; w = wd.w; } else { cur.push(wd); w += add; }
      }
      if (cur.length) lines.push(cur); return lines;
    };
    const drawLine = (ln, x0, justify, maxW) => {
      const total = ln.reduce((s, wd) => s + wd.w, 0);
      const gap = justify && ln.length > 1 ? (maxW - total) / (ln.length - 1) : space;
      let x = x0;
      for (const wd of ln) { for (const g of wd.segs) { page.drawText(g.s, { x, y: y - FS, size: FS, font: g.font, color: INK }); x += g.font.widthOfTextAtSize(g.s, FS); } x += gap; }
    };
    const para = (runs, { justify = true, after = PS } = {}) => {
      const lines = lineBreak(toWords(runs), CW);
      lines.forEach((ln, i) => { ensure(LH); drawLine(ln, M, justify && i < lines.length - 1, CW); y -= LH; });
      y -= after;
    };

    // logo Lunanime bovenaan, gecentreerd
    try {
      const logo = await doc.embedPng(await (await fetch(LOGO_URL)).arrayBuffer());
      const lh = 50, lw = logo.width * lh / logo.height;
      page.drawImage(logo, { x: (W - lw) / 2, y: y - lh, width: lw, height: lh });
      y -= lh + 22;
    } catch (e) { console.warn('logo', e); }

    // titel: vet, onderlijnd, gecentreerd
    for (const ln of lineBreak(toWords([{ s: m.title, b: true }]), CW)) {
      const tw = ln.reduce((s, wd) => s + wd.w, 0) + space * (ln.length - 1), x = (W - tw) / 2;
      drawLine(ln, x, false, CW); page.drawLine({ start: { x, y: y - FS - 1.6 }, end: { x: x + tw, y: y - FS - 1.6 }, thickness: 0.8, color: INK });
      y -= LH;
    }
    y -= 14;
    para(m.intro);
    m.fields.forEach(([k, v], i) => para([{ s: k, b: true }, { s: ' ' + (v || DOTS + DOTS), b: false }], { justify: false, after: i === m.fields.length - 1 ? PS : 1 }));
    m.body.forEach(p => para(p));
    y -= 10;

    // plaats/datum + handtekeningen samen houden
    const sigH = m.sig ? 150 : 110;
    ensure(LH + sigH);
    para(m.place, { justify: false, after: 16 });
    const colW = (CW - 30) / 2, xL = M, xR = M + colW + 30, top = y;
    page.drawText(safe(m.prod), { x: xL, y: top - FS, size: FS, font: B, color: INK });
    page.drawText(safe(m.party), { x: xR, y: top - FS, size: FS, font: B, color: INK });
    page.drawText(DOTS, { x: xL, y: top - FS - 62, size: FS, font: F, color: GREY });
    if (m.sig) {
      page.drawText(safe(m.sig.ga), { x: xR, y: top - FS - 20, size: FS, font: F, color: INK });
      const im = await signatureImage(m.sig.name), png = await doc.embedPng(im.bytes);
      const h = 44, w = Math.min(colW, im.w * h / im.h), hh = w * im.h / im.w;
      page.drawImage(png, { x: xR - 4, y: top - FS - 26 - hh, width: w, height: hh });
      const stampLines = lineBreak(toWords([{ s: m.sig.stamp }]).map(wd => ({ ...wd, w: wd.w * 8 / FS })), colW);
      let sy = top - FS - 34 - hh;
      for (const ln of stampLines) { page.drawText(ln.map(wd => wd.segs.map(g => g.s).join('')).join(' '), { x: xR, y: sy - 8, size: 8, font: F, color: GREY }); sy -= 10.5; }
    } else {
      page.drawText(DOTS, { x: xR, y: top - FS - 62, size: FS, font: F, color: GREY });
    }

    // paginanummers (zoals de voettekst van het sjabloon)
    pages.forEach((p, i) => {
      const s = safe(m.page.replace('{i}', i + 1).replace('{n}', pages.length));
      p.drawText(s, { x: (W - F.widthOfTextAtSize(s, 8)) / 2, y: 36, size: 8, font: F, color: GREY });
    });
    return doc.save();
  }
  const fileName = () => {
    const D = DOC[adv.signed.lang];
    return `${D.fileBase} - ${adv.productie} - ${adv.naam.trim()} - ${fmtDate(adv.signed.at.slice(0, 10)).replace(/\//g, '-')}.pdf`.replace(/[\\/:*?"<>|]/g, '');
  };
  async function ensurePdf() {
    if (!adv.signed) return;
    const key = JSON.stringify(adv);
    if (pdf && pdf.key === key) return;
    $('advMsg').textContent = t('adv.busy'); $('advResult').classList.remove('hidden');
    ['advDownload', 'advOpen', 'advMail'].forEach(id => $(id).classList.add('hidden')); $('advShare').classList.add('hidden');
    try {
      const bytes = await buildPdf();
      if (JSON.stringify(adv) !== key) return;               // intussen gewijzigd
      const name = fileName(), blob = new Blob([bytes], { type: 'application/pdf' });
      if (pdf) URL.revokeObjectURL(pdf.url);
      pdf = { url: URL.createObjectURL(blob), file: new File([blob], name, { type: 'application/pdf' }), key };
      $('advDownload').href = pdf.url; $('advDownload').download = name; $('advOpen').href = pdf.url;
      ['advDownload', 'advOpen', 'advMail'].forEach(id => $(id).classList.remove('hidden'));
      $('advShare').classList.toggle('hidden', !(navigator.canShare && navigator.canShare({ files: [pdf.file] })));
      $('advMsg').innerHTML = `<b>${esc(t('adv.ready'))}</b> ${esc(name)}`;
    } catch (err) {
      console.error(err);
      $('advMsg').innerHTML = `<span style="color:var(--err)">${esc(t('pdf.fail'))} ${esc(err.message || err)}</span>`;
    }
  }

  /* ---------- Scherm ---------- */
  const FIELDS = { statuut: 'a_statuut', naam: 'a_naam', adres: 'a_adres', kbo: 'a_kbo', productie: 'a_productie', tewerk: 'a_tewerk', functie: 'a_functie', bedrag: 'a_bedrag', iban: 'a_iban' };
  function fillSelects() {
    $('a_statuut').innerHTML = `<option value="">${esc(t('sel.statuut'))}</option>` + STATUTEN.map(s => `<option value="${s}"${adv.statuut === s ? ' selected' : ''}>${esc(t('st.' + s))}</option>`).join('');
    $('a_productie').innerHTML = `<option value="">${esc(t('sel.productie'))}</option>` + Object.keys(PRODUCTIES).map(p => `<option value="${esc(p)}"${adv.productie === p ? ' selected' : ''}>${esc(p)}</option>`).join('');
  }
  function render() {
    const s = adv.statuut, zf = s === 'zelfstandig';
    $('advDataCard').classList.toggle('hidden', !s);
    $('advSignCard').classList.toggle('hidden', !s);
    $('w_a_kbo').classList.toggle('hidden', !zf);
    $('w_a_tewerk').classList.toggle('hidden', s !== 'crew');
    $('l_a_naam').textContent = zf ? t('adv.naamZ') : t('adv.naam');
    $('l_a_functie').textContent = zf ? t('adv.werkzaam') : t('adv.functie');
    $('a_bedrag').placeholder = LANG === 'en' ? '0.00' : '0,00';
    $('a_prodIban').textContent = PRODUCTIES[adv.productie] || '–';
    // live meldingen bij IBAN en ondernemingsnummer
    const ib = adv.iban.trim(), ibBad = !!ib && !ibanValid(ib);
    $('a_iban_msg').textContent = ibBad ? t('hdr.ibanBad') : '';
    const kb = adv.kbo.trim(), kbBad = zf && !!kb && !kboCheck(kb);
    $('a_kbo_msg').textContent = kbBad ? t('adv.kboBadMsg') : '';
    const e = errors();
    const shown = showErr ? e : [];
    for (const id of Object.values(FIELDS)) $(id).classList.toggle('bad', shown.some(x => x.f === id) || (id === 'a_iban' && ibBad) || (id === 'a_kbo' && kbBad));
    $('a_errors').innerHTML = shown.length ? `<ul><li><b>${esc(t('adv.fixFirst'))}</b></li>${shown.map(x => `<li>${esc(t(x.k))}</li>`).join('')}</ul>` : '';
    const st = $('advStatus'); st.textContent = e.length ? t('st.todo') : t('st.ok'); st.className = 'pill ' + (e.length ? '' : 'ok');
    // ondertekening
    const signed = !!adv.signed;
    $('a_agree').checked = signed;
    $('agreeBox').classList.toggle('on', signed);
    $('agreeBox').classList.toggle('disabled', !signed && e.length > 0);
    const ss = $('advSignStatus'); ss.textContent = signed ? t('adv.signed') : t('adv.unsigned'); ss.className = 'pill ' + (signed ? 'ok' : 'warn');
    $('advDocName').textContent = s ? DOC[signed ? adv.signed.lang : LANG].title[s] : '';
    $('btnAdvPreview').querySelector('span').textContent = signed ? t('adv.previewSigned') : t('adv.preview');
    $('sigBox').classList.toggle('hidden', !signed);
    if (signed) {
      const m = model(adv.signed.lang);
      $('sigGa').textContent = m.sig.ga; $('sigName').textContent = m.sig.name; $('sigTime').textContent = m.sig.stamp;
      setMail(); ensurePdf();
    } else {
      $('advResult').classList.add('hidden');
    }
  }
  function setMail() {
    const to = MAIL_TO[adv.productie] || '', b = parseNum(adv.bedrag);
    const subj = `${DOC[LANG].fileBase} – ${adv.productie} – ${adv.naam.trim()}`;
    const body = t('adv.mailBody', { prod: adv.productie, eur: (b != null && !isNaN(b)) ? fmtAmount(b, LANG) : '', naam: adv.naam.trim() });
    $('advMail').href = `mailto:${to}?cc=${encodeURIComponent(MAIL_CC)}&subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    const a = x => `<a href="mailto:${x}">${esc(x)}</a>`;
    $('advMailNote').innerHTML = t('adv.mailNote', { to: a(to), cc: a(MAIL_CC) });
  }
  function unsignIfNeeded() {
    if (!adv.signed) return;
    adv.signed = null; toast(t('adv.unsignedToast'), 4000);
  }
  function bind() {
    for (const [k, id] of Object.entries(FIELDS)) {
      const el = $(id);
      if (el.tagName !== 'SELECT') el.value = adv[k] || '';
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
        adv[k] = el.value; unsignIfNeeded(); persist(); render();
      });
    }
    $('a_iban').addEventListener('blur', () => { if (ibanValid(adv.iban) && fmtIban(adv.iban) !== adv.iban) { const was = adv.signed; adv.iban = fmtIban(adv.iban); $('a_iban').value = adv.iban; adv.signed = was; persist(); } });
    $('a_kbo').addEventListener('blur', () => { if (/^be|^[\d\s.\-]+$/i.test(adv.kbo.trim()) && kboCheck(adv.kbo) && fmtKbo(adv.kbo) !== adv.kbo) { const was = adv.signed; adv.kbo = fmtKbo(adv.kbo); $('a_kbo').value = adv.kbo; adv.signed = was; persist(); } });
    $('a_agree').addEventListener('change', () => {
      if ($('a_agree').checked) {
        const e = errors();
        if (e.length) { $('a_agree').checked = false; showErr = true; render(); $('a_errors').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        const now = new Date();
        adv.signed = { at: now.toISOString(), lang: LANG, tz: tzLabel(now), name: adv.naam.trim(), statuut: adv.statuut };
      } else adv.signed = null;
      persist(); render();
    });
    $('btnAdvPreview').addEventListener('click', openPreview);
    $('docClose').addEventListener('click', closePreview);
    $('docModal').addEventListener('click', e => { if (e.target === $('docModal')) closePreview(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('docModal').classList.contains('open')) closePreview(); });
    $('advShare').addEventListener('click', async () => { try { await navigator.share({ files: [pdf.file], title: pdf.file.name }); } catch (e) { } });
    $('btnAdvReset').addEventListener('click', () => {
      if (!confirm(t('adv.confirmReset'))) return;
      adv = { ...adv, productie: '', bedrag: '', signed: null }; showErr = false;
      $('a_bedrag').value = ''; fillSelects(); persist(); render(); window.scrollTo(0, 0);
    });
  }

  window.ADV = {
    async init() {
      const saved = await DB.get('kv', 'advance').catch(() => null);
      if (saved) adv = { ...empty(), ...saved };
      // eerste keer: naam en IBAN overnemen van de onkostennota
      if (!adv.naam && state.header.naam) adv.naam = state.header.naam;
      if (!adv.iban && state.header.iban) adv.iban = state.header.iban;
      fillSelects(); bind(); render();
      langHooks.push(() => { fillSelects(); render(); if ($('docModal').classList.contains('open')) openPreview(); });
    },
    _state: () => adv
  };
})();
