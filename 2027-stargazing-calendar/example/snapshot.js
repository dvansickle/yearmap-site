(function (root) {
  'use strict';

  // Predicted maxima from the International Meteor Organization's 2027 calendar.
  const showers = [
    ['quadrantids', '01-04', 'Quadrantids. Expected peak around 03:25 UTC. Check the local night of Jan 3–4 from northern latitudes.'],
    ['lyrids', '04-23', 'Lyrids. The bright waning Moon can wash out faint meteors.'],
    ['eta-aquariids', '05-06', 'Eta Aquariids. Expected peak around 09:00 UTC. Check the hours before dawn, especially at tropical and southern latitudes. The peak falls near new moon.'],
    ['southern-delta-aquariids', '07-31', 'Southern Delta Aquariids. Look after midnight from southern or tropical latitudes. Check local moonrise and twilight.'],
    ['perseids', '08-13', 'Perseids. Expected peak around 08:00–10:00 UTC. Look for darkness after the waxing Moon sets and before dawn.'],
    ['aurigids', '09-01', 'Aurigids. The peak falls close to new moon. A smaller shower with favorable moonlight in 2027.'],
    ['geminids', '12-14', 'Geminids. Expected peak around 20:00 UTC. The nearly full Moon will hide many faint meteors.'],
    ['ursids', '12-23', 'Ursids. Expected peak around 04:00 UTC. Best placed from northern latitudes.'],
  ];

  // Primary lunar phases from the U.S. Naval Observatory, in Universal Time.
  const newMoons = [
    ['01-07', '20:24'], ['02-06', '15:56'], ['03-08', '09:29'],
    ['04-06', '23:51'], ['05-06', '10:58'], ['06-04', '19:40'],
    ['07-04', '03:02'], ['08-02', '10:05'], ['08-31', '17:41'],
    ['09-30', '02:36'], ['10-29', '13:36'], ['11-28', '03:24'],
    ['12-27', '20:12'],
  ];
  const fullMoons = [
    ['01-22', '12:17'], ['02-20', '23:23'], ['03-22', '10:44'],
    ['04-20', '22:27'], ['05-20', '10:59'], ['06-19', '00:44'],
    ['07-18', '15:45'], ['08-17', '07:29'], ['09-15', '23:03'],
    ['10-15', '13:47'], ['11-14', '03:26'], ['12-13', '16:09'],
  ];

  function nearbyDate(date, offset) {
    const day = new Date(`${date}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + offset);
    return day.toISOString().slice(0, 10);
  }

  const snapshot = {
    v: 1,
    app: 'YearMap',
    year: 2027,
    title: '2027 Stargazing Calendar',
    createdAt: '2026-12-20T12:00:00Z',
    categories: [
      { id: 'meteor-showers', label: 'Meteor shower peaks', color: '#ff6b6b' },
      { id: 'dark-sky', label: 'Dark-sky windows', color: '#4d9be6' },
      { id: 'full-moons', label: 'Full moons', color: '#f5a623' },
    ],
    ranges: [
      ...showers.map(([id, date, note]) => ({
        id, categoryId: 'meteor-showers', startDate: `2027-${date}`, endDate: `2027-${date}`,
        note: `${note} Date uses UTC. Source: International Meteor Organization.`,
      })),
      ...newMoons.map(([date, time]) => ({
        id: `dark-sky-${date}`, categoryId: 'dark-sky',
        startDate: nearbyDate(`2027-${date}`, -2), endDate: nearbyDate(`2027-${date}`, 2),
        note: `Five-date planning window around the new moon on ${date} at ${time} UTC. Check local twilight, moonrise, moonset, and weather. Source: U.S. Naval Observatory.`,
      })),
      ...fullMoons.map(([date, time]) => ({
        id: `full-moon-${date}`, categoryId: 'full-moons',
        startDate: `2027-${date}`, endDate: `2027-${date}`,
        note: `Full moon at ${time} UTC. The Moon also looks nearly full on the neighboring nights. Source: U.S. Naval Observatory.`,
      })),
    ],
    settings: { alignWeekdays: true, weekendHighlight: true },
  };

  function createPath() {
    const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
    const binary = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `/view/?sample=1&source=stargazing-2027#ym1.json.${encoded}`;
  }

  const example = { createPath, snapshot };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = example;
  } else {
    root.YearMapStargazingExample = example;
  }
})(globalThis);
