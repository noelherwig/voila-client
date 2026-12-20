# Brief

This file contains the two assignments behind this project. Each section is a verbatim
transcription of the source. The text is in Dutch, as in the source.

## Contents

- [Case: Van klantvraag naar dashboard](#case-van-klantvraag-naar-dashboard)
- [Coding assignment: Spektakelstuk](#coding-assignment-spektakelstuk)

## Case: Van klantvraag naar dashboard

> Source: \<REDACTED> — _Sollicitatiecase: Van klantvraag naar dashboard_ (PDF, 1 page).

_Bouw een proof of concept met Django, Angular en een Claude-agent._

Hoi Noël,

Bouw een tool waarmee we bij \<REDACTED> al tijdens de intake een eerste dashboard kunnen laten
zien. Een collega uploadt een CSV-bestand en stelt een vraag in gewone taal. Een Claude-agent
kiest de berekening en de groepering. Django controleert die keuze en berekent de cijfers. Angular
toont het resultaat in een staafdiagram.

> **De klant stelt twee vragen over de meegeleverde fictieve orders**
>
> “Welke vestiging heeft de meeste orders te laat geleverd?”
>
> “En bij welke vestiging is het percentage te late leveringen het hoogst?”

Beperk de PoC tot dit CSV-formaat. Toon het aantal of percentage te late leveringen per vestiging
of vervoerder. Tel alleen geleverde orders mee. Een order is te laat als de werkelijke leverdatum
na de beloofde leverdatum ligt.

### Waar we op letten

- **Visueel ontwerp (UI).** Kan de klant in één oogopslag zien welke vestiging bovenaan staat?
  Maak bij elk percentage ook duidelijk om hoeveel orders het gaat.
- **Gebruiksgemak (UX).** Kan een collega direct een vervolgvraag stellen over hetzelfde bestand?
  Hoe leg je de berekening uit aan de klant?
- **Rol van de agent.** Geef de agent alleen de vraag en de kolomnamen. Vraag ook naar de omzet
  per vestiging. Hoe maakt de app duidelijk welke gegevens daarvoor ontbreken?
- **Architectuur.** Laat in een diagram zien hoe Angular, Django en de agent samenwerken. Hoe zorg
  je dat Django alleen ondersteunde berekeningen uitvoert?
- **Testautomatisering.** Laat met een geautomatiseerde test zien dat een openstaande order het
  percentage niet beïnvloedt en dat een levering op de beloofde datum op tijd is.

### Tijdens het gesprek

Neem je werkende PoC en je architectuurdiagram mee. Demonstreer beide klantvragen en leg uit
waarom de antwoorden verschillen. Je mag Claude Code of Codex gebruiken bij het bouwen. Wat zou je
aanpassen om de tool morgen bij een andere klant te gebruiken?

Veel plezier met bouwen,<br>
**\<REDACTED>**

## Coding assignment: Spektakelstuk

> Source: \<REDACTED> — _Spektakelstuk – Coding Assignment_ (PDF, 3 pages).

### Welkom

Bij \<REDACTED> zijn we benieuwd naar hoe jij software bouwt. Niet naar de hoeveelheid, maar naar
je manier van werken. Deze opdracht is geen toets met juiste of foute antwoorden. Zie het als een
spektakelstuk: iets dat laat zien waar jij voor staat. Tijdens het interview lopen we er samen
doorheen.

Denk er zo naar: je start aan een nieuw project en je krijgt de ruimte om het op jouw manier aan
te pakken. Wat maak je dan?

### Praktisch

- **Tijdsinvestering:** Neem de tijd maar trek er geen heel weekend voor uit. Krijg je niet alles
  af, leg dan vast wat je nog had willen doen.
- **Oplevering:** Lever een Git-repository aan via GitHub of GitLab. Stuur de link uiterlijk twee
  werkdagen voor het interview, zodat we je werk vooraf kunnen bekijken.
- **Tijdens het interview:** Je neemt ons in ongeveer 15 minuten mee door je project. Laat zien
  wat je hebt gebouwd, hoe het werkt en welke keuzes je hebt gemaakt. Daarna gaan we er samen
  zo'n 30 minuten over in gesprek. Het is een gesprek, geen verdediging.

### De opdracht

Bouw een kleine applicatie die werkt. Het domein bepaal je zelf: iets dat je interessant vindt,
een probleem waar je iets mee wilt, of een idee waar je al langer mee rondloopt. De enige
voorwaarde is dat het lokaal draait en doet wat je zegt dat het doet.

Heb je al een recent persoonlijk project dat goed laat zien hoe jij werkt? Dan kun je dat ook
gebruiken in plaats van iets nieuws te bouwen.

> Eén feature die goed staat, zegt meer dan vijf halve uitwerkingen.

### Waar we op letten

We kijken naar het geheel van je aanpak. Dit zijn de dingen die voor ons interessant zijn:

- **Code-kwaliteit:** Is je code leesbaar, consistent en onderhoudbaar?
- **Testen:** Heb je bewust nagedacht over wat je test en waarom?
- **Documentatie:** Kan iemand anders met je project verder? Denk aan een README,
  setup-instructies of een toelichting op gemaakte keuzes.
- **Gemaakte keuzes:** Waarom heb je dit zo aangepakt? Welke afwegingen zaten daarachter?
- **Versiebeheer:** Laat je commit-historie zien hoe je project is gegroeid?

### AI-gebruik

AI-tools mag je gewoon gebruiken. We vragen je er wel naar, niet als valkuil, maar omdat we willen
snappen hoe je ermee werkt. Kun je uitleggen wat de code doet? Heb je bewust gekozen wanneer je AI
inzet en wanneer niet?

De rode vlag is niet dat je AI gebruikt, maar dat je code inlevert die je zelf niet kunt
toelichten.

### Niveau-verwachtingen

We gebruiken deze opdracht voor junior, medior en senior kandidaten. Wat we verwachten, verschilt
per niveau:

- **Junior:** Perfect hoeft het niet te zijn. Laat zien dat je de basis beheerst en openstaat om
  te leren. Een overzichtelijk project met werkende code en een duidelijke README is een prima
  start. Liep je ergens op vast, beschrijf dan wat je hebt geprobeerd. Dat zegt ons meer dan iets
  dat af oogt maar niet echt begrepen is.
- **Medior:** We verwachten dat je keuzes bewust maakt en kunt uitleggen waarom. Je code is
  getest, de structuur klopt, en je kunt onderbouwen welke afwegingen je hebt gemaakt. Laat je
  iets weg, dan is dat een besluit geweest en geen ongelukje.
- **Senior:** We verwachten dat je verder kijkt dan alleen de opdracht. Je laat zien dat je oog
  hebt voor schaalbaarheid, samenwerking en onderhoudbaarheid. Niet doordat je alles volledig
  uitbouwt, maar doordat duidelijk wordt dat je die afwegingen bewust meeneemt. Je schrijft niet
  alleen code, je zet ook een project neer.

### Vragen?

Heb je vragen over de opdracht, neem dan contact op met je contactpersoon bij \<REDACTED>. Is iets
niet helder, check het dan liever even dan dat je gaat bouwen op aannames.

Veel plezier!
