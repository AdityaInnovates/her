/* ------------------------------------------------------------------
   Everything personal lives here. Edit the words, dates and photos,
   save, and refresh the page. No other file needs to change.
------------------------------------------------------------------ */
window.CONFIG = {
  // Passcode = her birthday as DDMMYYYY (20 December 2005)
  passcode: "20122005",

  name: "Manisha",
  from: "Aditya",

  // Her birth date (month is 1-12)
  birthday: { y: 2005, m: 12, d: 20 },

  // Optional. Add the day you got together to show a "days with you" counter.
  // Example: "2024-02-14". Leave null to hide it.
  togetherSince: null,

  // The photo inside the coronation frame (set to null to show a gold "M" instead).
  portrait: "assets/photos/m1.jpg",

  // Polaroid gallery. Add, remove or reorder freely.
  photos: [
    { src: "assets/photos/m1.jpg", caption: "That laugh. Illegal levels of beautiful." },
    { src: "assets/photos/m2.jpg", caption: "Pretending to be annoyed. Failing." },
    { src: "assets/photos/m5.jpg", caption: "Smirk detected. I'm in trouble." },
    { src: "assets/photos/m3.jpg", caption: "Soft smile, loud heartbeat. Mine." },
    { src: "assets/photos/m4.jpg", caption: "Queen mode: on." }
  ],

  // Short clips. Each plays on tap with sound.
  videos: [
    { src: "assets/videos/v1.mp4", poster: "assets/videos/v1.jpg", caption: "Moment one" },
    { src: "assets/videos/v2.mp4", poster: "assets/videos/v2.jpg", caption: "Moment two" },
    { src: "assets/videos/v3.mp4", poster: "assets/videos/v3.jpg", caption: "Moment three" }
  ],

  // Shown under the wrong-passcode shake, one after another.
  wrongMessages: [
    "Hmm... even your boyfriend knows this date by heart. Try again \u{1F60F}",
    "Nope. Think of the day the world got luckier.",
    "Wrong! I still love how hard you're trying, Queen.",
    "Format is DD MM YYYY. The best day of the whole year, remember?",
    "Okay, now you're just making me wait. Dramatic. I like it."
  ],

  // Our story. Add a photo to any memory with  photo: "assets/photos/us1.jpg"
  memories: [
    { date: "The beginning", title: "Hello, Manisha",
      text: "I didn't know it yet, but my whole life had just changed direction." },
    { date: "Soon after", title: "You became my favourite person",
      text: "Somewhere between the first laugh and the last goodnight, you became the one I look for first." },
    { date: "Every day since", title: "My safe place",
      text: "Good days, grumpy days, long calls, silly fights that end in smiles. All of it is my favourite." },
    { date: "Right now", title: "Shimla and me",
      text: "Miles apart, still pointing in exactly the same direction." },
    { date: "Very soon", title: "One home",
      text: "You, me, and a fridge full of choco chip pastries." }
  ],

  decrees: [
    { n: "I",   t: "The Queen is never wrong." },
    { n: "II",  t: "If the Queen appears to be wrong, see Decree I." },
    { n: "III", t: "The royal pastry supplier (me) must deliver choco chip on demand." },
    { n: "IV",  t: "Hugs are due daily. Interest accrues." },
    { n: "V",   t: "The Queen is allowed to be dramatic. Her subject will simply admire it." },
    { n: "VI",  t: "Her subject is hopelessly, permanently, ridiculously in love with her." }
  ],

  report: [
    { label: "Smile", score: 100, note: "Dangerous. Should come with a warning label." },
    { label: "Pastry appetite", score: 100, note: "Choco chip only. I have seen what happens when it's missing." },
    { label: "Queen energy", score: 100, note: "Unbothered, unmatched, unfairly pretty." },
    { label: "Always being right", score: 100, note: "Per Royal Decree I. Not up for discussion." },
    { label: "Cuteness when annoyed", score: 140, over: true, note: "Scale broken. Please stop. (Do not stop.)" },
    { label: "Annoying", score: 2, note: "Only when you steal my food. Still cute." }
  ],
  reportFinal: "Final grade: A+++  (the only examiner is my heart, and it is extremely biased)",

  reasons: [
    "Your laugh. It fixes my whole day in two seconds.",
    "The way you pretend to be mad at me and fail to hide the smile.",
    "You take choco chip pastry as seriously as a queen takes her crown.",
    "You look at me like I'm worth believing in.",
    "You make me want to come home earlier. Soon, to the same home.",
    "Because you're you. (Okay, and the smile. And the eyes. I'll stop.)"
  ],

  terms: [
    "I will steal his hoodies and never return them.",
    "I understand he will miss me excessively and ask \"did you eat?\" at least twice a day.",
    "I accept that I am the Queen and he is the royal pastry supplier.",
    "I will not look this cute on video calls without giving a warning first.",
    "I agree to marry him eventually. (Fine print: \"eventually\" means soon.)"
  ],

  future: [
    { h: "One address", p: "Your toothbrush next to mine. Your slippers stolen by my feet." },
    { h: "One fridge", p: "Stocked with choco chip pastries. A Queen's emergency reserve." },
    { h: "One name on the door", p: "And a very long wedding playlist that you will definitely overrule." },
    { h: "One forever", p: "Starting with a yes." }
  ],

  letter: [
    "My dearest Manisha,",
    "Today you turn 21, and somehow the world got even luckier than it was the day you arrived.",
    "I don't have a big enough word for what you are to me, so I'll say it the simple way: you are my everything.",
    "You're the first person I want to tell good news to, and the one I reach for on the bad days. You make hard things feel light and ordinary days feel like festivals.",
    "I know Shimla and I are miles apart right now, and yes, I'm a little jealous of those mountains for getting to look at you every day. But distance is only a temporary glitch, and I'm working on the fix.",
    "I want the day we live together. I want to wake up and find you stealing the blanket, then steal it back and lose. I want to marry you, soon, and say \"my wife\" out loud like it's the best thing I've ever said.",
    "Until then, here is my promise: I'll keep choosing you every single day, on the good ones and the grumpy ones. (Especially the grumpy ones. You're cute when you're grumpy. Don't tell anyone I said that.)",
    "Happy 21st, my Queen."
  ],

  finalLine: "And your real present? It's waiting. Come find me."
};
