<script lang="ts">
  import { applyDocument, t, tn, type Key } from "./lib/i18n/index.svelte";
  import { onMount, untrack } from "svelte";
  import { entryCurrency, loadRates } from "./lib/currency.svelte";
  import { access, app, calc, addItem, discardDetails, resetting, resumeScroll, setDetailed, goHome, pristine } from "./lib/store.svelte";
  import { saveView } from "./lib/resume";
  import { isDetailed } from "./lib/model";
  import SimpleCard from "./lib/ui/SimpleCard.svelte";
  import { cloud } from "./lib/cloud/cloud.svelte";
  import LoginDialog from "./lib/ui/LoginDialog.svelte";
  import WhoAmI from "./lib/ui/WhoAmI.svelte";
  import { whoAsk } from "./lib/polls.svelte";
  import GuestNote from "./lib/ui/GuestNote.svelte";
  import { cloudTrip } from "./lib/cloud/cloud.svelte";
  import { claimable } from "./lib/claims";
  import { eur } from "./lib/calc";
  import { CHAPTERS, CAT_CHAPTERS, PKG, PLAN, SPLIT } from "./lib/chapters";
  import { activePkgs, pkgItems, visibleChapters } from "./lib/chapterVis";
  import { shown } from "./lib/chapterVis.svelte";
  import PackageCard from "./lib/ui/PackageCard.svelte";
  import DayPlan from "./lib/ui/DayPlan.svelte";
  import { dayRange } from "./lib/itinerary";
  import { initScroll } from "./lib/scroll.svelte";
  import { dayShort, nights } from "./lib/format";
  import Sprite from "./lib/ui/Sprite.svelte";
  import Ambience from "./lib/ui/Ambience.svelte";
  import TopNav from "./lib/ui/TopNav.svelte";
  import Hero from "./lib/ui/Hero.svelte";
  import Chapter from "./lib/ui/Chapter.svelte";
  import TravelersCard from "./lib/ui/TravelersCard.svelte";
  import TogetherCard from "./lib/ui/TogetherCard.svelte";
  import ItemCard from "./lib/ui/ItemCard.svelte";
  import TicketAside from "./lib/ui/TicketAside.svelte";
  import Dock from "./lib/ui/Dock.svelte";
  import MobileBar from "./lib/ui/MobileBar.svelte";
  import { attachPager, initMobile, mob } from "./lib/mobile.svelte";
  import { reveal } from "./lib/ui/reveal";
  import PresencePlan from "./lib/ui/PresencePlan.svelte";
  import TripTimeline from "./lib/ui/TripTimeline.svelte";
  import Split from "./lib/ui/Split.svelte";
  import Home from "./lib/ui/Home.svelte";
  import PackageDialog from "./lib/ui/PackageDialog.svelte";
  import ImportDialog from "./lib/ui/ImportDialog.svelte";
  import { openImport } from "./lib/import/open.svelte";
  import CruiseDialog from "./lib/ui/CruiseDialog.svelte";
  import { cruiseDlg, openCruise } from "./lib/cruises/open.svelte";
  import { shareIn, takeShared } from "./lib/import/share.svelte";
  import CompareView from "./lib/ui/CompareView.svelte";
  import AppFooter from "./lib/ui/AppFooter.svelte";
  import AgentChat from "./lib/ui/AgentChat.svelte";
  import GroupChat from "./lib/ui/GroupChat.svelte";
  import BugButton from "./lib/ui/BugButton.svelte";
  import PriceCheck from "./lib/ui/PriceCheck.svelte";
  import AskDialog from "./lib/ui/AskDialog.svelte";
  import { hideFabsOnScroll } from "./lib/ui/fabs";
  import { ask } from "./lib/ui/ask.svelte";
  import BrokerGate from "./lib/ui/BrokerGate.svelte";
  import TermsGate from "./lib/ui/TermsGate.svelte";
  import { hasPending, takePending, termsAccepted } from "./lib/terms";
  import SetupWizard from "./lib/ui/SetupWizard.svelte";
  import { autoAllowed, setupWizard } from "./lib/setup/app.svelte";
  import { shouldAutoStart } from "./lib/setup/setup";
  import { dir, dirReady } from "./lib/directory.svelte";
  import UsagePanel from "./lib/ui/UsagePanel.svelte";
  import ConnectDialog from "./lib/ui/ConnectDialog.svelte";
  import ConsentDialog from "./lib/ui/ConsentDialog.svelte";
  import MyDataDialog from "./lib/ui/MyDataDialog.svelte";
  import { myData } from "./lib/mydata.svelte";
  import { connect, consent, readConsent } from "./lib/connector/app.svelte";
  import { admin } from "./lib/admin/app.svelte";
  import { FLIGHTS_URL } from "./lib/flights/app";
  import FlightSearch from "./lib/ui/FlightSearch.svelte";
  import CamperPanel from "./lib/ui/CamperPanel.svelte";
  import RoadCosts from "./lib/ui/RoadCosts.svelte";
  import StaySearch from "./lib/ui/StaySearch.svelte";
  import EventPlanner from "./lib/ui/EventPlanner.svelte";
  import { eventPlanner } from "./lib/event/open.svelte";
  import FoodCard from "./lib/ui/FoodCard.svelte";
  import SouvenirCard from "./lib/ui/SouvenirCard.svelte";
  import LocalCard from "./lib/ui/LocalCard.svelte";
  import TripMap from "./lib/ui/TripMap.svelte";
  import GroundOptions from "./lib/ui/GroundOptions.svelte";
  import TransferOptions from "./lib/ui/TransferOptions.svelte";
  import PartnerLinks from "./lib/ui/PartnerLinks.svelte";
  import Important from "./lib/ui/Important.svelte";
  import { partnersOf, sponsoredAny } from "./lib/partners";
  import { partner } from "./lib/partnerState.svelte";
  import { openPrivStay, openStaySearch, privStay, staySearch } from "./lib/stays/open.svelte";
  import PrivateStay from "./lib/ui/PrivateStay.svelte";
  import { flightSearch, openFlightSearch } from "./lib/flights/open.svelte";
  import { withoutTravel } from "./lib/flights/app";
  import ExploreDialog from "./lib/ui/ExploreDialog.svelte";
  import { explore, openExplore } from "./lib/activities/open.svelte";
  import { openEventPlanner } from "./lib/event/open.svelte";
  import { eventWindow } from "./lib/activities/window";
  import { carItem, carPerDay, carWindow, insuranceItem } from "./lib/extras";
  import { airportOf, ccOf } from "./lib/geo/places";
  import { showItem, toCamper } from "./lib/ui/showItem";
  import { newCruise } from "./lib/cruise";
  import { stationName } from "./lib/stays/stationName";
  import { airportData, ensureAirports, ensureGeo, geo } from "./lib/geo/geo.svelte";
  import { applyPlanLink } from "./lib/planApp";
  import { applyInfoLink, infoDialog } from "./lib/info/app.svelte";
  import { install } from "./lib/install.svelte";

  let sheet = $state(false);

  // Konto einrichten (#160, #330): erst ausprobieren; nach der Anmeldung einmal je Konto, sobald dessen Stand da ist
  let setupChecked = "";
  // Chat-App möchte sich verbinden (OAuth, #590): ?verbinden=…
  readConsent();
  // AGB: Zustimmung aus dem Anmeldefenster ins Konto; ohne Zustimmung zur aktuellen Fassung erst zustimmen (TermsGate)
  $effect(() => { if (cloud.user && dirReady() && !termsAccepted(dir) && !resetting()) takePending(dir); });
  const needTerms = $derived(!!cloud.user && dirReady() && !termsAccepted(dir) && !hasPending() && !resetting());
  $effect(() => {
    const u = cloud.user?.uid;
    // nicht über der Zustimmung für eine Chat-App
    if (!u || setupChecked === u || !dirReady() || !cloud.fresh || needTerms || consent.info) return;
    setupChecked = u;
    if (autoAllowed() && shouldAutoStart(dir, !!cloud.user)) setupWizard.open = true;
  });
  // Karte der Reise, aufgeklappt im Kapitel Unterkunft oder Erlebnisse
  let mapOpen = $state<"stay" | "attractions" | null>(null);
  // Pauschalreise eintragen (#188), aus den Kapiteln Flug und Unterkunft
  let pkgOpen = $state(false);
  // sichtbare Kapitel (#618): Gesamtpaket statt Abheben und Unterkunft, Abheben ohne Flug ausgeblendet
  const pkgIds = $derived(activePkgs(app.trip));
  const inPkg = $derived(pkgItems(app.trip));
  const vis = $derived(visibleChapters(app.trip));
  $effect(() => { shown.keys = vis.map(c => c.k); });
  const num = (k: string) => vis.findIndex(c => c.k === k) + 1;
  const netOf = (ids: Iterable<string>) => { let s = 0; for (const id of ids) s += calc.T.items[id]?.net || 0; return s; };
  // Handy (#530): main ist der Pager mit einer Seite je Kapitel
  let mainEl = $state<HTMLElement>();
  $effect(() => { if (mob.on && mainEl) { const id = app.trip.id; return untrack(() => attachPager(mainEl!, id)); } });

  // Tageskurse für die Anzeige in anderer Währung und für Preise in Fremdwährung (einmal am Tag)
  onMount(() => { void loadRates(); });
  // Handy (#663): schwebende Knöpfe beim Herunterscrollen ausblenden
  onMount(() => hideFabsOnScroll());
  // Link von einer Inhaltsseite (?ziel=…&idee=…): neue Reise mit Ziel, Gruppe und den Kosten der Reiseidee
  onMount(() => { void applyPlanLink(); });
  // …/?info öffnet „Neues & Ausblick“
  onMount(applyInfoLink);
  // Teilen-Menü (?share=1, #457): Startseite mit „Neue Reise → Importieren“
  // Teilen-Menü (#616): in die zuletzt geöffnete Reise, sonst (keine Reise, nur ansehen) wie bisher „Neue Reise → Importieren“
  onMount(() => { void takeShared().then(ok => {
    if (!ok) return;
    const sh = shareIn.v;
    if (sh && !pristine(app.trip) && access.role !== "viewer" && cloud.configured) { shareIn.v = null; openImport("all", undefined, sh); }
    else goHome();
  }); });
  onMount(() => {
    try { const th = localStorage.getItem("rk-theme"); if (th) document.documentElement.dataset.theme = th; } catch {}
    applyDocument();
    const off = initScroll();
    const offMob = initMobile();
    // nach einem Neuladen an die gemerkte Stelle der Reise zurück; Scrollstand dabei laufend merken
    if (resumeScroll.y) { const y = resumeScroll.y; resumeScroll.y = 0; requestAnimationFrame(() => scrollTo({ top: y })); }
    let st: ReturnType<typeof setTimeout> | undefined;
    const keep = () => { st ??= setTimeout(() => { st = undefined; if (!app.home) saveView({ id: app.trip.id, y: scrollY }); }, 300); };
    addEventListener("scroll", keep, { passive: true });
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { app.editing = null; sheet = false; } };
    // Klick außerhalb des offenen Postens schließt ihn (auch auf den Plan, der sonst ausgegraut bliebe)
    const outside = (e: MouseEvent) => { if (app.editing && !(e.target as HTMLElement).closest(".card:not(.plan-card), .add, .cr-open, .mode, .modal-bg")) app.editing = null; };
    addEventListener("keydown", esc);
    addEventListener("click", outside);
    return () => { off(); offMob(); clearTimeout(st); removeEventListener("scroll", keep); removeEventListener("keydown", esc); removeEventListener("click", outside); };
  });

  $effect(() => { document.body.classList.toggle("editing", !!app.editing); });

  const households = $derived(Object.keys(calc.T.byHousehold).length);
  const nn = $derived(nights(app.trip.from, app.trip.to));
  // Ort und Zeitraum für Events vor Ort (aus der Reise oder den Flügen)
  // aufgeklappte Suchen gehören zur Reise, in der sie geöffnet wurden: beim Wechsel der Reise zuklappen
  let searchTrip = app.trip.id;
  $effect(() => {
    const id = app.trip.id;
    if (id === searchTrip) return;
    searchTrip = id;
    flightSearch.open = false; staySearch.open = false; privStay.open = false; explore.open = false; mapOpen = null;
  });

  // Mietwagen und Reiseversicherung als Richtwert-Posten
  // Mietwagen-Richtwert pro Tag und Auto: Preisniveau des Ziellandes (Reise, sonst Land des Ankunftsflughafens)
  const carDay = $derived.by(() => {
    void geo.world.length;
    const w = carWindow(app.trip);
    const cc = ccOf(geo, app.trip.country) || (w && "ap" in w && w.ap ? airportOf(geo, w.ap)?.cc : undefined);
    return carPerDay(geo.world.find(x => x.k === cc)?.pli);
  });
  async function addCar() {
    await ensureGeo(app.trip).catch(() => {});
    const w = carWindow(app.trip) || { pick: "", drop: "", days: Math.max(1, nn || 1) };
    setDetailed("transport", true);
    const it = carItem(w, carDay);
    app.trip.items.push(it);
    showItem(it.id);
  }
  // Kreuzfahrt (#516): Posten im Kapitel Unterkunft, gleich zum Bearbeiten offen
  function addCruise() {
    setDetailed("stay", true);
    const it = newCruise(app.trip, entryCurrency());
    app.trip.items.push(it);
    app.editing = it.id;
    showItem(it.id);
  }
  function addInsurance() {
    const T = calc.T;
    const cost = (T.byCat.flights || 0) + (T.byCat.stay || 0) + (T.byCat.transport || 0) + (T.byCat.attractions || 0);
    setDetailed("misc", true);
    const it = insuranceItem(cost, T.active || app.trip.travelers.length);
    app.trip.items.push(it);
    showItem(it.id);
  }
  // Gruppe aus Einzelnen (jede Person ein eigener Haushalt): „15 Personen“ statt „15 Familien“
  const hhLabel = $derived(households > 1 && households === calc.T.active ? tn("n.persons", households) : tn("n.families", households));
  const evWin = $derived(eventWindow(app.trip, ap => stationName(geo, airportData, ap)));
  $effect(() => { if (!app.trip.place && app.trip.items.some(i => i.cat === "flights")) void ensureAirports(); });
  // „Wer bist du?“ (#435): beigetreten (nicht Besitzer), noch keine Zuordnung, es gibt eine wählbare Person; „Später“ je Reise gemerkt
  const WHO_KEY = "rk2-who-later";
  let whoLater = $state<string[]>((() => { try { return JSON.parse(localStorage.getItem(WHO_KEY) || "[]"); } catch { return []; } })());
  const whoCt = $derived(cloudTrip(app.trip.id));
  const showWho = $derived(!app.home && !!cloud.user && !!whoCt && whoCt.owner !== cloud.user.uid && !!cloud.loaded[app.trip.id]
    && !whoCt.claims[cloud.user.uid] && !whoLater.includes(app.trip.id) && claimable(app.trip, whoCt.claims, cloud.user.uid).length > 0);
  function whoClose() {
    // von Hand geöffnet (Abstimmung, #432): „Später“ nicht merken
    if (whoAsk.open) { whoAsk.open = false; return; }
    if (whoCt && cloud.user && !whoCt.claims[cloud.user.uid]) { whoLater = [...whoLater, app.trip.id]; try { localStorage.setItem(WHO_KEY, JSON.stringify(whoLater)); } catch {} }
  }
</script>

<Sprite />
<Ambience />
<GuestNote />
<AskDialog />
{#if app.home && app.compare}
<CompareView />
{:else if app.home}
<Home />
{:else}
<TopNav />
{#if !mob.on}<Hero />{/if}

<div class="wrap">
  <main bind:this={mainEl} class:pager={mob.on}>
    {#if mob.on}
      <!-- Handy (#530): erste Seite des Pagers ist die Übersicht der Reise -->
      <section class="chapter pg-hero" class:on={mob.page === "hero"} data-ch="hero"><Hero /><TripTimeline />{#if app.trip.catalog}<PriceCheck />{/if}</section>
    {:else}
      <TripTimeline />
      <!-- aus dem Katalog übernommen (#652): Preise prüfen -->
      {#if app.trip.catalog}<PriceCheck />{/if}
    {/if}
    <!-- Soloreise (#717): ohne „Wer fährt mit“, bis „+ Mitreisende“ -->
    {#if vis.some(v => v.k === "trav")}
    <Chapter ch={CHAPTERS[0]} n={1} sum={String(calc.T.active)} sub="{calc.T.active < app.trip.travelers.length ? t('app.ofTotal', { n: app.trip.travelers.length }) + ' · ' : ''}{households > 1 && households === calc.T.active ? "" : hhLabel}">
      <article class="card" use:reveal><TravelersCard /></article>
      <!-- gemeinsam planen (#173): Termin finden, abstimmen -->
      {#if app.trip.travelers.length > 1}<article class="card tg-card" id="together" use:reveal><TogetherCard /></article>{/if}
    </Chapter>
    {/if}

    <!-- Gesamtpaket (#618): statt „Abheben“ und „Unterkunft“, Pakete mit ihren Teilen, darunter Ergänzungen -->
    {#if pkgIds.length}
      {@const extras = app.trip.items.filter(x => (x.cat === "flights" || x.cat === "stay") && !inPkg.has(x.id))}
      <Chapter ch={PKG} n={num("pkg")} sum={eur(netOf([...inPkg, ...extras.map(x => x.id)]))} sub={PKG.sub}>
        {#if !access.readonly}
          <div class="search-row">
            <button class="btn pkg-add-flight" onclick={() => openFlightSearch()}>✈ {t("pkg.addFlight")}</button>
            <button class="btn pkg-add-stay" onclick={() => openStaySearch()}>🛏 {t("pkg.addStay")}</button>
            <button class="btn pkg-open" onclick={() => (pkgOpen = true)}>📦 {t("pkg.addPkg")}</button>
            {#if cloud.configured}<button class="btn imp-open" onclick={() => openImport("all")}>📥 {t("imp.title.all")}</button>{/if}
          </div>
        {/if}
        {#each pkgIds as id (id)}<PackageCard {id} />{/each}
        {#if extras.length}
          <h3 class="pkg-extras">{t("pkg.extras")} <small class="muted">{t("pkg.extrasHint")}</small></h3>
          {#each extras as item (item.id)}<ItemCard {item} icon={item.cat === "flights" ? "plane" : "bed"} />{/each}
        {/if}
        {#if app.trip.items.some(x => x.cat === "stay")}<article class="card plan-card" use:reveal><PresencePlan /></article>{/if}
      </Chapter>
    {/if}

    {#each CAT_CHAPTERS.filter(c => vis.some(v => v.k === c.k)) as ch (ch.k)}
      {@const items = app.trip.items.filter(x => x.cat === ch.k && !inPkg.has(x.id))}
      {@const det = isDetailed(app.trip, ch.k)}
      <Chapter {ch} n={num(ch.k)} sum={eur(calc.T.byCat[ch.k] - netOf([...inPkg].filter(id => app.trip.items.find(x => x.id === id)?.cat === ch.k)))} sub={ch.k === "stay" && nn && det ? tn("n.nights", nn) : ch.sub}
        onadd={access.readonly || !det ? undefined : () => addItem(ch.k)}
        onreset={items.length ? async () => { if (await ask(t("app.confirmReset", { n: items.length, label: ch.label }), { ok: t("ask.delete") })) discardDetails(ch.k); } : undefined}
        mode={det ? "detail" : "simple"} onmode={access.readonly ? undefined : on => setDetailed(ch.k, on, true)}>
        {#if ch.k === "flights" && !access.readonly}
          <div class="search-row"><button class="btn primary fs-open" onclick={() => openFlightSearch()}>✈ {t("fs.open")}</button>
            <button class="btn pkg-open" onclick={() => (pkgOpen = true)}>📦 {t("pkg.btn")}</button>
            {#if cloud.configured}<button class="btn imp-open" onclick={() => openImport("flights")}>📥 {t("imp.title.flights")}</button>{/if}
            <!-- ohne Flug (#618): Kapitel ausblenden, „Flug hinzufügen“ im Transport bringt es zurück -->
            {#if !items.some(x => !x.auto) && !app.trip.simple?.flights}<button class="linkbtn fl-none" onclick={() => (app.trip.chapters = { ...(app.trip.chapters || {}), flights: false })}>{t("fl.notNeeded")}</button>{/if}</div>
          {@const miss = withoutTravel(app.trip)}
          {#if miss.length}
            <p class="search-row miss-travel">⚠ {t("fl.missing", { who: miss.slice(0, 6).map(x => x.name).join(", ") + (miss.length > 6 ? ` +${miss.length - 6}` : "") })}
              <button class="linkbtn miss-search" onclick={() => openFlightSearch({ ids: miss.map(x => x.id) })}>✈ {t("fl.searchMissing")}</button></p>
          {/if}
        {:else if ch.k === "attractions"}
          {@const aq = { place: evWin.city, from: evWin.from, to: evWin.to }}
          <!-- Gut zu wissen: Früh buchen (Kontingente) und besondere Orte; Bestimmungen stehen in der Bubble oben -->
          <Important tips />
          {#if app.trip.event}
            {@const ev = app.trip.event}
            <p class="search-row att-event">🎟 <b>{ev.name}</b> <span class="muted small">{[`${dayShort(ev.start.slice(0, 10))} ${ev.start.slice(11, 16)}`, ev.venue].filter(Boolean).join(" · ")}</span></p>
          {/if}
          {#if !access.readonly}
            <!-- Reise zu einem Event (wie oben in der Reise) auch hier; Events und Touren am Ziel, sobald es eines gibt -->
            <div class="search-row">
              {#if evWin.city && FLIGHTS_URL}<button class="btn primary xp-open-tours" onclick={() => openExplore("tours")}>🎡 {t("xp.tours")}</button>{/if}
              {#if evWin.city && FLIGHTS_URL}<button class="btn xp-open" onclick={() => openExplore("events")}>🎟 {t("xp.events")}</button>{/if}
              <button class="btn att-ev" class:primary={!evWin.city} onclick={openEventPlanner}>🏟 {app.trip.event ? t("ev.change") : t("ev.btn")}</button>
              {#if cloud.configured}<button class="btn imp-open" onclick={() => openImport("attractions")}>📥 {t("imp.title.attractions")}</button>{/if}
              <button class="btn tm-open" aria-expanded={mapOpen === "attractions"} onclick={() => (mapOpen = mapOpen === "attractions" ? null : "attractions")}>🗺 {t("tmap.open")}</button>
            </div>
            {#if mapOpen === "attractions"}<TripMap onclose={() => (mapOpen = null)} />{/if}
            <!-- Events und Touren klappen hier im Kapitel auf -->
            {#if explore.open}<ExploreDialog inline onclose={() => (explore.open = false)} />{/if}
          {/if}
          <p class="search-row muted small fs-direct">
            {#if evWin.city}{t("att.find", { place: evWin.city })} <PartnerLinks ids={partnersOf("activity")} q={aq} />
            {:else}{t("att.noPlace")}{/if}
          </p>
          {#if evWin.city && sponsoredAny(partnersOf("activity"), aq, partner.on)}<p class="muted small">* {t("fs.partnerNote")}</p>{/if}
        {:else if ch.k === "transport"}
          <!-- Mietwagen: Richtwert-Posten aus den Flugzeiten, dazu Vergleich mit Ort und Zeiten -->
          {@const cw = carWindow(app.trip)}
          <!-- Anreise mit dem Auto ins Ausland: Vignetten und Maut auf der Strecke -->
          <CamperPanel />
          <RoadCosts city={evWin.city} />
          <GroundOptions city={evWin.city} />
          <TransferOptions city={evWin.city} />
          {#if !access.readonly && !pkgIds.length && !vis.some(v => v.k === "flights")}
            <p class="search-row small fl-back">✈ {t("fl.backQ")} <button class="linkbtn fl-add-back" onclick={() => { app.trip.chapters = { ...(app.trip.chapters || {}), flights: true }; openFlightSearch(); }}>{t("pkg.addFlight")}</button></p>
          {/if}
          {#if !access.readonly}<div class="search-row"><button class="btn primary car-add" onclick={addCar}>🚗 {t("car.addTrip")} <small class="car-day">{t("car.perDay", { v: eur(carDay) })}</small></button>
            {#if cloud.configured}<button class="btn imp-open" onclick={() => openImport("transport")}>📥 {t("imp.title.transport")}</button>{/if}</div>{/if}
          <p class="search-row muted small fs-direct car-links">{t("car.compare")}
            <PartnerLinks ids={partnersOf("car")} q={{ w: cw, place: evWin.city }} />
            {#if cw}<br />{t(cw.ap ? "car.when" : "car.whenTrip", { a: `${cw.ap ? `${cw.ap} ` : ""}${cw.pick.slice(8, 10)}.${cw.pick.slice(5, 7)}. ${cw.pick.slice(11, 16)}`, b: `${cw.drop.slice(8, 10)}.${cw.drop.slice(5, 7)}. ${cw.drop.slice(11, 16)}`, d: tn("n.days", cw.days) })}{/if}
          </p>
          {#if sponsoredAny(partnersOf("car"), { w: cw, place: evWin.city }, partner.on)}<p class="search-row muted small">* {t("fs.partnerNote")}</p>{/if}
        {:else if ch.k === "misc"}
          <!-- Reiseversicherung: neutrale Schätzung (keine Beratung), Links zu Anbietern -->
          {#if !access.readonly}<div class="search-row"><button class="btn ins-add" onclick={addInsurance}>🛡 {t("ins.add")}</button></div>{/if}
          <p class="search-row muted small fs-direct ins-links">{t("ins.compare")}
            <PartnerLinks ids={partnersOf("insurance")} />
            <br />{t("ins.hint")}
          </p>
        {:else if ch.k === "stay" && !access.readonly}
          {#if app.trip.camper}<p class="search-row small st-camper">⛺ {t("camp.stayHint", { ch: t("ch.transport.label") })} <button class="linkbtn" onclick={toCamper}>{t("camp.toStations")}</button></p>{/if}
          <div class="search-row"><button class="btn st-open" class:primary={!app.trip.camper} onclick={() => openStaySearch()}>🛏 {t("st.open")}</button>
            <button class="btn pkg-open" onclick={() => (pkgOpen = true)}>📦 {t("pkg.btn")}</button>
            {#if cloud.configured}<button class="btn imp-open" onclick={() => openImport("stay")}>📥 {t("imp.title.stay")}</button>{/if}
            <button class="btn priv-open" title={t("priv.searchHint")} onclick={() => openPrivStay()}>🏠 {t("priv.open")}</button>
            <button class="btn cr-open" title={t("cs.title")} onclick={() => openCruise()}>🚢 {t("cr.open")}</button>
            <button class="btn tm-open" aria-expanded={mapOpen === "stay"} onclick={() => (mapOpen = mapOpen === "stay" ? null : "stay")}>🗺 {t("tmap.open")}</button></div>
          {#if mapOpen === "stay"}<TripMap onclose={() => (mapOpen = null)} />{/if}
        {/if}
        {#if ch.k === "misc"}<article class="card plan-card" use:reveal><FoodCard /><SouvenirCard /></article>{/if}
        {#if ch.k === "transport"}<article class="card plan-card" use:reveal><LocalCard /></article>{/if}
        {#if !det}
          <SimpleCard cat={ch.k} label={ch.label} />
        {:else}
          {#if ch.k === "stay"}<article class="card plan-card" use:reveal><PresencePlan /></article>{/if}
          {#each items as item (item.id)}
            <ItemCard {item} icon={ch.icon} />
          {:else}
            <!-- leeres Kapitel (#198): was hierher gehört und welcher Knopf weiterhilft -->
            {@const add = ch.k === "flights" ? t("chapter.addFlight") : ch.k === "stay" ? t("chapter.addStay") : t("chapter.addItem")}
            <div class="empty-ch" data-empty={ch.k}><b>{t(`empty.${ch.k}.t` as Key)}</b>
              <span>{access.readonly ? t("app.empty") : t(`empty.${ch.k}` as Key, { search: ch.k === "flights" ? t("fs.open") : t("st.open"), add })}</span></div>
          {/each}
        {/if}
      </Chapter>
    {/each}

    <!-- Tagesplan: was an welchem Tag passiert (keine Kosten) -->
    <Chapter ch={PLAN} n={num("plan")} sum={String(dayRange(app.trip).length)} sub={t("ch.plan.sub")}>
      <DayPlan />
    </Chapter>

    {#if vis.some(v => v.k === "split")}
    <Chapter ch={SPLIT} n={num("split")} sum={eur(calc.T.due)} sub={hhLabel}>
      <Split />
    </Chapter>
    {/if}
  </main>
  <TicketAside />
</div>

<!-- Handy: Fußzeile unter „Mehr“ -->
{#if !mob.on}<AppFooter />{/if}

{#if mob.on}<MobileBar />{:else}<Dock onopen={() => (sheet = true)} />{/if}
{#if sheet}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="modal-bg sheet-bg" onclick={e => { if (e.target === e.currentTarget) sheet = false; }}>
    <div class="sheet-in" role="dialog" aria-modal="true" aria-label={t("overview")}>
      <button class="x sheet-x" onclick={() => (sheet = false)} aria-label={t("close")}>✕</button>
      <TicketAside sheet onpick={() => (sheet = false)} />
    </div>
  </div>
{/if}
{/if}
<BrokerGate />
{#if needTerms}<TermsGate />{/if}
{#if cloud.configured}<AgentChat /><GroupChat />{/if}
{#if cloud.configured && FLIGHTS_URL}<BugButton fab={!mob.on || app.home} />{/if}
{#if admin.open && admin.is && cloud.user}<UsagePanel />{/if}
{#if connect.open && cloud.user}<ConnectDialog />{/if}
{#if consent.info && !needTerms}<ConsentDialog />{/if}
{#if myData.open && cloud.user}<MyDataDialog />{/if}
{#if cloud.showLogin && (!cloud.user || cloud.user.guest)}<LoginDialog />{/if}
{#if setupWizard.open}<SetupWizard />{/if}
{#if showWho || (whoAsk.open && !!cloud.user && !!whoCt)}<WhoAmI onclose={whoClose} />{/if}
<!-- Flug- und Unterkunftssuche im eigenen Fenster (aus Kapitel, Posten und Plan); danach ist man wieder dort -->
{#if pkgOpen}<PackageDialog onclose={() => (pkgOpen = false)} />{/if}
<ImportDialog />
{#if cruiseDlg.open}<CruiseDialog onclose={() => (cruiseDlg.open = false)} onhand={addCruise} />{/if}
{#if flightSearch.open}{#key flightSearch.scope}<FlightSearch scope={flightSearch.scope} onclose={() => (flightSearch.open = false)} />{/key}{/if}
{#if staySearch.open}{#key staySearch.scope}<StaySearch scope={staySearch.scope} onclose={() => (staySearch.open = false)} />{/key}{/if}
{#if privStay.open}{#key privStay.itemId}<PrivateStay itemId={privStay.itemId} onclose={() => (privStay.open = false)} />{/key}{/if}
{#if eventPlanner.open}<EventPlanner onclose={() => (eventPlanner.open = false)} />{/if}
{#if install.help}{#await import("./lib/ui/InstallHelp.svelte") then m}<m.default />{/await}{/if}
{#if infoDialog.open}{#await import("./lib/ui/InfoDialog.svelte") then m}<m.default />{/await}{/if}
