export type City = {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  tz: string;
};

export const CITIES: City[] = [
  { id: "split-hr", name: "Split", country: "Croatia", lat: 43.5089, lon: 16.4402, tz: "Europe/Zagreb" },
  { id: "zagreb-hr", name: "Zagreb", country: "Croatia", lat: 45.815, lon: 15.9819, tz: "Europe/Zagreb" },
  { id: "rijeka-hr", name: "Rijeka", country: "Croatia", lat: 45.3271, lon: 14.4422, tz: "Europe/Zagreb" },
  { id: "osijek-hr", name: "Osijek", country: "Croatia", lat: 45.555, lon: 18.6955, tz: "Europe/Zagreb" },
  { id: "zadar-hr", name: "Zadar", country: "Croatia", lat: 44.1194, lon: 15.2314, tz: "Europe/Zagreb" },
  { id: "dubrovnik-hr", name: "Dubrovnik", country: "Croatia", lat: 42.6507, lon: 18.0944, tz: "Europe/Zagreb" },
  { id: "pula-hr", name: "Pula", country: "Croatia", lat: 44.8666, lon: 13.8496, tz: "Europe/Zagreb" },
  { id: "sibenik-hr", name: "Šibenik", country: "Croatia", lat: 43.735, lon: 15.8952, tz: "Europe/Zagreb" },
  { id: "ljubljana-si", name: "Ljubljana", country: "Slovenia", lat: 46.0569, lon: 14.5058, tz: "Europe/Ljubljana" },
  { id: "belgrade-rs", name: "Belgrade", country: "Serbia", lat: 44.7866, lon: 20.4489, tz: "Europe/Belgrade" },
  { id: "sarajevo-ba", name: "Sarajevo", country: "Bosnia", lat: 43.8563, lon: 18.4131, tz: "Europe/Sarajevo" },
  { id: "vienna-at", name: "Vienna", country: "Austria", lat: 48.2082, lon: 16.3738, tz: "Europe/Vienna" },
  { id: "munich-de", name: "Munich", country: "Germany", lat: 48.1351, lon: 11.582, tz: "Europe/Berlin" },
  { id: "berlin-de", name: "Berlin", country: "Germany", lat: 52.52, lon: 13.405, tz: "Europe/Berlin" },
  { id: "frankfurt-de", name: "Frankfurt", country: "Germany", lat: 50.1109, lon: 8.6821, tz: "Europe/Berlin" },
  { id: "hamburg-de", name: "Hamburg", country: "Germany", lat: 53.5511, lon: 9.9937, tz: "Europe/Berlin" },
  { id: "zurich-ch", name: "Zurich", country: "Switzerland", lat: 47.3769, lon: 8.5417, tz: "Europe/Zurich" },
  { id: "milan-it", name: "Milan", country: "Italy", lat: 45.4642, lon: 9.19, tz: "Europe/Rome" },
  { id: "rome-it", name: "Rome", country: "Italy", lat: 41.9028, lon: 12.4964, tz: "Europe/Rome" },
  { id: "venice-it", name: "Venice", country: "Italy", lat: 45.4408, lon: 12.3155, tz: "Europe/Rome" },
  { id: "paris-fr", name: "Paris", country: "France", lat: 48.8566, lon: 2.3522, tz: "Europe/Paris" },
  { id: "lyon-fr", name: "Lyon", country: "France", lat: 45.764, lon: 4.8357, tz: "Europe/Paris" },
  { id: "madrid-es", name: "Madrid", country: "Spain", lat: 40.4168, lon: -3.7038, tz: "Europe/Madrid" },
  { id: "barcelona-es", name: "Barcelona", country: "Spain", lat: 41.3851, lon: 2.1734, tz: "Europe/Madrid" },
  { id: "lisbon-pt", name: "Lisbon", country: "Portugal", lat: 38.7223, lon: -9.1393, tz: "Europe/Lisbon" },
  { id: "london-gb", name: "London", country: "United Kingdom", lat: 51.5074, lon: -0.1278, tz: "Europe/London" },
  { id: "manchester-gb", name: "Manchester", country: "United Kingdom", lat: 53.4808, lon: -2.2426, tz: "Europe/London" },
  { id: "amsterdam-nl", name: "Amsterdam", country: "Netherlands", lat: 52.3676, lon: 4.9041, tz: "Europe/Amsterdam" },
  { id: "brussels-be", name: "Brussels", country: "Belgium", lat: 50.8503, lon: 4.3517, tz: "Europe/Brussels" },
  { id: "prague-cz", name: "Prague", country: "Czechia", lat: 50.0755, lon: 14.4378, tz: "Europe/Prague" },
  { id: "budapest-hu", name: "Budapest", country: "Hungary", lat: 47.4979, lon: 19.0402, tz: "Europe/Budapest" },
  { id: "warsaw-pl", name: "Warsaw", country: "Poland", lat: 52.2297, lon: 21.0122, tz: "Europe/Warsaw" },
  { id: "krakow-pl", name: "Kraków", country: "Poland", lat: 50.0647, lon: 19.945, tz: "Europe/Warsaw" },
  { id: "athens-gr", name: "Athens", country: "Greece", lat: 37.9838, lon: 23.7275, tz: "Europe/Athens" },
  { id: "istanbul-tr", name: "Istanbul", country: "Turkey", lat: 41.0082, lon: 28.9784, tz: "Europe/Istanbul" },
  { id: "moscow-ru", name: "Moscow", country: "Russia", lat: 55.7558, lon: 37.6173, tz: "Europe/Moscow" },
  { id: "stockholm-se", name: "Stockholm", country: "Sweden", lat: 59.3293, lon: 18.0686, tz: "Europe/Stockholm" },
  { id: "oslo-no", name: "Oslo", country: "Norway", lat: 59.9139, lon: 10.7522, tz: "Europe/Oslo" },
  { id: "copenhagen-dk", name: "Copenhagen", country: "Denmark", lat: 55.6761, lon: 12.5683, tz: "Europe/Copenhagen" },
  { id: "helsinki-fi", name: "Helsinki", country: "Finland", lat: 60.1699, lon: 24.9384, tz: "Europe/Helsinki" },
  { id: "dublin-ie", name: "Dublin", country: "Ireland", lat: 53.3498, lon: -6.2603, tz: "Europe/Dublin" },
  { id: "newyork-us", name: "New York", country: "United States", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
  { id: "boston-us", name: "Boston", country: "United States", lat: 42.3601, lon: -71.0589, tz: "America/New_York" },
  { id: "washington-us", name: "Washington", country: "United States", lat: 38.9072, lon: -77.0369, tz: "America/New_York" },
  { id: "miami-us", name: "Miami", country: "United States", lat: 25.7617, lon: -80.1918, tz: "America/New_York" },
  { id: "chicago-us", name: "Chicago", country: "United States", lat: 41.8781, lon: -87.6298, tz: "America/Chicago" },
  { id: "houston-us", name: "Houston", country: "United States", lat: 29.7604, lon: -95.3698, tz: "America/Chicago" },
  { id: "denver-us", name: "Denver", country: "United States", lat: 39.7392, lon: -104.9903, tz: "America/Denver" },
  { id: "losangeles-us", name: "Los Angeles", country: "United States", lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles" },
  { id: "sanfrancisco-us", name: "San Francisco", country: "United States", lat: 37.7749, lon: -122.4194, tz: "America/Los_Angeles" },
  { id: "seattle-us", name: "Seattle", country: "United States", lat: 47.6062, lon: -122.3321, tz: "America/Los_Angeles" },
  { id: "toronto-ca", name: "Toronto", country: "Canada", lat: 43.6532, lon: -79.3832, tz: "America/Toronto" },
  { id: "vancouver-ca", name: "Vancouver", country: "Canada", lat: 49.2827, lon: -123.1207, tz: "America/Vancouver" },
  { id: "mexicocity-mx", name: "Mexico City", country: "Mexico", lat: 19.4326, lon: -99.1332, tz: "America/Mexico_City" },
  { id: "saopaulo-br", name: "São Paulo", country: "Brazil", lat: -23.5558, lon: -46.6396, tz: "America/Sao_Paulo" },
  { id: "riodejaneiro-br", name: "Rio de Janeiro", country: "Brazil", lat: -22.9068, lon: -43.1729, tz: "America/Sao_Paulo" },
  { id: "buenosaires-ar", name: "Buenos Aires", country: "Argentina", lat: -34.6037, lon: -58.3816, tz: "America/Argentina/Buenos_Aires" },
  { id: "santiago-cl", name: "Santiago", country: "Chile", lat: -33.4489, lon: -70.6693, tz: "America/Santiago" },
  { id: "lima-pe", name: "Lima", country: "Peru", lat: -12.0464, lon: -77.0428, tz: "America/Lima" },
  { id: "bogota-co", name: "Bogotá", country: "Colombia", lat: 4.711, lon: -74.0721, tz: "America/Bogota" },
  { id: "cairo-eg", name: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357, tz: "Africa/Cairo" },
  { id: "lagos-ng", name: "Lagos", country: "Nigeria", lat: 6.5244, lon: 3.3792, tz: "Africa/Lagos" },
  { id: "nairobi-ke", name: "Nairobi", country: "Kenya", lat: -1.2921, lon: 36.8219, tz: "Africa/Nairobi" },
  { id: "johannesburg-za", name: "Johannesburg", country: "South Africa", lat: -26.2041, lon: 28.0473, tz: "Africa/Johannesburg" },
  { id: "casablanca-ma", name: "Casablanca", country: "Morocco", lat: 33.5731, lon: -7.5898, tz: "Africa/Casablanca" },
  { id: "dubai-ae", name: "Dubai", country: "United Arab Emirates", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai" },
  { id: "telaviv-il", name: "Tel Aviv", country: "Israel", lat: 32.0853, lon: 34.7818, tz: "Asia/Jerusalem" },
  { id: "tehran-ir", name: "Tehran", country: "Iran", lat: 35.6892, lon: 51.389, tz: "Asia/Tehran" },
  { id: "mumbai-in", name: "Mumbai", country: "India", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata" },
  { id: "delhi-in", name: "Delhi", country: "India", lat: 28.7041, lon: 77.1025, tz: "Asia/Kolkata" },
  { id: "bangalore-in", name: "Bengaluru", country: "India", lat: 12.9716, lon: 77.5946, tz: "Asia/Kolkata" },
  { id: "karachi-pk", name: "Karachi", country: "Pakistan", lat: 24.8607, lon: 67.0011, tz: "Asia/Karachi" },
  { id: "dhaka-bd", name: "Dhaka", country: "Bangladesh", lat: 23.8103, lon: 90.4125, tz: "Asia/Dhaka" },
  { id: "bangkok-th", name: "Bangkok", country: "Thailand", lat: 13.7563, lon: 100.5018, tz: "Asia/Bangkok" },
  { id: "singapore-sg", name: "Singapore", country: "Singapore", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore" },
  { id: "jakarta-id", name: "Jakarta", country: "Indonesia", lat: -6.2088, lon: 106.8456, tz: "Asia/Jakarta" },
  { id: "manila-ph", name: "Manila", country: "Philippines", lat: 14.5995, lon: 120.9842, tz: "Asia/Manila" },
  { id: "hanoi-vn", name: "Hanoi", country: "Vietnam", lat: 21.0285, lon: 105.8542, tz: "Asia/Ho_Chi_Minh" },
  { id: "hochiminh-vn", name: "Ho Chi Minh City", country: "Vietnam", lat: 10.8231, lon: 106.6297, tz: "Asia/Ho_Chi_Minh" },
  { id: "hongkong-hk", name: "Hong Kong", country: "Hong Kong", lat: 22.3193, lon: 114.1694, tz: "Asia/Hong_Kong" },
  { id: "taipei-tw", name: "Taipei", country: "Taiwan", lat: 25.033, lon: 121.5654, tz: "Asia/Taipei" },
  { id: "seoul-kr", name: "Seoul", country: "South Korea", lat: 37.5665, lon: 126.978, tz: "Asia/Seoul" },
  { id: "tokyo-jp", name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503, tz: "Asia/Tokyo" },
  { id: "osaka-jp", name: "Osaka", country: "Japan", lat: 34.6937, lon: 135.5023, tz: "Asia/Tokyo" },
  { id: "beijing-cn", name: "Beijing", country: "China", lat: 39.9042, lon: 116.4074, tz: "Asia/Shanghai" },
  { id: "shanghai-cn", name: "Shanghai", country: "China", lat: 31.2304, lon: 121.4737, tz: "Asia/Shanghai" },
  { id: "guangzhou-cn", name: "Guangzhou", country: "China", lat: 23.1291, lon: 113.2644, tz: "Asia/Shanghai" },
  { id: "shenzhen-cn", name: "Shenzhen", country: "China", lat: 22.5431, lon: 114.0579, tz: "Asia/Shanghai" },
  { id: "chengdu-cn", name: "Chengdu", country: "China", lat: 30.5728, lon: 104.0668, tz: "Asia/Shanghai" },
  { id: "sydney-au", name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney" },
  { id: "melbourne-au", name: "Melbourne", country: "Australia", lat: -37.8136, lon: 144.9631, tz: "Australia/Melbourne" },
  { id: "brisbane-au", name: "Brisbane", country: "Australia", lat: -27.4698, lon: 153.0251, tz: "Australia/Brisbane" },
  { id: "perth-au", name: "Perth", country: "Australia", lat: -31.9505, lon: 115.8605, tz: "Australia/Perth" },
  { id: "auckland-nz", name: "Auckland", country: "New Zealand", lat: -36.8509, lon: 174.7645, tz: "Pacific/Auckland" },
];

export function searchCities(q: string, limit = 8): City[] {
  const s = q.trim().toLowerCase();
  if (!s) return CITIES.slice(0, limit);
  const scored = CITIES.map((c) => {
    const name = c.name.toLowerCase();
    const country = c.country.toLowerCase();
    let score = 0;
    if (name.startsWith(s)) score += 100;
    else if (name.includes(s)) score += 60;
    if (country.startsWith(s)) score += 40;
    else if (country.includes(s)) score += 20;
    return { c, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name));
  return scored.slice(0, limit).map((x) => x.c);
}

export function cityById(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}
