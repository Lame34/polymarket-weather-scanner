/**
 * Parse une question Polymarket pour extraire ville et date
 * Gère plusieurs formats de questions
 */
export function parseMarketQuestion(question) {
  if (!question) return null;

  const q = question.trim();

  // Patterns pour différents formats de questions Polymarket
  const patterns = [
    // "Highest temperature in NYC on January 25?"
    /(?:highest|lowest|max|min|maximum|minimum)\s+(?:temp|temperature)\s+in\s+([A-Za-z\s.]+?)\s+on\s+(\w+)\s+(\d+)/i,

    // "What will the high be in NYC on January 25?"
    /(?:what\s+will\s+)?(?:the\s+)?(?:high|low)\s+(?:be\s+)?in\s+([A-Za-z\s.]+?)\s+on\s+(\w+)\s+(\d+)/i,

    // "NYC high temperature January 25"
    /^([A-Za-z\s.]+?)\s+(?:high|low|max|min)\s+(?:temp|temperature)?\s*(\w+)\s+(\d+)/i,

    // "High in NYC on Jan 25?"
    /(?:high|low)\s+in\s+([A-Za-z\s.]+?)\s+(?:on\s+)?(\w+)\s+(\d+)/i,

    // "NYC temperature on January 25"
    /([A-Za-z\s.]+?)\s+(?:temp|temperature)\s+(?:on\s+)?(\w+)\s+(\d+)/i,

    // "January 25 NYC high"
    /(\w+)\s+(\d+)\s+([A-Za-z\s.]+?)\s+(?:high|low|temp)/i,

    // Format avec virgule : "High temperature in New York, NY on January 25"
    /(?:high|low|max|min)\s+(?:temp|temperature)\s+in\s+([A-Za-z\s.,]+?)\s+on\s+(\w+)\s+(\d+)/i,
  ];

  for (const pattern of patterns) {
    const match = q.match(pattern);
    if (match) {
      // Certains patterns ont la date avant la ville
      let cityName, month, day;

      if (/^\w+$/.test(match[1]) && !isNaN(parseInt(match[2]))) {
        // Format "January 25 NYC"
        month = match[1];
        day = parseInt(match[2]);
        cityName = match[3];
      } else {
        cityName = match[1];
        month = match[2];
        day = parseInt(match[3]);
      }

      // Nettoyer le nom de ville
      cityName = cityName
        .replace(/,\s*\w{2}$/, '') // Enlever ", NY", ", CA", etc.
        .replace(/\s+/g, ' ')
        .trim();

      return { cityName, month, day, raw: q };
    }
  }

  // Dernier recours : chercher des patterns simples
  const cityMatch = q.match(/in\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
  const dateMatch = q.match(/(\w+)\s+(\d{1,2})/);

  if (cityMatch && dateMatch) {
    return {
      cityName: cityMatch[1].trim(),
      month: dateMatch[1],
      day: parseInt(dateMatch[2]),
      raw: q,
    };
  }

  return null;
}

/**
 * Calcule le nombre de jours entre aujourd'hui et une date
 */
export function getDaysAhead(month, day) {
  const months = {
    january: 0, jan: 0,
    february: 1, feb: 1,
    march: 2, mar: 2,
    april: 3, apr: 3,
    may: 4,
    june: 5, jun: 5,
    july: 6, jul: 6,
    august: 7, aug: 7,
    september: 8, sep: 8, sept: 8,
    october: 9, oct: 9,
    november: 10, nov: 10,
    december: 11, dec: 11,
  };

  const monthIndex = months[month?.toLowerCase()];
  if (monthIndex === undefined) return 0;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  let year = now.getFullYear();
  let target = new Date(year, monthIndex, day);
  target.setHours(0, 0, 0, 0);

  // Si la date est passée, c'est l'année prochaine
  if (target < now) {
    target.setFullYear(year + 1);
  }

  const diffMs = target - now;
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
}

/**
 * Parse un bracket de température
 */
export function parseBracket(bracket) {
  if (!bracket) return null;

  const b = bracket.trim();

  // "34-35°F" ou "34-35 F" ou "34-35"
  const rangeMatch = b.match(/(-?\d+(?:\.\d+)?)\s*[-–]\s*(-?\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    const min = parseFloat(rangeMatch[1]);
    const max = parseFloat(rangeMatch[2]);
    return { min, max, mid: (min + max) / 2 };
  }

  // "38°F or more" ou "38+ F"
  const orMoreMatch = b.match(/(-?\d+(?:\.\d+)?)\s*(?:°[FC])?\s*(?:or more|\+|and above|or higher)/i);
  if (orMoreMatch) {
    const base = parseFloat(orMoreMatch[1]);
    return { min: base, max: base + 15, mid: base + 7.5 };
  }

  // "30°F or less" ou "under 30"
  const orLessMatch = b.match(/(-?\d+(?:\.\d+)?)\s*(?:°[FC])?\s*(?:or less|or lower|and below|or under)/i);
  if (orLessMatch) {
    const base = parseFloat(orLessMatch[1]);
    return { min: base - 15, max: base, mid: base - 7.5 };
  }

  // "under 30" ou "below 30"
  const underMatch = b.match(/(?:under|below)\s*(-?\d+(?:\.\d+)?)/i);
  if (underMatch) {
    const base = parseFloat(underMatch[1]);
    return { min: base - 15, max: base, mid: base - 7.5 };
  }

  // "over 38" ou "above 38"
  const overMatch = b.match(/(?:over|above)\s*(-?\d+(?:\.\d+)?)/i);
  if (overMatch) {
    const base = parseFloat(overMatch[1]);
    return { min: base, max: base + 15, mid: base + 7.5 };
  }

  // Single value: "-2°C", "35°F", "1°C" (exact temperature bracket)
  const singleMatch = b.match(/^(-?\d+(?:\.\d+)?)\s*°[FC]?$/);
  if (singleMatch) {
    const val = parseFloat(singleMatch[1]);
    return { min: val - 0.5, max: val + 0.5, mid: val };
  }

  return null;
}

/**
 * Detect temperature unit from bracket string
 */
export function detectUnit(bracket) {
  if (!bracket) return 'F';

  if (bracket.includes('°C') || bracket.includes('C)') || bracket.toLowerCase().includes('celsius')) {
    return 'C';
  }

  return 'F'; // Default to Fahrenheit
}
