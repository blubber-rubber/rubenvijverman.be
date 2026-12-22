# rubenvijverman.be

Broncode van de persoonlijke website van Ruben Vijverman, te vinden op [rubenvijverman.be](https://rubenvijverman.be).

De site is bewust eenvoudig gehouden: statische HTML en CSS, geen build-stap en geen frameworks. Er zijn ook geen trackers of externe afhankelijkheden. De hosting gebeurt via GitHub Pages.

## Structuur

```
├── index.html            Homepage
├── 404.html              Foutpagina (stuurt ook veelvoorkomende typfouten door)
├── assets/
│   └── style.css         Gedeelde opmaak
├── <pagina>/index.html   Eén map per pagina, voor nette URL's zoals /pagina
├── robots.txt            Houdt de hoesafbeeldingen uit zoekmachines
└── CNAME                 Custom domain voor GitHub Pages
```

Een nieuwe pagina toevoegen: maak een map aan met een `index.html` erin en push. Na een minuutje staat ze online.

## Lokaal bekijken

De pagina's gebruiken absolute paden (`/assets/style.css`). Gebruik daarom een kleine lokale server in plaats van de bestanden rechtstreeks te openen:

```sh
python -m http.server 8000
```

Surf daarna naar <http://localhost:8000>.

## Seizoensgebonden nonsens

Niet alles op dit domein is even ernstig bedoeld. Af en toe duikt hier een pagina op die enkel bestaat omdat er een URL op een kerstkaartje stond:

- **`/2027`**: een nieuwjaarsgame met een laadbalk die nooit verder raakt dan 99%. *No disc included.* Wie blijft volharden, ontgrendelt een verborgen Collector's Edition: het doosje in 3D (pure CSS, geen bibliotheken), met een before/after-lijn tussen het origineel en onze versie. Ongeduldig? `/2027#cheat`.
- **`/kerst-usage-terms`**: juridisch volstrekt waardeloze gebruiksvoorwaarden voor een kerstkaartje, met een knop "Ik ga niet akkoord" die dat niet echt toelaat.

Wie deze pagina's vindt, heeft de kleine lettertjes gelezen. Respect.

## Licentie

© Ruben Vijverman. Alle rechten voorbehouden, tenzij anders vermeld. Lenen voor je eigen kerstkaartje mag, maar dan wel met een knipoog.
