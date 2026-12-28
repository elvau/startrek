/* Datenmodell der Reisekasse. Siehe docs/KONZEPT.md, Abschnitte 2 und 4. */

export type CatKey = "flights" | "stay" | "transport" | "attractions" | "misc";
/** Bausteine des Fortschritts (#151): Anreise, Unterkunft, Vor Ort, Erlebnisse, Sonstiges */
export type ProgressBlock = "travel" | "stay" | "transport" | "attractions" | "misc";
export const CAT_KEYS: CatKey[] = ["flights", "stay", "transport", "attractions", "misc"];

/** Idee → Gewählt → Gebucht → Bezahlt, oder Verworfen */
export type Status = "idea" | "chosen" | "booked" | "paid" | "dropped";
export const FIXED: Status[] = ["booked", "paid"];

export type AgeClass = "adult" | "child" | "infant";

export interface Traveler {
  id: string;
  /** Vorname */
  name: string;
  /** Alter zum Reisezeitpunkt; fehlt: gilt als erwachsen */
  age?: number | null;
  /** Familie; bei Personen aus Gruppen der Nachname */
  household: string;
  color?: string;
  /** false: für diese Reise nicht dabei (zählt nirgends mit) */
  active?: boolean;
  /** gespeicherte Person, aus der dieser Reisende stammt */
  personId?: string;
  /** Konto (auch Gast), das diese Person in einer geteilten Reise ist (#435, über „Wer bist du?“) */
  member?: string;
  /** Altersklasse, wenn kein Alter bekannt ist (z. B. bei Platzhaltern) */
  kind?: "adult" | "child" | "infant";
  /** Platzhalter mit Tiernamen („Reh Kind 1“), nur in dieser Reise, nicht in Gruppen gespeichert */
  placeholder?: boolean;
  /** Staatsangehörigkeit (ISO-2, z. B. „DE“) für die Einreise-Hinweise; fehlt: deutsch angenommen. Nicht aus den Ausweisdaten. */
  nat?: string;
  /** zweiter Pass (ISO-2), optional: für die Einreise zählt der günstigere */
  nat2?: string;
  /** aus dieser gespeicherten Gruppe hinzugefügt (Name, #567), für „Wer entscheidet mit?“ */
  group?: string;
  /** Kasse: Kind wird von diesem Erwachsenen (ID) bezahlt, wenn die Eltern getrennte Kassen haben; fehlt: von allen Erwachsenen der Familie */
  payer?: string;
}

/** Gespeicherte Person (im Konto), unabhängig von Reisen */
export interface Person {
  id: string;
  first: string;
  last: string;
  /** Alter, falls kein Geburtsdatum bekannt ist */
  age?: number | null;
  /** Geburtsdatum JJJJ-MM-TT: das Alter zum Reisebeginn rechnet die App selbst */
  birth?: string;
  /** ungefährer Wohnort für Anfahrt und Flughafensuche: PLZ (wo es Daten gibt, sonst leer), Ort, Land (fehlt: DE, #163) */
  home?: { plz: string; ort: string; lat: number; lon: number; cc?: string };
  /** Führerschein seit ungefähr diesem Jahr (0: keiner); angezeigt als Stufe (unter 1, über 1, 2, 5 Jahre), wächst mit der Zeit mit */
  license?: number;
  /** Kreditkarte für die Mietwagen-Kaution */
  creditCard?: boolean;
  /** Bahn-Ermäßigungen (bc25, bc50, bc100, dticket) */
  rail?: string[];
}

/**
 * Angaben „Nur für dich“ zu einer Person (optional). Liegen nur im Konto (travelDocs/{uid}), nie im Browser, nie in Reisen,
 * nie bei KI, Such-Dienst oder Fehlermeldungen. Ausweis- und Passnummern, Namen laut Ausweis o. Ä. werden nicht gespeichert.
 */
export interface TravelDoc {
  gender?: "f" | "m" | "x";
  /** gültig bis (YYYY-MM-DD) */
  idExpiry?: string;
  passExpiry?: string;
  /** Staatsangehörigkeiten als ISO-2, kommagetrennt („DE,PL“), für Einreise-Hinweise im Browser */
  nats?: string;
  /** „1“: Hinweise zu LGBTQ+-Rechten im Reiseland zeigen (unabhängig vom Geschlecht) */
  lgbtq?: string;
}

/** Gespeicherte Gruppe, z. B. Familie oder Kegelclub. Eine Person kann in mehreren Gruppen sein. */
export interface Group {
  id: string;
  name: string;
  memberIds: string[];
  /** Vorlieben der Gruppe: überschreiben einzelne Punkte der eigenen Vorlieben */
  prefs?: Prefs;
}

export type TravelStyle = "beach" | "city" | "nature" | "culture" | "party" | "wellness" | "ski" | "roadtrip";
export const STYLES: TravelStyle[] = ["beach", "city", "nature", "culture", "party", "wellness", "ski", "roadtrip"];

/**
 * Vorlieben für Suchen und KI (im Konto, je Gruppe überschreibbar). Alles optional: fehlt = keine Vorgabe.
 * Belegen Such-Formulare und KI nur vor; gesperrte Länder filtern (kein Ziel, kein Umstieg).
 */
export interface Prefs {
  /** gesperrte Länder (ISO, z. B. „EG“): nicht als Ziel, nicht zum Umsteigen */
  avoid?: string[];
  /** Flüge */
  airports?: string[];
  /** Postleitzahl des Wohnorts (nur eigene Vorlieben, im Konto): belegt die Flugsuche vor */
  plz?: string;
  /** Land dazu (#163; fehlt: DE) */
  plzCc?: string;
  maxStops?: number;
  bags?: boolean;
  /** Kinder sitzen im Flugzeug neben den Eltern (fehlt: ja); bei manchen Billigfliegern kostet das die Platzwahl */
  seatsTogether?: boolean;
  /** längste Flugzeit je Richtung in Stunden */
  maxHours?: number;
  /** Anfahrt zum Flughafen */
  access?: "car" | "train";
  /** ab dieser Luftlinie (km) Flug statt Auto oder Bahn, z. B. für die Anreise im Reisekatalog; fehlt: 700 km (catalog/arrival.ts) */
  flyKm?: number;
  /** Unterkunft */
  stayType?: "whole" | "hotel" | "all";
  minStars?: number;
  board?: Board;
  /** Reisestil */
  styles?: TravelStyle[];
  budget?: "low" | "mid" | "high";
  /** was die KI sonst wissen soll (ohne Namen) */
  note?: string;
  /** Reisezeiten: Bundesland für Schulferien, bevorzugte Monate (1–12), übliche Nächte */
  holidays?: string;
  /** Feiertage und Schulferien in der Terminauswahl markieren (#377); fehlt: ja */
  calHolidays?: boolean;
  months?: number[];
  nightsMin?: number;
  nightsMax?: number;
  /** eigenes Auto (nur eigene Vorlieben): Plätze und Antrieb für Anreise und Fahrgemeinschaften */
  car?: { seats?: number; fuel?: "petrol" | "diesel" | "hybrid" | "electric" };
  /** Besonderes: Haustier dabei, stufenlos (Kinderwagen, Rollstuhl), vegetarisch bzw. vegan */
  pet?: boolean;
  /** jemand soll sich während der Reise ums Zuhause kümmern (#323): blendet „Zuhause während der Reise“ ein */
  homeCare?: boolean;
  stepFree?: boolean;
  diet?: "veg" | "vegan";
  /** Souvenirs pro Person und Reise in € (#421; fehlt: Standard) */
  souvenirs?: number;
  /** Trinkgeld bei Unterkunft und Kreuzfahrt einrechnen (#517; fehlt: ja) */
  tips?: boolean;
  /** Landgang auf Kreuzfahrten (#518): Puffer in Minuten nach dem Anlegen und vor dem Ablegen (fehlt: Standard) */
  shore?: ShoreBuffer;
}

export interface Directory {
  people: Person[];
  groups: Group[];
  /** die gespeicherte Person, die man selbst ist (Wohnort für die KI auf der Startseite) */
  me?: string;
  /** eigene Vorlieben */
  prefs?: Prefs;
  /** Konto eingerichtet bzw. Assistent übersprungen (JJJJ-MM-TT): startet dann nicht mehr von selbst */
  setup?: string;
  /** Zustimmung zu den AGB: Fassung und Tag (terms.ts) */
  terms?: { v: string; at: string };
}

export interface Tier {
  /** ab so vielen Personen */
  min: number;
  /** Rabatt in Prozent */
  pct: number;
}

/**
 * Preis einer Option.
 * - "person": Preis pro Person je Altersklasse, mal Menge (z. B. Tage)
 * - "unit": Pauschale pro Einheit (Zimmer, Auto, Apartment), gleichmäßig auf die Beteiligten verteilt
 */
export interface Price {
  mode: "person" | "unit";
  /** Unterkunft mit Zeitraum: Preis gilt pro Nacht (Standard) oder für den ganzen Aufenthalt */
  basis?: "night" | "stay";
  currency: string;
  /** Menge, z. B. Nächte, Tage, Fahrten. Standard 1 */
  qty?: number;
  adult?: number;
  /** fehlt: Erwachsenenpreis */
  child?: number;
  /** fehlt: Kinderpreis */
  infant?: number;
  /** Preis pro Einheit (mode "unit") */
  unit?: number;
  /** Personen pro Einheit; mit multiply werden so viele Einheiten gebucht wie nötig */
  capacity?: number;
  multiply?: boolean;
}

export interface FlightLeg {
  /** Hinflug, weiterer Flug einer Rundreise, Rückflug */
  dir: "out" | "via" | "back";
  from: string;
  to: string;
  /** ISO lokal, z. B. 2027-07-18T06:10 */
  dep: string;
  arr: string;
  carrier?: string;
  stops?: number;
  /** Flugdauer in Minuten (aus der Suche); Abflug und Landung sind Ortszeiten verschiedener Zeitzonen */
  minutes?: number;
  /** Stadt am Ziel des Flugs (für Unterkünfte je Station einer Rundreise) */
  toCity?: string;
  /** Gepäck dieses Tickets (Rundreise aus getrennten Tickets, #210); fehlt: nicht angegeben */
  baggage?: { personal: number; cabin: number; checked: number };
}

export interface Option {
  id: string;
  label: string;
  detail?: string;
  price: Price;
  /** Richtwert statt echtem Angebot */
  estimate?: boolean;
  /** Herkunft und Stand des Preises */
  /** sponsored: Link mit Partnerkennung (in der App als Partner-Link gekennzeichnet) */
  /** test: aus einem Testzugang übernommen, Preis nicht echt */
  /** imported: per KI aus einem Angebot übernommen (#457), Preis laut Angebot, nicht live prüfbar */
  source?: { name: string; at?: string; url?: string; sponsored?: boolean; test?: boolean; imported?: boolean };
  legs?: FlightLeg[];
  /** boards: wählbare Verpflegung laut Angebot mit Aufpreis pro Person und Nacht (Import, #457) */
  stay?: {
    stars?: number; rating?: number; nights?: number; facts?: string[]; board?: Board; boards?: { board: Board; extra?: number }[]; image?: string; freeCancel?: boolean;
    /** Schlafzimmer und Schlafplätze laut Anbieter (#674); Kombi aus so vielen getrennten Einheiten (#677) */
    bedrooms?: number; sleeps?: number; units?: number;
  };
  /** Foto vom Anbieter (nur https), z. B. einer Tour */
  image?: string;
  /** Lage (Unterkunft, Veranstaltungsort): Koordinaten vom Anbieter und Suchtext für Google Maps */
  loc?: { lat?: number; lon?: number; q?: string };
  /** Unterkunft aus der Suche: Anfrage, mit der sie gefunden wurde (für die Reisebeobachtung) */
  query?: { place: string; country?: string; checkin: string; checkout: string; adults: number; childAges: number[]; rooms: number };
  /** große Gruppe aufgeteilt: Flug in Buchungen zu höchstens so vielen Personen, Unterkunft auf so viele Unterkünfte */
  split?: number;
  /** Nebenkosten (Kurtaxe, Endreinigung, Gepäck …): enthalten, vor Ort oder zusätzlich zu zahlen */
  extras?: Extra[];
  /** Kaution: wird nur geblockt, zählt nie zu den Kosten */
  deposit?: Deposit;
  /** automatisch geschätzte Nebenkosten (z. B. auto:citytax:rome), die weggeklickt wurden */
  autoOff?: string[];
  /** automatische Schätzungen, die erst auf Wunsch zählen (Mietwagen: Vollschutz, Zusatzfahrer), eingeschaltet */
  autoOn?: string[];
  /** Flug aus der Suche: im Preis enthaltenes Gepäck (gesamt für alle); fehlt: nicht angegeben */
  baggage?: { personal: number; cabin: number; checked: number };
  /** Pauschalreise (#188): Kennung des Pakets; main = dieses Angebot trägt den Paketpreis, die anderen Teile kosten 0 € */
  /** off: Paket aufgebrochen (#460), bleibt als verworfenes Angebot zum Wiederherstellen */
  pkg?: { id: string; main?: boolean; off?: boolean };
  /** Hinweise am Flug: früh einchecken (Familie), Kartenaufschlag möglich (Abflug außerhalb EU/EWR) */
  hints?: ("checkin" | "payfee")[];
  /** Kreuzfahrt (#516): Kabinen mit Preis und Bewohnern; ersetzen die gleichmäßige Verteilung des Preises */
  cabins?: Cabin[];
  /** Kreuzfahrt (#520): eigene Route dieses Angebots (mehrere Fahrten am Posten); das gewählte steht in Item.cruise */
  cruise?: CruiseRoute;
}

export type CabinType = "inside" | "outside" | "balcony" | "suite";
export const CABIN_TYPES: CabinType[] = ["inside", "outside", "balcony", "suite"];
export interface Cabin {
  id: string;
  type: CabinType;
  /** Preis für die ganze Fahrt in der Währung des Angebots */
  price: number;
  /** Preis gilt für die Kabine (Standard) oder pro Person darin */
  per?: "person";
  /** Reisende in der Kabine (IDs); der Preis wird nach Personen geteilt */
  who: string[];
}

/** Hafen einer Kreuzfahrt oder Seetag (sea); an/ab als HH:MM Ortszeit; Land (ISO) und Lage aus der Ortssuche (#518) */
export interface Port { date: string; place?: string; cc?: string; lat?: number; lon?: number; arr?: string; dep?: string; sea?: boolean }
/** Puffer beim Landgang in Minuten: nach dem Anlegen bis vom Schiff, vor dem Ablegen wieder an Bord samt Rückweg */
export interface ShoreBuffer { after?: number; before?: number }
export interface CruiseRoute { line?: string; ship?: string; ports: Port[] }
export interface Cruise {
  line?: string;
  ship?: string;
  /** Angebot, zu dem Route, Reederei und Schiff gerade gehören (#520); fehlt: das gewählte */
  opt?: string;
  /** eigene Puffer für diese Kreuzfahrt (vor den Vorlieben) */
  shore?: ShoreBuffer;
  /** in Reihenfolge: erster Hafen Einschiffung, letzter Ausschiffung */
  ports: Port[];
}

export type ExtraKind = "citytax" | "tax" | "cleaning" | "resort" | "bag" | "seat" | "toll" | "vignette" | "visa" | "tips" | "insurance" | "driver" | "young" | "cover" | "ferry" | "ferryPerson" | "cabin" | "drinks" | "wifi" | "port" | "other";
/** pro Person, pro Person und Nacht, pro Nacht, pro Tag, pro Person und Tag, einmal je Buchung, Prozent vom Preis */
export type ExtraBasis = "person" | "personNight" | "night" | "day" | "personDay" | "booking" | "percent";

export interface Extra {
  id: string;
  kind: ExtraKind;
  /** eigene Bezeichnung (sonst nach Art) */
  label?: string;
  amount: number;
  basis: ExtraBasis;
  /** im Preis enthalten (nur zur Info), vor Ort zu zahlen, bei der Buchung zusätzlich */
  pay: "included" | "onsite" | "extra";
  /** geschätzt („ca.“), sonst laut Anbieter bzw. selbst eingetragen */
  est?: boolean;
  /** Kinder bis einschließlich diesem Alter frei (pro Person) */
  freeUpTo?: number;
  /** höchstens so viele Nächte bzw. Tage */
  max?: number;
  /** Beträge pro Nacht/Tag/Buchung gelten höchstens für so viele Einheiten (z. B. Autos), nicht für alle gebuchten */
  maxUnits?: number;
  /** Strecke einer Rundreise aus getrennten Tickets, z. B. „DUS → BCN“ (#210); steht in der Liste hinter der Bezeichnung */
  leg?: string;
  /** Quelle, z. B. „Stadt Split, Stand 2026“ oder „liteAPI“ */
  source?: string;
  /** Land (Maut, Vignette): Name in der Sprache der App */
  cc?: string;
  /** automatisch vorgeschlagen und weggeklickt */
  off?: boolean;
}

export interface Deposit {
  amount: number;
  /** wofür, z. B. „Mietwagen“, „Ferienwohnung“ */
  for?: string;
  /** nur Kreditkarte (keine Debitkarte), Kredit- oder Debitkarte, bar, Überweisung */
  how?: "credit" | "card" | "cash" | "transfer";
  note?: string;
  est?: boolean;
}

export interface Payment {
  amount: number;
  at?: string;
  /** wer bezahlt hat: Familie (Haushalt) */
  by?: string;
  note?: string;
}

/** Ausgabe unterwegs (Kasse): Restaurant, Taxi, Eintritt … ausgelegt von einer Familie, geteilt auf die Familien in for */
export interface Expense {
  id: string;
  text: string;
  amount: number;
  /** fehlt: EUR */
  currency?: string;
  /** JJJJ-MM-TT */
  date?: string;
  /** ausgelegt von dieser Kasse (Familie mit gemeinsamer Kasse: ihr Name, sonst „p:“ + Personen-ID) */
  by: string;
  /** für diese Kassen bzw. Familien (nach Personen geteilt); fehlt: alle */
  for?: string[];
  cat?: CatKey;
  /** geteilte Reise: eingereicht von diesem Konto (ID, Name); ohne: zählt sofort */
  uid?: string;
  who?: string;
  /** bestätigt (✅) von Konto-ID → Name */
  ok?: Record<string, string>;
  /** Einspruch (❌) von Konto-ID → Name und Grund */
  no?: Record<string, { name: string; why?: string }>;
  /** Entscheidung des Admins (Besitzer der Reise) */
  state?: "approved" | "rejected";
}
/** Ausgleich: Kasse from hat Kasse to diesen Betrag gegeben */
export interface Transfer { id: string; from: string; to: string; amount: number; at?: string }

export interface Item {
  id: string;
  cat: CatKey;
  name: string;
  note?: string;
  icon?: string;
  status: Status;
  /** fehlt: alle Reisenden */
  participants?: string[];
  options: Option[];
  /** gewählte Option; fehlt: die günstigste */
  chosen?: string;
  /** eigener Gruppenrabatt statt dem der Kategorie */
  tier?: Tier;
  booking?: { ref?: string; provider?: string; cancelUntil?: string };
  /** Unterkunft: Zeitraum (Anreise, Abreise). Dann zählt jede Nacht nur für die Anwesenden. */
  from?: string;
  to?: string;
  /** Flug: Anreise zum Abflughafen automatisch einrechnen (Standard: ja) */
  access?: boolean;
  /** automatisch gerechnet (Verpflegung je Familie, Souvenirs), wird bei Änderungen neu gesetzt */
  auto?: "food" | "souvenir" | "local";
  /** automatische Verpflegung: Familien des Postens („Klein“, „Klein|Hase“, „*“ für alle); Transport vor Ort: „transfer“ bzw. „daily“ */
  hh?: string;
  /** Flug: fliegt mit im Flug dieses Postens (gleicher Flug, gleicher Preis pro Person, wie im Artefakt „Wie Klein“) */
  follow?: string;
  payments?: Payment[];
  /** Anreise ohne Flug (Auto, Bahn, Bus): Teilnehmer gelten als angereist wie mit einem Flug */
  arrival?: boolean;
  /** von der KI: vorgeschlagen (echtes Angebot), erstellt (Schätzung) oder angepasst (ersetzt einen Posten) */
  ai?: AiMark;
  /** Import (#458): Angaben nur abgeleitet oder geraten, „bitte prüfen“ bis jemand „Geprüft“ antippt */
  check?: boolean;
  /** Abgleich mit der Reise (#616): warum prüfen (z. B. „Angebot für 2 Personen, die Reise hat 8“), weg mit „Geprüft“ */
  checkWhy?: string[];
  /** Tagesplan: an diesem Tag (JJJJ-MM-TT, optional mit Uhrzeit JJJJ-MM-TTTHH:MM) */
  day?: string;
  /** Unterkunft privat bzw. schon vorhanden (#233): Ort, ohne Suche und Beobachtung; Kosten optional */
  private?: { place: string; country?: string };
  /** aus einem Hinweis (Einreise & Tipps) übernommen, z. B. „galapagos“; „rental“ = Mietwagen, „road:car“ = eigenes Auto */
  hint?: string;
  /** Mietwagen (#391): Klasse und Mietzeitraum (JJJJ-MM-TT, days = per Schnellwahl); base = Richtwert Kompakt pro Tag, oneWay = Einwegmiete */
  rental?: Rental;
  /** Kreuzfahrt (#516): Posten im Kapitel Unterkunft, Zeitraum aus Ein- und Ausschiffung */
  cruise?: Cruise;
}

/** eigener Eintrag im Tagesplan („Abendessen“, „Ruhetag“, „Zug nach Dubrovnik“) */
export type NoteKind = "see" | "food" | "fun" | "rest" | "move" | "note";
export interface DayNote {
  id: string;
  text: string;
  kind?: NoteKind;
  /** HH:MM */
  time?: string;
  /** Ziel bei „move“ (Ort für die Route) */
  to?: string;
}
export interface DayPlan { title?: string; notes?: DayNote[] }

/** imported: per KI aus einem Angebot, einer Buchung oder Liste übernommen (#457) */
export interface AiMark { at: string; kind: "suggested" | "created" | "changed" | "imported" }

/** harte Kriterien, die das Angebot nicht bestätigt (#676): Posten „bitte prüfen“ mit Grund, bis jemand „Geprüft“ antippt */
export function markUnverified(it: Item, why?: string[]): Item {
  if (why?.length) { it.check = true; it.checkWhy = [...new Set([...(it.checkWhy || []), ...why])]; }
  return it;
}

export type AccessMode = "car" | "drop" | "taxi" | "train" | "bus" | "with";
export const ACCESS_MODES: AccessMode[] = ["car", "drop", "taxi", "train", "bus", "with"];

export interface Household {
  /** Postleitzahl des Wohnorts (leer: nur Ort, z. B. ohne PLZ-Daten im Land) */
  plz?: string;
  /** Land des Wohnorts (#163; fehlt: DE) */
  cc?: string;
  /** aufgelöster Wohnort, wird beim Eintippen der PLZ gesetzt */
  geo?: { lat: number; lon: number; ort: string };
  /** Region für Schulferien und regionale Feiertage (#570), z. B. „DE-NW“; fehlt: aus der PLZ abgeleitet */
  region?: string;
  /** Anreise zum Flughafen: selbst fahren und parken, bringen und abholen lassen, Fahrdienst/Taxi, Bahn, Gruppenbus, Fahrgemeinschaft */
  mode?: AccessMode;
  cars?: number;
  /** Fahrgemeinschaft: fährt mit diesem Haushalt mit (Kosten nach Personen geteilt) */
  link?: string;
  /** bringen lassen: der Fahrer nimmt kein Spritgeld (fährt umsonst); fehlt: Kilometerpauschale */
  dropFree?: boolean;
  /** Fahrdienst/Taxi: Preis je Fahrt für alle Fahrzeuge (leer = Richtwert) */
  ride?: number;
  /** Parken am Abflughafen (#419): entfällt (z. B. kostenlos bei Bekannten) oder gebucht zum Preis für alle Autos; fehlt: Richtwert */
  parking?: { off?: boolean; paid?: number };
  /** Kasse: gemeinsam (eine Kasse für die Familie) oder jeder Erwachsene zahlt selbst; fehlt: bis 2 Erwachsene gemeinsam */
  kasse?: "joint" | "each";
  /** eigene Anwesenheit statt aus dem Flug: erste Nacht, Abreisetag */
  arrive?: string;
  depart?: string;
  /** Haustiere der Familie (#322): kein Reisender, nur Hinweise, Filter und Betreuung */
  pets?: Pets;
  /** Zuhause versorgt während der Reise (#323): Aufgaben, wie oft, Dankeschön */
  care?: HomeCare;
}

export const HOME_TASKS = ["plants", "garden", "mail", "check", "bins", "other"] as const;
export type HomeTask = (typeof HOME_TASKS)[number];
export interface HomeCare {
  tasks: HomeTask[];
  /** Freitext zu „Sonstiges“ */
  other?: string;
  often?: "daily" | "few" | "weekly";
  /** Dankeschön: Betrag (frei wählbar) und/oder Freitext („eine Kiste Bier“) */
  thanks?: { eur?: number; text?: string };
}

export const PET_KINDS = ["dog", "cat", "rabbit", "rodent", "bird", "fish", "reptile", "spider", "other"] as const;
export type PetKind = (typeof PET_KINDS)[number];
/** Betreuung, wenn das Tier zuhause bleibt: vorbeibringen oder jemand kommt vorbei (füttern) */
export type PetCare = "bring" | "visit";
export interface Pets {
  kinds: PetKind[];
  /** bleibt zuhause (sonst reist es mit) */
  home?: boolean;
  /** Betreuung je Art, wenn abweichend von der üblichen */
  care?: Partial<Record<PetKind, PetCare>>;
  /** wie oft jemand vorbeikommt */
  often?: "daily" | "few" | "weekly";
}

export interface Airport {
  code: string;
  name: string;
  /** Bahnticket pro Person, hin und zurück */
  pp: number;
  /** Fahrzeit in Stunden, wenn keine PLZ bekannt */
  h: number;
  /** Parken pro Tag */
  park: number;
  lat: number;
  lon: number;
}

export interface Settings {
  /** ab diesem Alter Erwachsener */
  adultAge: number;
  /** ab diesem Alter Kind, darunter Kleinkind */
  childAge: number;
  /** Einheiten Fremdwährung pro 1 € */
  rates: Record<string, number>;
  /** Autokosten pro km */
  kmCost?: number;
  /** eigene Abflughäfen statt der Standardliste */
  airports?: Airport[];
}

/** Anlass mit fester Zeit (Spiel, Konzert): daraus werden Reisevorschläge; Ort der Reise ist place/country */
export interface TripEvent {
  name: string;
  /** Stadion, Halle, Adresse (für Hinweise und Karte) */
  venue?: string;
  /** Beginn, lokal, z. B. 2027-05-15T18:00 */
  start: string;
  /** Dauer in Stunden (Standard 3) */
  hours?: number;
  /** letzter Tag bei mehrtägigen Events (Rennwochenende, Turnier), JJJJ-MM-TT; fehlt: eintägig */
  end?: string;
  /** Veranstaltungsort, falls bekannt (für Unterkünfte in der Nähe) */
  lat?: number;
  lon?: number;
  /** Seite des Anbieters (Tickets) */
  url?: string;
  /** Ticketpreis pro Person von bis (laut Anbieter oder selbst eingetragen); gerechnet wird mit min */
  price?: { min: number; max?: number; currency: string };
  /** Posten der Tickets (beim Übernehmen angelegt, danach nur aktualisiert) */
  item?: string;
}

/** Zuschuss zur Reise (Kasse, Sponsor, Familie): wird von den Kosten der Begünstigten abgezogen */
export interface Fund {
  id: string;
  /** von wem, z. B. „Mannschaftskasse“, „Oma & Opa“ */
  name: string;
  /** Betrag in Euro */
  amount: number;
  /** für wen (Reisende); fehlt: alle, die dabei sind */
  for?: string[];
  /** nur für diese Kosten (z. B. nur den Bus); fehlt: alle Kosten */
  cat?: CatKey;
  /** gleich je Person (Standard) oder nach Anteil an den Kosten */
  split?: "equal" | "share";
  /** Geld ist schon da (sonst nur zugesagt) */
  received?: boolean;
}

/** öffentliche Aktionsseite zum Mitfinanzieren (Zuschüsse Stufe 2), siehe campaign.ts */
export interface Campaign {
  /** zufällige Kennung der öffentlichen Seite */
  id: string;
  /** Konto, das veröffentlicht hat (nur dieses darf die Seite ändern) */
  owner?: string;
  title: string;
  text?: string;
  /** Ziel in Euro; fehlt: Reisekosten */
  goal?: number;
  /** PayPal.me-Name (ohne Adresse) */
  paypal?: string;
  /** Link zu einer Sammelaktion (campaign.ts LINK_HOSTS) */
  link?: string;
  /** früher veröffentlicht, wird beim nächsten Speichern entfernt */
  holder?: string;
  iban?: string;
  /** zuletzt veröffentlicht (ISO) */
  at?: string;
}

export interface Trip {
  id: string;
  name: string;
  /** Name wird aus Ziel und Zeitraum gebildet, bis man selbst einen vergibt */
  autoName?: boolean;
  place: string;
  country: string;
  kicker?: string;
  from?: string;
  to?: string;
  home?: string;
  /** „Zuhause während der Reise“ (#323) für diese Reise ein- bzw. ausgeschaltet; fehlt: aus den Vorlieben */
  homeCare?: boolean;
  /** Vorlieben nur für diese Reise (#602): gehen den eigenen und denen der Gruppe vor */
  prefs?: Prefs;
  event?: TripEvent;
  /** eigene Bezugspunkte für Entfernungen (z. B. Partylocation, Stadion), #441 */
  refs?: { id: string; name: string; lat: number; lon: number }[];
  travelers: Traveler[];
  households?: Record<string, Household>;
  /** Gruppenbus zum Flughafen für alle Familien mit Anreise „Gruppenbus“: Abfahrt beim Wohnort dieser Familie, Preis gesamt (leer = Richtwert) */
  bus?: { from?: string; price?: number };
  items: Item[];
  /** Einfacher Modus: ein Betrag je Bereich, gleich auf alle Aktiven verteilt */
  simple?: Partial<Record<CatKey, number>>;
  /** Einfacher Modus: einzelne Einträge mit Text, Betrag und wer dabei ist (zusätzlich zum Betrag für alle) */
  lines?: SimpleLine[];
  /** Zuschüsse: Mannschaftskasse, Oma und Opa, Sponsor … senken den Eigenanteil */
  funds?: Fund[];
  /** Kasse: Ausgaben unterwegs und Ausgleichszahlungen zwischen Familien */
  expenses?: Expense[];
  transfers?: Transfer[];
  /** Tagesplan: je Tag (JJJJ-MM-TT) Überschrift und eigene Einträge; Flüge, Unterkünfte und Erlebnisse kommen automatisch dazu */
  days?: Record<string, DayPlan>;
  /** öffentliche Aktionsseite zum Mitfinanzieren (Zuschüsse Stufe 2), nur mit Einwilligung zu Name und IBAN */
  campaign?: Campaign;
  /**
   * aus dem Reisekatalog übernommen (#652): Eintrag und Stand, Lage der Posten relativ zum Reisebeginn (Daten nachtragen),
   * Ergebnis der Preisprüfung je Posten (est/pp: Richtwert bzw. gefundener Preis pro Person in €)
   */
  catalog?: {
    id: string; stand: string;
    rel?: { nights: number; dest?: { place: string; lat: number; lon: number; cc?: string }; stays: Record<string, { off: number; n: number; place: string }>; flights?: Record<string, { name: string; lat: number; lon: number }>; tours: Record<string, { day?: number; time?: string; place: string }> };
    check?: { at: string; rows: { item: string; state: "ok" | "none" | "skip" | "err"; est?: number; pp?: number }[] };
    /** Karte „Preise prüfen“ ausgeblendet */
    hide?: boolean;
    /** Preispunkte an den Katalog geschickt (Datum), nur einmal je Reise */
    sent?: string;
  };
  /** im Reisekatalog veröffentlicht (#644): Kennung des Eintrags, Konto des Erstellers, Zeitpunkt; Kopien und Varianten erben es nicht */
  pub?: {
    id: string; uid: string; at: string;
    /** zuletzt veröffentlichte Angaben, vorbelegt bei „Eintrag aktualisieren“ */
    input?: { title: string; summary: string; kind: "stay" | "round" | "road" | "event" | "package" | "cruise"; months: number[] };
  };
  /** Bereiche, die detailliert (mit Posten) gerechnet werden. Fehlt: detailliert, sobald es Posten gibt. */
  detail?: Partial<Record<CatKey, boolean>>;
  /** Fortschritt (#151): Bausteine, die diese Reise nicht braucht („Brauchen wir nicht“); ihr Gewicht geht an die übrigen */
  progressOff?: ProgressBlock[];
  tiers: Partial<Record<CatKey, Tier[]>>;
  settings: Settings;
  /** Verpflegung wie im Artefakt: Essensstil für alle oder je Familie, Kinder und Babys in Prozent */
  food?: FoodCfg;
  /** Souvenirs (#421): einrechnen, eigener Betrag pro Person (fehlt: aus den Vorlieben) */
  souvenir?: { on?: boolean; eur?: number };
  /** Transport vor Ort schätzen (#420): Flughafentransfer, Nahverkehr bzw. Sprit */
  local?: { on?: boolean };
  /** Reisebeobachtung: letzter Preisvergleich der Posten */
  watch?: TripWatch;
  /** vom KI-Assistenten vorgeschlagen (Kennzeichnung in der Übersicht) */
  ai?: { at: string };
  /**
   * von der KI über den Konnektor angelegt (#603): Stand, den sie zuletzt kannte (Prüfsummen der Eckdaten und je Posten).
   * Weicht die Reise davon ab, wurde sie in der App geändert; dann ändert oder löscht die KI nur nach Rückfrage.
   */
  aiSeen?: { m: string; i: Record<string, string> };
  /**
   * Variante in einem Vergleich (#428): gleiche Kennung bündelt die Reisen (Startseite, Vergleichsansicht), Titel des
   * Vergleichs und kurzer Name der Variante (fehlt: Ort bzw. Land). In der Reise selbst, damit Mitreisende es auch sehen.
   * chosen: „Diese nehmen“ (ISO, #430); gewählt ist die Variante mit dem jüngsten Zeitpunkt, die anderen sind eingeklappt.
   */
  cmp?: { id: string; title: string; label?: string; chosen?: string; archived?: string };
  /**
   * per KI importiertes Angebot (#457, #459): Art, Anbieter, Link, beworbener Preis, gültig bis und die Posten, die zum
   * Angebot gehören. Alles andere (ergänzt, geschätzt) zählt im Realitätscheck zur ganzen Reise (#461).
   */
  offer?: { at: string; kind: string; provider?: string; url?: string; price?: { total?: number; perPerson?: number; currency?: string }; validUntil?: string; items: string[] };
  /** Wer entscheidet mit (#567): Reisende-Kennungen; fehlt: alle aktiven Erwachsenen */
  deciders?: string[];
  /** Familienvorschläge (#571): je Konto der Zeitpunkt des zuletzt übernommenen oder abgelehnten Vorschlags */
  famDone?: Record<string, string>;
  /** Wichtiges: erledigte Punkte (important.ts), bei Punkten für Personen je Person */
  done?: Record<string, { sig: string; ids?: string[] }>;
  /** Roadtrip: gewählte Fähre je Überfahrt („Von>Nach“ → Fähren-ID, „none“: keine Fähre) */
  ferry?: Record<string, string>;
  /** Roadtrip mit dem Camper (fehlt: Auto): eigener oder gemieteter, über 3,5 t */
  camper?: { own?: boolean; heavy?: boolean };
  /**
   * Kapitel ein- bzw. ausblenden (#618): true = zeigen (z. B. nach „Flug hinzufügen“), false = „Kein Flug nötig“.
   * trav: true = „Wer fährt mit“ auch bei einer Person zeigen („+ Mitreisende“, #717)
   */
  chapters?: Partial<Record<CatKey | "trav", boolean>>;
  /** Termin finden (#174): wer wann kann, siehe together.ts */
  avail?: import("./together").AvailPlan;
  /** Abstimmungen (#175) */
  polls?: import("./together").Poll[];
}

/** Ergebnis der Nachsuche für einen Posten, Beträge für den ganzen Posten */
export interface WatchHit {
  /** Preis vor der Prüfung */
  was: number;
  /** dasselbe Angebot heute, falls wiedergefunden (steht dann auch im Angebot) */
  now?: number;
  /** günstigeres Angebot für dieselbe Reise */
  best?: number;
  bestOpt?: Option;
  /** nicht prüfbar oder Suche fehlgeschlagen */
  err?: string;
  /** nach einem günstigeren Angebot gesucht, keins gefunden */
  noBetter?: boolean;
}
export interface TripWatch { at: string; items: Record<string, WatchHit> }

/** Selbstversorgung, gemischt, auswärts, Genießer, Halbpension, All-inclusive */
/** Verpflegung in der Unterkunft: ohne, Frühstück, Halbpension, Vollpension, All-inclusive */
export type Board = "self" | "breakfast" | "half" | "full" | "all";
export const BOARDS: Board[] = ["self", "breakfast", "half", "full", "all"];

/** Eintrag im einfachen Modus, z. B. „Stadionführung 50 € · Daniel, Henning“; gleich auf die Beteiligten verteilt */
export interface SimpleLine {
  id: string;
  cat: CatKey;
  label: string;
  amount: number;
  /** fehlt: alle, die dabei sind */
  who?: string[];
}

export type FoodStyle = "self" | "mix" | "out" | "treat" | "hb" | "ai";
export interface FoodCfg { on?: boolean; style?: FoodStyle; hh?: Record<string, FoodStyle>; child?: number; infant?: number }

export const uid = () => Math.random().toString(36).slice(2, 10);

/** Altersklassen überall nach Flug-Regel (#483): Kleinkind unter 2, Kind 2–11, Erwachsen ab 12 */
export const AGE = { child: 2, adult: 12 } as const;
/** bis 10/2026 Standard für „ab hier Kind“ (Kleinkind unter 6); gespeicherte Reisen damit ziehen auf AGE.child mit */
export const OLD_CHILD_AGE = 6;
/** Mindestalter Fahrer (Führerschein), unabhängig von den Preisstufen */
export const DRIVER_AGE = 18;

export const DEFAULT_SETTINGS: Settings = { adultAge: AGE.adult, childAge: AGE.child, rates: { EUR: 1 }, kmCost: 0.3 };

export const hhKey = (t: Traveler) => t.household.trim() || "Ohne Haushalt";

export const isActive = (t: Traveler) => t.active !== false;

/** Wird dieser Bereich mit einzelnen Posten gerechnet? */
/** leer angelegtes Angebot (ohne Namen, Preis und Herkunft), z. B. von „+ Unterkunft“ */
/** Angebot ohne verwertbaren Preis (weder Pauschale noch Personenpreis) */
export const noPrice = (o: Option) => (o.price.mode === "unit" ? !o.price.unit : !o.price.adult && !o.price.child && !o.price.infant);
export const blankOption = (o: Option) => !o.label && !o.price.unit && !o.price.adult && !o.price.child && !o.legs?.length && !o.source;

/** Angebot aus einer Suche dazu; leere Angebote fliegen dabei raus (tauchten sonst als „Angebot 2“ im Vergleich auf) */
export function addOffer(item: Item, opt: Option) {
  item.options = [...item.options.filter(o => !blankOption(o)), opt];
  if (item.chosen && !item.options.some(o => o.id === item.chosen)) item.chosen = undefined;
}

export const isDetailed = (trip: Trip, cat: CatKey) => trip.detail?.[cat] ?? trip.items.some(i => i.cat === cat);

export interface Rental { cls?: "small" | "compact" | "mid" | "van" | "premium"; from?: string; to?: string; days?: number; base?: number; oneWay?: boolean }
