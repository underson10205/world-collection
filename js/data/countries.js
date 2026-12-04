// World Collection - Combined 193 Countries Registry & Helpers
window.WC_DATA = (() => {
  const REGIONS = {
    asia:          { id: 'asia',          name: 'アジア',       color: '#f59e0b', bg: '#fef3c7', icon: '🏯', bonus: 15000 },
    europe:        { id: 'europe',        name: 'ヨーロッパ',   color: '#3b82f6', bg: '#dbeafe', icon: '🏰', bonus: 15000 },
    africa:        { id: 'africa',        name: 'アフリカ',     color: '#10b981', bg: '#d1fae5', icon: '🦁', bonus: 18000 },
    north_america: { id: 'north_america', name: '北アメリカ',   color: '#ef4444', bg: '#fee2e2', icon: '🗽', bonus: 10000 },
    south_america: { id: 'south_america', name: '南アメリカ',   color: '#8b5cf6', bg: '#ede9fe', icon: '🦜', bonus: 8000  },
    oceania:       { id: 'oceania',       name: 'オセアニア',   color: '#06b6d4', bg: '#cffafe', icon: '🦘', bonus: 8000  }
  };

  const RARITIES = {
    common:     { id: 'common',     label: '★ コモン',         stars: '★',    color: '#64748b', bg: '#f1f5f9', border: '#94a3b8', price: 1500,  sell: 600,   weight: 55 },
    rare:       { id: 'rare',       label: '★★ レア',          stars: '★★',   color: '#2563eb', bg: '#eff6ff', border: '#60a5fa', price: 4500,  sell: 1800,  weight: 30 },
    super_rare: { id: 'super_rare', label: '★★★ スーパーレア', stars: '★★★',  color: '#9333ea', bg: '#faf5ff', border: '#c084fc', price: 15000, sell: 6000,  weight: 12 },
    legend:     { id: 'legend',     label: '★★★★ 超レア',      stars: '★★★★', color: '#d97706', bg: '#fffbeb', border: '#fbbf24', price: 50000, sell: 18000, weight: 3  }
  };

  const COUNTRIES = [
    ...(window.WC_COUNTRIES_PART1 || []),
    ...(window.WC_COUNTRIES_PART2 || []),
    ...(window.WC_COUNTRIES_PART3 || [])
  ];

  const COUNTRY_MAP = {};
  const BY_REGION = {
    asia: [], europe: [], africa: [],
    north_america: [], south_america: [], oceania: []
  };

  for (const c of COUNTRIES) {
    COUNTRY_MAP[c.id] = c;
    if (BY_REGION[c.region]) {
      BY_REGION[c.region].push(c);
    }
  }

  function getCountry(id) {
    return COUNTRY_MAP[id] || null;
  }

  function getRarityInfo(rarity) {
    return RARITIES[rarity] || RARITIES.common;
  }

  function getRegionInfo(region) {
    return REGIONS[region] || REGIONS.asia;
  }

  function pickWeightedCountry(pool, excludeIds = null) {
    let candidates = pool;
    if (excludeIds && excludeIds.size > 0) {
      const filtered = pool.filter(c => !excludeIds.has(c.id));
      if (filtered.length > 0) candidates = filtered;
    }
    if (candidates.length === 0) return COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
    let total = 0;
    for (const c of candidates) total += (RARITIES[c.rarity]?.weight || 10);
    let r = Math.random() * total;
    for (const c of candidates) {
      r -= (RARITIES[c.rarity]?.weight || 10);
      if (r <= 0) return c;
    }
    return candidates[candidates.length - 1];
  }

  // Area-biased random country: 75% current region, 25% worldwide
  function pickAreaBiasedCountry(region) {
    const useRegion = region && BY_REGION[region] && BY_REGION[region].length > 0 && Math.random() < 0.75;
    const pool = useRegion ? BY_REGION[region] : COUNTRIES;
    return pickWeightedCountry(pool);
  }

  return {
    REGIONS,
    RARITIES,
    COUNTRIES,
    COUNTRY_MAP,
    BY_REGION,
    TOTAL_COUNTRIES: COUNTRIES.length,
    getCountry,
    getRarityInfo,
    getRegionInfo,
    pickWeightedCountry,
    pickAreaBiasedCountry
  };
})();
