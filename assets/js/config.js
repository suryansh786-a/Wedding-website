/* =====================================================================
   WEDDING CONFIG — the ONLY file you need to edit for a new client.
   Duplicate the project, fill this in, add photos to assets/img/, deploy.
   ===================================================================== */
window.WEDDING = {
  // ---------- Couple ----------
  bride: { name: "Meera", fullName: "Meera Sharma", photo: "" },
  groom: { name: "Aarav", fullName: "Aarav Malhotra", photo: "" },
  // Who appears first in "X weds Y"
  order: "groom", // "groom" | "bride"

  // Main wedding date/time (ISO, with Indian timezone offset)
  weddingDate: "2027-02-14T19:30:00+05:30",
  city: "Udaipur, Rajasthan",
  hashtag: "#AaravKiMeera",

  // Invocation shown at the very top (set to "" to hide)
  invocation: "॥ श्री गणेशाय नमः ॥",
  invocationLine:
    "Vakratunda Mahakaya Suryakoti Samaprabha, Nirvighnam Kuru Me Deva Sarva Karyeshu Sarvada",

  tagline: "Two souls, one journey — and we want you there.",

  // ---------- Theme ----------
  // "royal"  : maroon, gold & ivory (Rajasthani palace)
  // "temple" : marigold, green & ivory (South Indian)
  // "blush"  : pastel pink & sage (modern mehndi)
  theme: "royal",

  // Background music (put an mp3 in assets/audio/ — leave "" for none)
  music: "",

  // ---------- Families ----------
  families: {
    groom: {
      title: "The Malhotra Family",
      blessings: "Late Smt. Kamla Devi & Late Sh. Raghunath Malhotra",
      parents: "Mrs. Sunita & Mr. Rajesh Malhotra",
      members: ["Kabir Malhotra (Brother)", "Ananya & Rohan Kapoor (Sister & Jiju)"],
    },
    bride: {
      title: "The Sharma Family",
      blessings: "Smt. Shanti Devi & Sh. Mohanlal Sharma",
      parents: "Mrs. Rekha & Mr. Vikram Sharma",
      members: ["Ishaan Sharma (Brother)", "Diya Sharma (Sister)"],
    },
  },

  // ---------- Our story ----------
  story: [
    { year: "2019", title: "First Hello", text: "A shared umbrella outside a Pune café during the first monsoon rain." },
    { year: "2021", title: "Long Distance", text: "Bengaluru to Delhi — 2,100 km, a thousand video calls and too many chai emojis." },
    { year: "2025", title: "The Question", text: "At sunset on Lake Pichola, he asked. She said yes before he finished." },
    { year: "2027", title: "Forever", text: "Seven pheras, seven promises, and every one of you as our witness." },
  ],

  // ---------- Events (functions) ----------
  // `id` is used in personalised guest links to choose which events a guest sees.
  events: [
    {
      id: "haldi", name: "Haldi", subtitle: "A splash of turmeric & laughter",
      date: "2027-02-13T10:00:00+05:30", end: "2027-02-13T13:00:00+05:30",
      venue: "Poolside Lawns, The Leela Palace", address: "Lake Pichola, Udaipur",
      map: "https://maps.google.com/?q=The+Leela+Palace+Udaipur",
      dress: "Shades of yellow", icon: "haldi", color: "#f2b632",
    },
    {
      id: "mehndi", name: "Mehndi", subtitle: "Henna, music & mischief",
      date: "2027-02-13T16:00:00+05:30", end: "2027-02-13T19:00:00+05:30",
      venue: "Courtyard, The Leela Palace", address: "Lake Pichola, Udaipur",
      map: "https://maps.google.com/?q=The+Leela+Palace+Udaipur",
      dress: "Greens & florals", icon: "mehndi", color: "#5f8b4c",
    },
    {
      id: "sangeet", name: "Sangeet", subtitle: "One night, two families, endless dance",
      date: "2027-02-13T20:00:00+05:30", end: "2027-02-14T01:00:00+05:30",
      venue: "Grand Ballroom, The Leela Palace", address: "Lake Pichola, Udaipur",
      map: "https://maps.google.com/?q=The+Leela+Palace+Udaipur",
      dress: "Indo-western glam", icon: "sangeet", color: "#8e3b8f",
    },
    {
      id: "wedding", name: "Wedding", subtitle: "Baraat, Varmala & Pheras",
      date: "2027-02-14T19:30:00+05:30", end: "2027-02-14T23:59:00+05:30",
      venue: "Jag Mandir Island Palace", address: "Lake Pichola, Udaipur",
      map: "https://maps.google.com/?q=Jag+Mandir+Udaipur",
      dress: "Traditional — reds & golds", icon: "wedding", color: "#a4161a",
    },
    {
      id: "reception", name: "Reception", subtitle: "Dinner under the stars",
      date: "2027-02-15T20:00:00+05:30", end: "2027-02-15T23:30:00+05:30",
      venue: "Lakeside Terrace, Taj Lake Palace", address: "Lake Pichola, Udaipur",
      map: "https://maps.google.com/?q=Taj+Lake+Palace+Udaipur",
      dress: "Black tie / evening wear", icon: "reception", color: "#1d3557",
    },
  ],

  // ---------- Travel & stay ----------
  travel: [
    { title: "By Air", text: "Maharana Pratap Airport (UDR) is 25 min from the venue. Our team will receive you." },
    { title: "Stay", text: "Rooms are reserved for you at The Leela Palace, 12–16 Feb. Just tell us your arrival time." },
    { title: "Help Desk", text: "Call Kabir on +91 98765 43210 for anything — pickups, rooms, or a missing safa." },
  ],

  // ---------- RSVP ----------
  rsvp: {
    deadline: "2027-01-20",
    // RSVPs open WhatsApp with a pre-filled message to this number (country code, no +)
    whatsapp: "919876543210",
    // Optional: Google Apps Script web-app URL to also log RSVPs in a Google Sheet.
    // See README → "RSVP to Google Sheets". Leave "" to disable.
    sheetEndpoint: "",
  },

  // ---------- Memories (after the wedding) ----------
  memories: {
    // Automatically switches to "memories mode" this many days after weddingDate.
    // Force it with ?mode=memories in the URL for previews.
    switchAfterDays: 2,
    thankYou: "Thank you for dancing, crying, eating and blessing us. These are our memories — and yours.",
    // Link where guests can upload their photos (Google Drive folder / Photos album)
    uploadLink: "https://photos.google.com/",
    // Photos: { src, caption, tall } — leave src empty to show a decorative placeholder
    photos: [
      { src: "", caption: "Haldi giggles", tall: true },
      { src: "", caption: "Mehndi patterns" },
      { src: "", caption: "Sangeet night" },
      { src: "", caption: "The Varmala", tall: true },
      { src: "", caption: "Seven pheras" },
      { src: "", caption: "Vidaai" },
      { src: "", caption: "Family portrait", tall: true },
      { src: "", caption: "Reception toast" },
    ],
  },

  // ---------- Agency credit (footer) ----------
  credit: { name: "Excellence Web Services", url: "https://www.excellencegroupofinstitutes.com/web-services" },
};
