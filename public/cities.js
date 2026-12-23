// name | region | latitude | longitude | time zone. The id is made from the name and region, so don't rename a listed city.
globalThis.CITIES = `
Albuquerque|New Mexico|35.08|-106.65|America/Denver
Anchorage|Alaska|61.22|-149.90|America/Anchorage
Atlanta|Georgia|33.75|-84.39|America/New_York
Austin|Texas|30.27|-97.74|America/Chicago
Baltimore|Maryland|39.29|-76.61|America/New_York
Billings|Montana|45.78|-108.50|America/Denver
Birmingham|Alabama|33.52|-86.80|America/Chicago
Boise|Idaho|43.62|-116.20|America/Boise
Boston|Massachusetts|42.36|-71.06|America/New_York
Buffalo|New York|42.89|-78.88|America/New_York
Burlington|Vermont|44.48|-73.21|America/New_York
Charleston|South Carolina|32.78|-79.93|America/New_York
Charleston|West Virginia|38.35|-81.63|America/New_York
Charlotte|North Carolina|35.23|-80.84|America/New_York
Cheyenne|Wyoming|41.14|-104.82|America/Denver
Chicago|Illinois|41.88|-87.63|America/Chicago
Cincinnati|Ohio|39.10|-84.51|America/New_York
Cleveland|Ohio|41.50|-81.69|America/New_York
Columbus|Ohio|39.96|-83.00|America/New_York
Dallas|Texas|32.78|-96.80|America/Chicago
Denver|Colorado|39.74|-104.99|America/Denver
Des Moines|Iowa|41.59|-93.62|America/Chicago
Detroit|Michigan|42.33|-83.05|America/Detroit
Fairbanks|Alaska|64.84|-147.72|America/Anchorage
Fargo|North Dakota|46.88|-96.79|America/Chicago
Hartford|Connecticut|41.76|-72.67|America/New_York
Honolulu|Hawaii|21.31|-157.86|Pacific/Honolulu
Houston|Texas|29.76|-95.37|America/Chicago
Indianapolis|Indiana|39.77|-86.16|America/Indiana/Indianapolis
Jackson|Mississippi|32.30|-90.18|America/Chicago
Jacksonville|Florida|30.33|-81.66|America/New_York
Kansas City|Missouri|39.10|-94.58|America/Chicago
Las Vegas|Nevada|36.17|-115.14|America/Los_Angeles
Little Rock|Arkansas|34.75|-92.29|America/Chicago
Los Angeles|California|34.05|-118.24|America/Los_Angeles
Louisville|Kentucky|38.25|-85.76|America/Kentucky/Louisville
Manchester|New Hampshire|42.99|-71.46|America/New_York
Memphis|Tennessee|35.15|-90.05|America/Chicago
Miami|Florida|25.76|-80.19|America/New_York
Milwaukee|Wisconsin|43.04|-87.91|America/Chicago
Minneapolis|Minnesota|44.98|-93.27|America/Chicago
Nashville|Tennessee|36.16|-86.78|America/Chicago
New Orleans|Louisiana|29.95|-90.07|America/Chicago
New York|New York|40.71|-74.01|America/New_York
Newark|New Jersey|40.74|-74.17|America/New_York
Oklahoma City|Oklahoma|35.47|-97.52|America/Chicago
Omaha|Nebraska|41.26|-95.93|America/Chicago
Orlando|Florida|28.54|-81.38|America/New_York
Philadelphia|Pennsylvania|39.95|-75.17|America/New_York
Phoenix|Arizona|33.45|-112.07|America/Phoenix
Pittsburgh|Pennsylvania|40.44|-80.00|America/New_York
Portland|Maine|43.66|-70.26|America/New_York
Portland|Oregon|45.52|-122.68|America/Los_Angeles
Providence|Rhode Island|41.82|-71.41|America/New_York
Raleigh|North Carolina|35.78|-78.64|America/New_York
Richmond|Virginia|37.54|-77.44|America/New_York
Rochester|New York|43.16|-77.61|America/New_York
Sacramento|California|38.58|-121.49|America/Los_Angeles
Salt Lake City|Utah|40.76|-111.89|America/Denver
San Antonio|Texas|29.42|-98.49|America/Chicago
San Diego|California|32.72|-117.16|America/Los_Angeles
San Francisco|California|37.77|-122.42|America/Los_Angeles
San Jose|California|37.34|-121.89|America/Los_Angeles
San Juan|Puerto Rico|18.47|-66.11|America/Puerto_Rico
Seattle|Washington|47.61|-122.33|America/Los_Angeles
Sioux Falls|South Dakota|43.55|-96.73|America/Chicago
Spokane|Washington|47.66|-117.43|America/Los_Angeles
St. Louis|Missouri|38.63|-90.20|America/Chicago
Tampa|Florida|27.95|-82.46|America/New_York
Tucson|Arizona|32.22|-110.97|America/Phoenix
Utqiagvik|Alaska|71.29|-156.79|America/Anchorage
Washington|District of Columbia|38.91|-77.04|America/New_York
Wichita|Kansas|37.69|-97.34|America/Chicago
Wilmington|Delaware|39.74|-75.55|America/New_York
Accra|Ghana|5.60|-0.19|Africa/Accra
Addis Ababa|Ethiopia|9.03|38.74|Africa/Addis_Ababa
Amsterdam|Netherlands|52.37|4.90|Europe/Amsterdam
Athens|Greece|37.98|23.73|Europe/Athens
Auckland|New Zealand|-36.85|174.76|Pacific/Auckland
Bangkok|Thailand|13.76|100.50|Asia/Bangkok
Barcelona|Spain|41.39|2.17|Europe/Madrid
Beijing|China|39.90|116.41|Asia/Shanghai
Belfast|United Kingdom|54.60|-5.93|Europe/London
Berlin|Germany|52.52|13.41|Europe/Berlin
Bogota|Colombia|4.71|-74.07|America/Bogota
Brisbane|Australia|-27.47|153.03|Australia/Brisbane
Brussels|Belgium|50.85|4.35|Europe/Brussels
Bucharest|Romania|44.43|26.10|Europe/Bucharest
Budapest|Hungary|47.50|19.04|Europe/Budapest
Buenos Aires|Argentina|-34.60|-58.38|America/Argentina/Buenos_Aires
Cairo|Egypt|30.04|31.24|Africa/Cairo
Calgary|Canada|51.05|-114.07|America/Edmonton
Cape Town|South Africa|-33.92|18.42|Africa/Johannesburg
Cardiff|United Kingdom|51.48|-3.18|Europe/London
Christchurch|New Zealand|-43.53|172.64|Pacific/Auckland
Copenhagen|Denmark|55.68|12.57|Europe/Copenhagen
Delhi|India|28.61|77.21|Asia/Kolkata
Dubai|United Arab Emirates|25.20|55.27|Asia/Dubai
Dublin|Ireland|53.35|-6.26|Europe/Dublin
Edinburgh|United Kingdom|55.95|-3.19|Europe/London
Edmonton|Canada|53.55|-113.49|America/Edmonton
Geneva|Switzerland|46.20|6.14|Europe/Zurich
Glasgow|United Kingdom|55.86|-4.25|Europe/London
Halifax|Canada|44.65|-63.58|America/Halifax
Hanoi|Vietnam|21.03|105.85|Asia/Bangkok
Helsinki|Finland|60.17|24.94|Europe/Helsinki
Hobart|Australia|-42.88|147.33|Australia/Hobart
Hong Kong|China|22.32|114.17|Asia/Hong_Kong
Istanbul|Turkey|41.01|28.98|Europe/Istanbul
Jakarta|Indonesia|-6.21|106.85|Asia/Jakarta
Jerusalem|Israel|31.77|35.21|Asia/Jerusalem
Johannesburg|South Africa|-26.20|28.05|Africa/Johannesburg
Kuala Lumpur|Malaysia|3.14|101.69|Asia/Kuala_Lumpur
Kyiv|Ukraine|50.45|30.52|Europe/Kiev
Lagos|Nigeria|6.52|3.38|Africa/Lagos
Lima|Peru|-12.05|-77.04|America/Lima
Lisbon|Portugal|38.72|-9.14|Europe/Lisbon
London|United Kingdom|51.51|-0.13|Europe/London
Madrid|Spain|40.42|-3.70|Europe/Madrid
Manchester|United Kingdom|53.48|-2.24|Europe/London
Manila|Philippines|14.60|120.98|Asia/Manila
Marrakesh|Morocco|31.63|-8.00|Africa/Casablanca
Melbourne|Australia|-37.81|144.96|Australia/Melbourne
Mexico City|Mexico|19.43|-99.13|America/Mexico_City
Milan|Italy|45.46|9.19|Europe/Rome
Montreal|Canada|45.50|-73.57|America/Toronto
Mumbai|India|19.08|72.88|Asia/Kolkata
Munich|Germany|48.14|11.58|Europe/Berlin
Nairobi|Kenya|-1.29|36.82|Africa/Nairobi
Osaka|Japan|34.69|135.50|Asia/Tokyo
Oslo|Norway|59.91|10.75|Europe/Oslo
Ottawa|Canada|45.42|-75.70|America/Toronto
Paris|France|48.86|2.35|Europe/Paris
Perth|Australia|-31.95|115.86|Australia/Perth
Prague|Czechia|50.08|14.44|Europe/Prague
Quito|Ecuador|-0.18|-78.47|America/Guayaquil
Reykjavik|Iceland|64.15|-21.94|Atlantic/Reykjavik
Riga|Latvia|56.95|24.11|Europe/Riga
Rio de Janeiro|Brazil|-22.91|-43.17|America/Sao_Paulo
Rome|Italy|41.90|12.50|Europe/Rome
Santiago|Chile|-33.45|-70.67|America/Santiago
Sao Paulo|Brazil|-23.55|-46.63|America/Sao_Paulo
Seoul|South Korea|37.57|126.98|Asia/Seoul
Shanghai|China|31.23|121.47|Asia/Shanghai
Singapore|Singapore|1.35|103.82|Asia/Singapore
Stockholm|Sweden|59.33|18.07|Europe/Stockholm
Sydney|Australia|-33.87|151.21|Australia/Sydney
Taipei|Taiwan|25.03|121.57|Asia/Taipei
Tallinn|Estonia|59.44|24.75|Europe/Tallinn
Tokyo|Japan|35.68|139.69|Asia/Tokyo
Toronto|Canada|43.65|-79.38|America/Toronto
Tromso|Norway|69.65|18.96|Europe/Oslo
Vancouver|Canada|49.28|-123.12|America/Vancouver
Vienna|Austria|48.21|16.37|Europe/Vienna
Vilnius|Lithuania|54.69|25.28|Europe/Vilnius
Warsaw|Poland|52.23|21.01|Europe/Warsaw
Wellington|New Zealand|-41.29|174.78|Pacific/Auckland
Winnipeg|Canada|49.90|-97.14|America/Winnipeg
Zurich|Switzerland|47.38|8.54|Europe/Zurich
`.trim().split('\n').map(l => {
  const [name, region, lat, lon, tz] = l.split('|');
  return { id: (name + '-' + region).toLowerCase().replace(/[^a-z]+/g, '-'), name, region, label: `${name}, ${region}`, lat: +lat, lon: +lon, tz };
});
if (typeof module !== 'undefined') module.exports = globalThis.CITIES;
