# TOP TRENDY XXL | Lokale groeianalyse 0.1

Open Growth.html in een moderne browser. De cijfers bij het openen zijn fictief. Download het voorbeeld voor het invoerformaat. Het dashboard heeft geen toegang tot JobPilot, Shopify of sociale accounts. Geen server, sleutels, AI-aanroepen, planning of publicatie. De Poolse tekst is een vast concept. Controleer de landingspagina vóór gebruik.

## Gegevens
Gebruik JSON van maximaal 24 MB. Zet demo op false voor eigen cijfers. Geef channels als unieke codes en days als opeenvolgende afgesloten kalenderdagen in Europe/Warsaw. Per dag zijn day (YYYY-MM-DD), complete (true), expected (onafhankelijk geteld aantal bronregels vóór ontdubbeling) en events verplicht. Een ontbrekende hele begin- of einddag kan niet automatisch worden ontdekt.

- Elk event heeft type, unieke id binnen het type, pseudonieme visitor en UTC time (YYYY-MM-DDTHH:mm:ssZ). Gebruik uitsluitend letters, cijfers, _ en - voor codes. Geen persoonsgegevens of tokens.
- visit vereist channel en human als boolean uit de bron. Geen zelfstandige botdetectie. Bij gelijke tijd wint het bezoek met de eerste ID in de sorteervolgorde. Eerste menselijk bezoek per dag bepaalt het kanaal.
- order vereist Shopify-order-ID als tekenreeks, currency PLN, net (omzet exclusief btw na retouren) en cost (totale variabele kosten) in gehele grosz. Gebruik één definitieve regel per order. Alleen orders met voorafgaand bezoek op dezelfde dag. Andere gevallen blokkeren de import. Verwerk correcties door de volledige periode opnieuw te importeren.
- Conversie is unieke kopers gedeeld door unieke bezoekers. De bijdrage houdt geen rekening met vaste kosten. Het doel van 1500–2000 is geen voorspelling.
- Voorstel op basis van twee opeenvolgende dagen met dezelfde koploper, per kanaal per dag minstens 300 bezoekers en 25 kopers, positieve bijdrage, geen dubbele events, gescheiden Wilson-intervallen (95%) en hogere bijdrage per bezoeker. Dit zijn gekozen filters voor verkenning, geen causale test of garantie. Het dashboard controleert de aangeleverde gegevens niet zelfstandig bij Shopify.

## Optionele afzonderlijke ordercontrole
Voeg grossAfterRefund in grosz inclusief btw en verzending toe aan elke order. Gebruik een lokale Engelstalige Shopify CSV van exact dezelfde betaalde en terugbetaalde orders in PLN. Vereiste kolommen Name, Id, Total, Refunded Amount, Currency, Financial Status. Geen lege terugbetalingsbedragen. Voer lokaal python3 reconcile.py invoer.json orders.csv uit. Afwijking of lege selectie geeft exitcode 1. De controle vergelijkt alleen ID en bruto na retouren. Gebruik geen advies bij een afwijking. De HTML leest deze uitkomst niet automatisch. Upload geen exports naar GitHub.

## Herhaalbare controles
Voer in deze map node --test test.mjs en python3 -m unittest test_reconcile uit. Getest met synthetische gegevens. Geen koppeling met productie. De bestaande JobPilot-app is niet aangepast.
