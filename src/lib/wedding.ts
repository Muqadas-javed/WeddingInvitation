// All invitation details live here — edit names / text in one place.
export const wedding = {
  bride: "Muqaddas",
  brideFull: "Muqaddas Javed Kayani",
  groom: "Zain",
  groomFull: "Zain Malik",
  // 9 January 2027, 1:00 PM Pakistan Standard Time (UTC+5)
  dateISO: "2027-01-09T13:00:00+05:00",
  dayName: "Saturday",
  day: "09",
  month: "January",
  year: "2027",
  time: "1:00 PM",
  venueName: "Riva Marquee by Al Hameed",
  venueAddress: "Wallayat Complex, Phase 7, Islamabad",
  mapsQuery: "Riva Marquee by Al Hameed, Wallayat Complex, Phase 7, Islamabad",
};

// Background music: the song file in /public/data.
// bismillah.mp3 is already trimmed to 0:25–1:25 of the original song, so it plays from the start and loops.
// (To play only part of a file instead, set start/end in seconds, e.g. start: 42, end: 78.)
export const music = {
  src: "/data/bismillah.mp3",
  start: 0,
  end: null as number | null,
};

const q = encodeURIComponent(wedding.mapsQuery);

export const mapsEmbedUrl = `https://www.google.com/maps?q=${q}&z=16&output=embed`;
export const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${q}`;

// Google Calendar link (times in UTC: 1 PM PKT = 08:00 UTC, 5 hours long)
export const calendarUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(`Wedding of ${wedding.bride} & ${wedding.groom}`)}` +
  "&dates=20270109T080000Z/20270109T130000Z" +
  `&location=${q}` +
  `&details=${encodeURIComponent("We would be honoured to have you with us.")}`;
