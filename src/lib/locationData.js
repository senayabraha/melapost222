export const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'IT', name: 'Italy' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },
  { code: 'FR', name: 'France' },
  { code: 'NO', name: 'Norway' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'BE', name: 'Belgium' },
  { code: 'AE', name: 'UAE' },
  { code: 'ET', name: 'Ethiopia' },
];

export const STATES_BY_COUNTRY = {
  US: ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming','DC'],
  CA: ['Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Nova Scotia','Ontario','Prince Edward Island','Quebec','Saskatchewan','Northwest Territories','Nunavut','Yukon'],
  GB: ['England','Scotland','Wales','Northern Ireland'],
  DE: ['Baden-Württemberg','Bavaria','Berlin','Brandenburg','Bremen','Hamburg','Hesse','Lower Saxony','Mecklenburg-Vorpommern','North Rhine-Westphalia','Rhineland-Palatinate','Saarland','Saxony','Saxony-Anhalt','Schleswig-Holstein','Thuringia'],
  IT: ['Abruzzo','Aosta Valley','Apulia','Basilicata','Calabria','Campania','Emilia-Romagna','Friuli Venezia Giulia','Lazio','Liguria','Lombardy','Marche','Molise','Piedmont','Sardinia','Sicily','Trentino-South Tyrol','Tuscany','Umbria','Veneto'],
  NL: ['Drenthe','Flevoland','Friesland','Gelderland','Groningen','Limburg','North Brabant','North Holland','Overijssel','South Holland','Utrecht','Zeeland'],
  SE: ['Blekinge','Dalarna','Gävleborg','Gotland','Halland','Jämtland','Jönköping','Kalmar','Kronoberg','Norrbotten','Örebro','Östergötland','Skåne','Södermanland','Stockholm','Uppsala','Värmland','Västerbotten','Västernorrland','Västmanland','Västra Götaland'],
  FR: ["Auvergne-Rhône-Alpes","Bourgogne-Franche-Comté","Brittany","Centre-Val de Loire","Corsica","Grand Est","Hauts-de-France","Île-de-France","Normandy","Nouvelle-Aquitaine","Occitanie","Pays de la Loire","Provence-Alpes-Côte d'Azur"],
  NO: ['Agder','Innlandet','Møre og Romsdal','Nordland','Oslo','Rogaland','Troms og Finnmark','Trøndelag','Vestfold og Telemark','Vestland','Viken'],
  CH: ['Aargau','Appenzell Ausserrhoden','Appenzell Innerrhoden','Basel-Landschaft','Basel-Stadt','Bern','Fribourg','Geneva','Glarus','Graubünden','Jura','Lucerne','Neuchâtel','Nidwalden','Obwalden','Schaffhausen','Schwyz','Solothurn','St. Gallen','Thurgau','Ticino','Uri','Valais','Vaud','Zug','Zürich'],
  BE: ['Antwerp','Brussels','East Flanders','Flemish Brabant','Hainaut','Liège','Limburg','Luxembourg','Namur','Walloon Brabant','West Flanders'],
  AE: ['Abu Dhabi','Ajman','Dubai','Fujairah','Ras Al Khaimah','Sharjah','Umm Al Quwain'],
};

export const ETHIOPIA_CITIES = [
  { name: 'Addis Ababa', lat: 9.0320, lng: 38.7469 },
  { name: 'Dire Dawa', lat: 9.5931, lng: 41.8661 },
  { name: "Mek'ele", lat: 13.4967, lng: 39.4753 },
  { name: 'Adama', lat: 8.5455, lng: 39.2685 },
  { name: 'Gondar', lat: 12.6030, lng: 37.4521 },
  { name: 'Hawassa', lat: 7.0621, lng: 38.4757 },
  { name: 'Bahir Dar', lat: 11.5742, lng: 37.3614 },
  { name: 'Dessie', lat: 11.1336, lng: 39.6375 },
  { name: 'Jimma', lat: 7.6762, lng: 36.8314 },
  { name: 'Jijiga', lat: 9.3500, lng: 42.7833 },
];

export const COUNTRY_POSTAL_LABEL = {
  US: 'ZIP Code', CA: 'Postal Code', GB: 'Postcode', DE: 'Postleitzahl',
  IT: 'CAP', NL: 'Postcode', SE: 'Postnummer', FR: 'Code Postal',
  NO: 'Postnummer', CH: 'PLZ', BE: 'Postcode', AE: 'Postal Code',
};

// Ethiopia uses city selection instead of postal code
export const ETHIOPIA_CODE = 'ET';