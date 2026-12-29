// The help library (in2min2.com/help; owner, 27 Nov 2026): short answers to
// every "how do I…" a host asks, so people can help themselves. Plain data, no
// CMS and no library: each article is a title, a short line and a few blocks.
// Later the same articles are the answers an AI email helper may quote, so
// they must match the app exactly. Only write what is built: no gifts, menus
// or printable itineraries yet. Words: simple British English for readers
// whose first language may not be English. Button names are the real ones in
// Builder 2.0 (app/new); when a button is renamed, change its article.
//
// Inline marks in text: **bold** and [label](/path).

import { FESTIVE_UNTIL, PLANS, formatPence, plan } from "@/lib/catalog";
import type { IconName } from "@/components/icons";
import type { DoKey } from "@/lib/do-now";
import type { StepIconKey } from "@/components/site/step-icon";

export const HELP_UPDATED = "29 December 2026";
export const HELP_EMAIL = "hello@in2min2.com";

export type Block =
  | { p: string }
  | { h: string }
  | { steps: string[]; icons?: StepIconKey[] }
  | { list: string[] }
  | { tip: string }
  | { warn: string }
  | { qr: string; caption: string }   // a QR code that opens `qr` (a full address)
  | { table: string[][]; wrap?: boolean };   // wrap: a table of words, not of numbers

export type Group = { key: string; title: string; line: string; icon: IconName };

export type Article = {
  slug: string;
  group: string;
  title: string;
  summary: string;
  also?: string;                 // extra search words
  body: Block[] | ((now: number) => Block[]);
  related?: string[];            // slugs
  next: NextStep;                // the one thing to do or read next
  doNow?: DoKey;                 // the builder screen this article is about
};

// `to` is another article's slug, or a page such as /new.
export type NextStep = { do: string; to: string; icon: IconName };

export const GROUPS: Group[] = [
  { key: "start", icon: "flag", title: "Getting started", line: "Your first invitation, in two minutes" },
  { key: "words", icon: "pen", title: "Words and AI", line: "Write it, change it, in your language" },
  { key: "look", icon: "palette", title: "Look, envelope and music", line: "Make it feel like yours" },
  { key: "day", icon: "calendar", title: "The day and its details", line: "When, where and what happens" },
  { key: "share", icon: "share", title: "Sharing", line: "Publish, send and keep it private" },
  { key: "guests", icon: "people", title: "Replies and guests", line: "Who is coming, and what they need" },
  { key: "photos", icon: "camera", title: "Photos on the day and after", line: "Guests’ photos, the TV and keeping them" },
  { key: "app", icon: "phone", title: "in2min2 as an app", line: "On your home screen, on your phone and computer" },
  { key: "plans", icon: "coins", title: "Plans, payment and your page", line: "What’s free, how long it’s online, closing" },
  { key: "privacy", icon: "shield", title: "Privacy and contact", line: "Your data, and how to reach us" },
];

const MAIL = `[${HELP_EMAIL}](mailto:${HELP_EMAIL})`;

export const ARTICLES: Article[] = [
  // ───────────── Getting started ─────────────
  {
    slug: "what-is-in2min2", group: "start", title: "What is in2min2, and how does it work?",
    summary: "A beautiful invitation and event page in about two minutes, with replies and photos in one place.",
    also: "about explain intro overview",
    next: { do: "Make your first invitation", to: "first-invitation", icon: "envelope" },
    body: [
      { p: "in2min2 makes organising your event simple. You answer a few quick questions, pick a look, and we write the words for you. You then share **one link** on WhatsApp, Viber, text or email." },
      { h: "What your guests get" },
      { list: [
        "An invitation they open on any phone. No app and no account.",
        "A reply in one tap: yes, maybe or no, how many are coming, and a message.",
        "The date, time, directions and day plan on the same page.",
        "On the day and after: everyone’s photos, comments and a thank-you page.",
      ] },
      { h: "What you get" },
      { list: [
        "Every reply counted and numbered in one place.",
        "Food needs and totals you can copy for the caterer.",
        "A page you can change at any time, with the same link.",
      ] },
      { p: "It is free to start. Read [Make your first invitation in 2 minutes](/help/first-invitation) next." },
    ],
    related: ["first-invitation", "which-kind", "plans-and-prices"],
  },
  {
    slug: "first-invitation", group: "start", title: "Make your first invitation in 2 minutes",
    summary: "Pick your kind of event, answer a few questions, check the words and publish.",
    also: "begin create new start tutorial",
    next: { do: "Publish it and get your link", to: "publish-your-invitation", icon: "link" },
    body: [
      { steps: [
        "Open [in2min2.com/new](/new) and tap what you are celebrating, for example **Birthday** or **Wedding**.",
        "Answer the quick questions. Most are taps: who it is for, the date (with a reply-by date set for you), the place.",
        "On Home, the next step is shown at the top. Tap **Check my message**, read it, and change anything you like. The thank-you message is separate, under **3 · After the day**.",
        "Tap **Look** to choose colours, a border and your photo.",
        "Tap **Preview**, at the top of a screen, to see exactly what guests will see.",
        "When you are happy, tap **Publish**, then **Share**.",
      ] },
      { tip: "You do not need an account to start or to preview. You sign in when you publish or use the AI writer." },
      { p: "Your draft is saved on your phone as you go. You can leave and come back." },
      { p: "Already started one, then tapped **Try it free** or **Start free** on another? You are asked: start a new one, or **Carry on with yours**. Your first one stays in **Your events**." },
    ],
    related: ["sign-in", "write-with-ai", "publish-your-invitation", "preview-as-guest"],
  },
  {
    slug: "account-needed", group: "start", title: "Do I need an account to start?",
    summary: "No. You only sign in when you publish or use the AI writer. Guests never need one.",
    also: "register login sign up guests account",
    next: { do: "Start your invitation", to: "/new", icon: "envelope" },
    body: [
      { p: "You can open the builder, answer the questions, change the look and preview your invitation **without signing in**." },
      { p: "You sign in when you:" },
      { list: ["use the AI writer", "publish your page", "look at replies or photos"] },
      { p: "There is no password. We email you a code (see [Sign in with an email code](/help/sign-in))." },
      { p: "**Your guests never need an app or an account.** They open your link and reply." },
      { p: "**You don’t need an app either.** in2min2 works in your browser. If you like, you can [add it to your home screen](/help/add-to-home-screen) so it opens like an app." },
    ],
    related: ["sign-in", "first-invitation", "web-app"],
  },
  {
    slug: "sign-in", group: "start", title: "Sign in with an email code (what to do if it doesn’t arrive)",
    summary: "We email you a 6-digit code. No password to remember.",
    also: "login code email not received spam promotions captcha",
    next: { do: "Open your invitation", to: "/new?signin=1", icon: "user" },
    body: [
      { steps: [
        "Tap **Sign in**. Type your email address.",
        "If a small box asks you to prove you are a person, tick it.",
        "We email you a **6-digit code**. Type it in.",
      ] },
      { h: "If the code doesn’t arrive" },
      { list: [
        "Wait a minute, then look in **Spam**, **Junk** and **Promotions**.",
        "Check you typed your email address correctly. Tap **Use another email** to try again.",
        "Ask for a new code. An old code stops working when a new one is sent.",
        "Still nothing? Write to " + MAIL + " and tell us the email you used.",
      ] },
      { h: "Staying signed in, and signing out" },
      { list: [
        "You stay signed in on your phone until you sign out: tap your initial at the top, then **Sign out**.",
        "After you sign out, the welcome page shows. Nothing from your account stays on screen.",
        "Sharing a phone? Each person signs in with their own email and sees only their own events.",
        "Changes you hadn’t published yet stay on that phone and come back when you sign in again.",
      ] },
      { tip: "Always use the same email address. Your events are kept under it." },
    ],
    related: ["account-needed", "contact-us"],
  },
  {
    slug: "which-kind", group: "start", title: "Which kind of event should I pick?",
    summary: "Pick the nearest one. Each kind has its own questions, colours and ready-made words.",
    also: "diwali eid holi vaisakhi lunar new year type category choose",
    next: { do: "Start your invitation", to: "/new", icon: "envelope" },
    body: [
      { p: "Pick the kind that is closest to your day. It sets suggested colours, questions and words. You can change it later in **Settings**." },
      { table: [
        ["If your event is…", "Pick"],
        ["A birthday of any age", "Birthday"],
        ["A wedding, mehndi, sangeet or reception", "Wedding"],
        ["A baby’s first rice (Pasni or Annaprashan)", "Pasni"],
        ["A puja, naming ceremony or blessing", "Family ceremony"],
        ["A funeral or memorial", "Memorial"],
        ["Diwali, Eid, Vaisakhi, Holi or Lunar New Year at home", "Party"],
        ["A big community celebration or festival", "Mela / festival or Community"],
      ] },
      { p: "You can see each kind on its own page: [wedding](/wedding), [birthday](/birthday), [pasni](/pasni), [memorial](/memorial) and more." },
      { tip: "Changing the kind keeps your names, dates and words. It only changes the suggested colours and switches." },
    ],
    related: ["first-invitation", "private-or-google"],
  },

  // ───────────── Words and AI ─────────────
  {
    slug: "write-with-ai", group: "words", title: "How to write your invitation words with AI",
    summary: "Choose a language and a tone, tap Generate text, then check every word.",
    also: "artificial intelligence generate text writer",
    doNow: "words",
    next: { do: "Choose colours and style", to: "colours-and-style", icon: "palette" },
    body: [
      { steps: [
        "On Home, tap **Title & message**.",
        "Choose the **Language**, then the **Tone**, for example warm or formal.",
        "Tap **Generate text**. The words appear one box at a time.",
        "Read every box. Change anything that isn’t right.",
        "Tap **Save**.",
      ] },
      { p: "The thank-you message and the welcome words for the day have their own screens: under **3 · After the day**, tap **After the day page**, then **Thank-you message**; and **Welcome** on the **On the day page**. Each has the same AI quick choices." },
      { p: "Not happy with one sentence? Tap a quick choice such as **Shorter**, **Warmer**, **More formal** or **More fun**, and the AI rewrites just that part." },
      { warn: "Always read the words before you publish. The AI can make mistakes with names, dates and cultural wording." },
      { p: "Each plan includes a number of AI writes. The [plans page](/help/plans-and-prices) shows how many." },
    ],
    related: ["write-your-own", "language-choice", "who-wrote-it"],
  },
  {
    slug: "write-your-own", group: "words", title: "Change or write the words yourself",
    summary: "Every box is yours to edit. Type your own words at any time.",
    also: "edit text type own writing title message headline description blessing",
    doNow: "words",
    next: { do: "Choose colours and style", to: "colours-and-style", icon: "palette" },
    body: [
      { steps: [
        "Tap **Title & message**.",
        "Tap any box and type. You can delete the AI’s words and write your own.",
        "Tap **Save**. Your changes show in the little card straight away.",
      ] },
      { tip: "Your own words are never overwritten unless you tap **Generate text** again." },
      { p: "**Card headline** is the big line on your invitation. Under it, **Short name, for WhatsApp and your link** names your event in your messages and in **Your events**. It is already filled in, and you can change it." },
      { p: "The boxes are **Card headline** (the big line), **Invitation message** (on the card), **About your event** (lower down the invitation) and **Note for guests**." },
      { p: "Under **Opening blessing** you can add a short line at the very top: a Nepali blessing, **With love and blessings**, or **My own**, for example a prayer or a favourite saying." },
    ],
    related: ["write-with-ai", "who-wrote-it"],
  },
  {
    slug: "parents-names", group: "words", title: "Add “Daughter of / Son of” and the parents’ names",
    summary: "For weddings, engagements, Pasni, Bratabandha and birthdays: show whose son or daughter someone is, as on printed cards.",
    also: "daughter of son of parents families names wedding card family line grandson reception",
    doNow: "people",
    next: { do: "Add the date, time and place", to: "date-time-place", icon: "calendar" },
    body: [
      { p: "Many printed invitations say “Daughter of Mr and Mrs …” and “Son of Mr and Mrs …”. You can do the same. It shows under the names, on the card and on the page." },
      { steps: [
        "On Home, tap **People**.",
        "To change the small heading above the names, such as **With love from**, tap a choice under **Small heading above the names**, or type your own. **No heading** leaves it off.",
        "Find **Families**. For a wedding or engagement it is already switched on. For a Pasni, Bratabandha or birthday, switch on **Add the parents’ names**.",
        "A wedding or engagement has two sides: **Daughter of** and **Son of**. Pasni, Bratabandha and birthdays have one: **Son of**. Change the words if you like, for example to **Daughter of** or **Grandson of**.",
        "Type the parents’ names, one on each line. We put an “&” between them.",
        "To see where the names under **Names** show, tap **See it on your invitation**.",
      ] },
      { p: "Under **Family to honour** you can also add grandparents and close family. Type one name on each line: they show in neat columns under **With blessings from**. For a party, tap **Add family names** first." },
      { p: "Leave a side empty and it is hidden, so nothing shows until you type a name. You only see this choice for the kinds of event where it makes sense. It is not offered for memorials, corporate or community events." },
      { tip: "On a narrow phone the two sides stack, one above the other. Long names wrap onto more lines." },
    ],
    related: ["colours-and-style", "date-time-place"],
  },
  {
    slug: "language-choice", group: "words", title: "Choose a language, or use two languages",
    summary: "English and Nepali are ready. Choose English, your language, or both on one invitation.",
    also: "nepali hindi punjabi gujarati bengali tamil tagalog polish translate bilingual",
    doNow: "words",
    next: { do: "Let the AI write the words", to: "write-with-ai", icon: "sparkle" },
    body: [
      { steps: [
        "Tap **Title & message**.",
        "Under **Language**, choose **English only**, **Your language only** or **English + your language**.",
        "If you choose your language, pick it from the list.",
        "Tap **Generate text**.",
      ] },
      { p: "**Ready now:** English and Nepali (in Nepali script or in English letters)." },
      { p: "**In beta:** Hindi and Punjabi (in their own script or in English letters), Gujarati, Bengali, Tamil, Tagalog, Polish, Romanian, Portuguese, Spanish and Italian. Beta means they are good but not perfect, so please ask someone who knows the language to read the words." },
    ],
    related: ["write-with-ai", "write-your-own"],
  },
  {
    slug: "who-wrote-it", group: "words", title: "Why does it say who wrote each box (AI, you, ready-made)?",
    summary: "A small label shows if the words came from the AI, from you, or were ready-made.",
    also: "colour label violet green grey",
    doNow: "words",
    next: { do: "See what guests will see", to: "preview-as-guest", icon: "eye" },
    body: [
      { p: "Each box on **Title & message** has a small label so you always know where the words came from:" },
      { list: [
        "**Violet: written by the AI.** Please read it.",
        "**Green: written by you.**",
        "**Grey: ready-made words** that come with your kind of event.",
      ] },
      { p: "Nothing is published until you tap Publish, so you always have the last word." },
    ],
    related: ["write-with-ai", "write-your-own"],
  },

  // ───────────── Look, envelope and music ─────────────
  {
    slug: "colours-and-style", group: "look", title: "Change the colours and style",
    summary: "In Look, pick a complete design, or change the colours, background, border, letters and animation.",
    also: "theme design palette font border background layout animation movement faded greyed undo recommended",
    doNow: "look",
    next: { do: "Add your photo", to: "add-photo", icon: "camera" },
    body: [
      { steps: [
        "On Home, tap **Look**.",
        "It opens on **Looks**, with two complete designs we’d pick for your kind of event. Tap one.",
        "To change just one part, pick **Colours**, **Background**, **Border**, **Letters** or **Animation**.",
        "Tap a choice. The card at the top changes straight away.",
        "Tap the **Save** button at the bottom.",
      ] },
      { p: "A **faded** choice doesn’t go with the rest of your design, often because the words would be hard to read. Tap it to see why, with one button that fixes it." },
      { p: "When one tap changes more than the thing you tapped, a bar says what changed, with **Undo**. **Back to recommended** takes you back to one of the first two designs." },
      { p: "Under **Colours** you can pick a suggested set, or choose **Your own colour**." },
      { p: "Under **Border**, the first borders are the ones suggested for your kind of event, with **See all** below for the rest of the suggestions. Tap a style button to see one group at a time: **Flowers**, **Gold & classic**, **Jewels**, **Nepali**, **Festivals**, **Birthday & party**, **Children**, **Sport** or **Calm & simple**. The border you are using stays at the top." },
      { p: "Under **Background** there are soft light colours, satin, patterned, glowing and traditional ones. Most of them go with painted borders too, light or dark." },
      { p: "Under **Looks**, tap **See more designs** to swipe through every complete look. Each one sets the whole card (colours, border, background and letters), and some set the envelope too. Swipe to one, then tap the **Use** button under it. **Olive arches** has olive branches in gold arches on white marble. **Pampas and roses** has dried palms and terracotta roses on an ivory letter. **Tropical orchids** has orchids and big green leaves on white. **Pressed flowers** looks like flowers kept in a book. **Lemons and tiles** is a sunny frame of lemons and painted tiles. **Blush rose** is a soft garden look with dusty-rose roses, thin gold lines and a tall (portrait) envelope. **Crimson dahlia** has deep red dahlias, gold leaves and ferns on warm cream, with an ivory tall envelope. **Blue garden** has deep blue hydrangeas, white anemones and gold leaves across the top and bottom on cool white, with an ivory tall envelope. **Birthday blooms** has sunflowers, zinnias and dahlias in bold colours with gold ribbons on warm cream, with an ivory tall envelope. For a Pasni, **Marigold cascade** hangs marigold garlands with gold tassels down both sides, on cream or deep red, with a Royal red tall envelope. **Marigold toran** is a second choice for a Pasni: looping garlands across the top with a bunch of flowers tied in the middle, and a lotus and marigold bouquet in each bottom corner, also on cream or deep red. For a Lhosar, **Himalayan blooms** has prayer flags across the top, blue Himalayan poppies and crimson rhododendron, on snow white or deep navy, with a Midnight blue tall envelope." },
      { p: "**Animation** adds a slow zoom on the photo and a few small moments, and you can choose something falling over the page, such as petals or snow (not for memorials). Phones set to reduce motion never see it." },
      { tip: "The guest page uses your colours, so an invitation can match your outfit, your theme or your flag." },
    ],
    related: ["add-photo", "envelope-settings", "preview-as-guest"],
  },
  {
    slug: "add-photo", group: "look", title: "Add your photo and choose its shape",
    summary: "Add a photo in Look, then tap a picture of the shape you want, such as arch, round, wreath, heart or oval.",
    also: "picture image upload frame round circle wreath flowers shape",
    doNow: "look-photos",
    next: { do: "Set up the envelope", to: "envelope-settings", icon: "envelope" },
    body: [
      { steps: [
        "Tap **Look**, then **Photos**.",
        "Under **Photo shape**, tap a picture: Arch, Round, Wreath, Oval, Heart, Polaroid, Wide, Fade, Curve or Scattered. On a painted border, **Wide** sits inside the frame. **Fade** and **Curve** run to the edges, so they are faded there: tap one to switch to a plain border.",
        "For **Wreath**, pick the flowers under **Which flowers**. A wreath works with every border.",
        "Under **Your photos**, tap **Upload** and choose a photo from your phone. You can add up to 5.",
        "Choose how the photos change and how they fit. A round photo always fills the circle.",
        "Under **Around the photo**, choose a gentle moving touch if you like: Glow, Ripples, Balloons, Shining stars, Hearts or Confetti. Some suit only certain shapes: tap a faded one to change the shape for it. Memorials offer only Glow and Shining stars.",
      ] },
      { tip: "If you add no photo, the invitation shows a monogram of your initials on your colours." },
      { warn: "Only add photos you have the right to use. For children, make sure a parent or guardian agrees." },
    ],
    related: ["colours-and-style", "private-or-google"],
  },
  {
    slug: "envelope-settings", group: "look", title: "Turn the envelope on or off, and change its colour",
    summary: "Guests can open an envelope with their name on it before they see the invitation.",
    also: "seal stamp flap opening animation portrait landscape tall shape sparkle sparks petals glow scene surprise",
    doNow: "look-envelope",
    next: { do: "Choose music", to: "music", icon: "music" },
    body: [
      { steps: [
        "Tap **Look**, then **Envelope**.",
        "Switch **Open with an envelope** on or off.",
        "Choose an **Envelope colour**.",
        "Under **Shape**, choose **Landscape** (like real post, with a stamp) or **Portrait** (tall, to fit a phone, with your real card rising out of it).",
        "Under **Round the envelope**, choose a pattern, or keep it plain.",
      ] },
      { p: "The envelope arrives front first, like real post: your names, a stamp with your initials, what it is (such as **Wedding invitation**) and who it is for. With a personal link, the guest’s own name is on it. A tap turns it over and opens it." },
      { p: "One envelope serves all three stages. On the day it says **Order of the day** and afterwards **With thanks**, with the kind of event in front, such as **Wedding · With thanks**." },
      { p: "Christmas invitations start with the portrait envelope on a Christmas table. You can change it at any time." },
      { p: "A portrait envelope sits on a scene that goes with the design: a candlelit table for Christmas, a wine-red velvet table with roses for the **Blush rose** border, a candlelit walnut table with dahlias for the **Crimson dahlia** border, a midnight-blue velvet table with hydrangeas for the **Blue garden** border, and a plum velvet table with sunflowers and gold stars for the **Birthday blooms** border. When a guest taps, the seal breaks with a burst of tiny gold and white sparks. With Blush rose, Crimson dahlia and Blue garden there is also a soft glow and falling petals; Birthday blooms throws confetti. The scene and the sparks come with the design, so you can’t change them yet." },
      { p: "To change who it is **From** and **To**, tap **Who’s invited**." },
    ],
    related: ["music", "personal-links"],
  },
  {
    slug: "music", group: "look", title: "Choose music (and why it starts after a tap)",
    summary: "Pick a gentle tune under Look › Music. It plays once the guest taps.",
    also: "song sound audio tune play",
    doNow: "look-envelope",
    next: { do: "See what guests will see", to: "preview-as-guest", icon: "eye" },
    body: [
      { steps: ["Tap **Look**, then **Music**.", "Pick a tune from the list.", "To have no music, choose the option that says so, or leave music off."] },
      { p: "Phones do not allow a page to make a sound until the guest has touched the screen. That is why the music starts when the guest taps the envelope." },
      { tip: "If the phone is on silent, guests won’t hear it. That is normal." },
    ],
    related: ["envelope-settings", "preview-as-guest"],
  },
  {
    slug: "preview-as-guest", group: "look", title: "See what guests will see before you publish",
    summary: "Tap Preview to see the invitation and the full page as a guest does.",
    also: "test check demo",
    doNow: "preview",
    next: { do: "Publish your invitation", to: "publish-your-invitation", icon: "link" },
    body: [
      { steps: [
        "Tap **Preview** at the top of the screen, or the little card at the bottom.",
        "Choose **1 · Invitation**, **2 · On the day** or **3 · After** to see each one as a guest does.",
        "Scroll to check the time, place, day plan and the reply form.",
      ] },
      { p: "On a laptop the preview sits beside the builder and changes as you type." },
      { tip: "Look at it on your phone too, and ask someone else to open it before you share it widely." },
    ],
    related: ["publish-your-invitation"],
  },

  // ───────────── Day plan and details ─────────────
  {
    slug: "date-time-place", group: "day", title: "Add the date, time and place",
    summary: "In When and where, add the date, start and end time, the venue and parking.",
    also: "venue address map directions postcode parking change move new date when location",
    doNow: "details",
    next: { do: "Add a running order for the day", to: "running-order", icon: "list" },
    body: [
      { steps: [
        "On Home, tap **When and where**.",
        "Under **When**, tap a quick date or choose **The date**. Add a **Start time** and an **End time**.",
        "Under **Reply by**, choose how long guests have to reply, such as **2 weeks before**, or pick a date. It shows on the card, by the Reply button. See **Ask guests to reply by a date**.",
        "Under **Where**, type **The place’s name** and its **Address and postcode**.",
        "Choose the **Parking** option and add a note if helpful.",
        "Tap **Save**.",
      ] },
      { p: "Guests get a **Directions** button that opens the map on their phone." },
      { tip: "Always add the postcode. It makes the map exact for your guests. Write the address as street, town, country, postcode: your guests get a Google Maps link, and your Reply dashboard shows the place, the town and the country on one line (not the postcode)." },
    ],
    related: ["reply-by-date", "running-order", "limit-guests", "add-to-calendar"],
  },
  {
    slug: "running-order", group: "day", title: "Add a running order for the day",
    summary: "List what happens when. Mark meals and add dishes.",
    also: "schedule programme timetable agenda menu dishes food plan print printed pdf order of service",
    doNow: "programme",
    next: { do: "Print your programme", to: "print-programme", icon: "printer" },
    body: [
      { steps: [
        "On Home, under **2 · On the day**, tap **On the day page**, then **Programme**.",
        "Tap **Use this plan**, or tap a suggestion under **Tap to add**, or **Your own line**.",
        "For each line choose the time and what happens. Tap **+ Place or note** to add where it is, a different date or a short note.",
        "For food, open **Menu** and choose the meal. Type each dish under **Starter**, **Main**, **Dessert** or **Drinks**, or tap a suggestion. Use **Add a course** for **Side** or **Other**, and mark dishes **V**, **VG** or **GF**.",
        "Tap **Save**.",
      ] },
      { p: "Guests see the running order in time order. For a wedding with several days, give each step its own date." },
      { p: "On the invitation, guests reply first, then see the plan in short with **See the menu** folded away. If you want the invitation to link to the page for the day, open the **On the day page** and switch on **Show a link to this page on the invitation** (it is off until you do). The invitation then says **See the full programme and menu**, and the menu shows on that page only. On the day, the main link shows that page, with notes and menus. You can keep adding to it: change the **On the day page**, then publish again." },
      { tip: "Switch **Running order** and **Food menu** on or off in **Settings**." },
    ],
    related: ["print-programme", "date-time-place", "food-needs"],
  },
  {
    slug: "print-programme", group: "day", title: "Print or save your programme for the day",
    summary: "A four-page card filled in from your event: print it at home, at a print shop, or save it as a PDF.",
    also: "printed printable programme pdf download save paper card fold menu order of service order of the day wedding print shop",
    doNow: "plan",
    next: { do: "Let guests share photos", to: "photos-wall", icon: "images" },
    body: [
      { p: "Your programme fills itself in. The names, date, place and parents come from your invitation. The welcome words, programme and menu come from your **On the day page**. You do not type anything twice." },
      { p: "It has four pages: a front with the names, the programme and the menu inside, and a back with your welcome words and a code that opens your page for photos." },
      { h: "Choose how it looks" },
      { steps: [
        "On Home, under **2 · On the day**, tap **On the day page**.",
        "Go to **Printed programme**, below the four parts.",
        "Pick **Black tie** (black and white), **Gold line** (then **Burgundy**, **Emerald** or **Navy**) or, if your invitation uses Blush rose, Crimson dahlia or Blue garden, **Matching flowers**.",
        "Pick the lettering: **Calligraphy** or **Classic**.",
        "Switch on **Add one photo** if you want a photo on the back page.",
        "Check the preview. Use the arrows or **Front**, **Programme**, **Menu** and **Back** to see each page, **Folded** to see both sides of the sheet, and **See it bigger** to look closer.",
        "Tap **Save and update my page**.",
      ] },
      { h: "Print it, or save a PDF" },
      { steps: [
        "Publish your page first.",
        "Under **Printed programme**, tap **See and print**.",
        "Choose **Folded card** or **Separate pages**, then tap **Print or save as PDF**.",
        "To print, choose your printer. To keep a file, choose **Save as PDF**. The name of this choice is different on each phone and computer.",
      ] },
      { p: "**Folded card** uses both sides of one sheet of A4. Set your printer to landscape, both sides, **flip on short edge**, then fold the sheet in half. If your printer or phone cannot do that, choose **Separate pages**." },
      { tip: "Print one copy first and check it. Printers and paper differ, so it may not look exactly like the screen." },
      { p: "in2min2 does not print or post cards. You can send your saved PDF to a print shop." },
      { h: "Can guests print it too?" },
      { p: "Yes. Guests see **Print or save as PDF** under the programme and under the menu on your page for the day. After the day, your page becomes the thank-you page." },
      { h: "Private events" },
      { p: "The printed card for a private event has no photo code, because paper can be passed to anyone. To open the print page, use a guest’s personal link, then tap **Print or save as PDF** under the programme." },
    ],
    related: ["running-order", "qr-code", "share-apps"],
  },
  {
    slug: "announce-news", group: "day", title: "Tell guests news on the day (Announce)",
    summary: "Post a short update, such as running late, the car park is full, or a weather plan.",
    also: "update message notice late weather parking",
    doNow: "announce",
    next: { do: "Let guests share photos", to: "photos-wall", icon: "images" },
    body: [
      { steps: [
        "Publish your page first.",
        "On Home, tap **Announce**.",
        "Choose **What kind** of update it is.",
        "Type your update and post it.",
      ] },
      { p: "Guests see your update on your page. Keep it short and clear." },
      { p: "To send an update on WhatsApp, tap **WhatsApp** beside it. You see how it will look, then tap **Send on WhatsApp**. The reminders on the bell work the same way." },
      { tip: "The bell at the top shows reminders for you, such as a nudge three days before the event." },
    ],
    related: ["publish-your-invitation"],
  },

  // ───────────── Sharing ─────────────
  {
    slug: "publish-your-invitation", group: "share", title: "Publish your invitation and get your link",
    summary: "Tap Publish, check the list, then publish. Your link never changes after that.",
    also: "go live update change edit after publishing link web address lost find my link address",
    doNow: "publish",
    next: { do: "Send your link", to: "share-apps", icon: "share" },
    body: [
      { steps: [
        "On Home, tap **Publish**. You see **Check and publish**.",
        "Fix anything marked in red. Tick that you have checked the page.",
        "Tap **All set: publish!** You are live.",
        "Tap **Share** to send your link.",
      ] },
      { h: "Check before you send" },
      { p: "On **Share** and on **Who’s invited**, the box **Check before you send** shows the name, date, time, place and reply-by date, each with **Change**. Tap **Test map** to try the directions, **Open it as your guest** to see the envelope and page, or **Send it to yourself first** (not on private events). It points out anything that looks wrong, such as a very early time, or more people on your list than your plan holds. It never stops you sending." },
      { p: "After you have sent your invitation, the box folds to **Ready to send**. Tap **Check details** to open it again." },
      { h: "Changing it afterwards" },
      { p: "You can change anything at any time: the time, the place, the words. Make your change, then tap **Save and update my page** at the bottom of the screen you changed (or **Update my page** on Home). **The link stays the same**, so nobody needs a new one." },
      { warn: "If you change the kind of event after publishing, the web address changes when you update. Share the new link." },
    ],
    related: ["share-apps", "preview-as-guest", "sign-in"],
  },
  {
    slug: "share-apps", group: "share", title: "Share on WhatsApp, Viber, text or email",
    summary: "Use Share, then Send it. Pick WhatsApp, Viber, text, email or Messenger.",
    also: "send whatsapp viber sms messenger facebook copy link",
    doNow: "share",
    next: { do: "Watch the replies come in", to: "see-replies", icon: "people" },
    body: [
      { steps: [
        "Tap **Share** (after you publish).",
        "Under **Send it**, tap **WhatsApp**, or choose another app under **Or send it with**: Viber, Text, Email, Facebook, Messenger or **More**.",
        "The message is ready to send. Choose your group or person and send.",
      ] },
      { p: "**Copy link** puts the link on your phone so you can paste it anywhere." },
      { p: "Each message shows roughly how it will look in WhatsApp, with the picture that travels with your link. Under it is a small picture of the envelope that opens. **Tap the envelope** to see exactly what your guests get: the envelope, then the page. **Who's invited** shows the same for your invitation. Before you publish you see an example link, and anything you have not written yet is filled with a sample so you can see how it will look." },
      { p: "Share has one ready-made message for each stage: **1 · Invitation** (with an optional reminder for the day before), **2 · On the day** and **3 · After the day**. The same boxes are at the end of each stage’s screen. For a private event, only each guest’s own link opens the page, so Share points you to the personal invitations." },
      { p: "It is the **same link** every time. On the day, your page has four tabs: **Welcome**, **Programme**, **Menu** and **Live** (Menu only when you have added dishes). **Live** is where the photos, loves and comments are. After any change, tap **Save and update my page** at the bottom: until then guests and printing see the old page. **Welcome** has its own heading, words (you can **Write with AI**), note and photos, apart from the invitation: open the **On the day page**, tap **Welcome** and fill what you like. Leave a box empty and a ready-made line (or your invitation’s photos) is used. For your own photos, tap a photo to **Replace** or **Remove** it or **Make it the big one**, or tap **Upload**: five in all. Changing them here leaves the invitation’s photos as they are. The three buttons above the preview, **1 · Invitation**, **2 · On the day** and **3 · After**, match the three stages on Home. The builder’s **On the day page** has the same four parts: open one to build it, and the preview beside it (or **See this page** on a phone) shows that tab. In **Menu**, choose a meal, type its dishes and mark them **V**, **VG** or **GF**. **Live** has the code guests scan, the photo link, the TV address and the photo rules. To put the day on paper, see [Print or save your programme](/help/print-programme). After the event it becomes the thank-you page." },
      { p: "The **thank-you page** has your photo and thank-you words, then the **12 best photos**, your signature and the comments. To build it, tap **After the day page** on Home, under **3 · After the day**. Its four parts are **Thank-you message**, **Best 12 photos** (chosen for you: your favourites, then the most loved; tap a photo to **Replace** or **Remove** it), **Signature** (filled in from **People**; a change here changes the thank-you page only) and **Comments**. The last part ends with **Send on WhatsApp**, which unlocks once the day is over." },
      { tip: "Facebook is not offered for private events. Messenger shows only on phones." },
    ],
    related: ["qr-code", "personal-links", "private-or-google"],
  },
  {
    slug: "qr-code", group: "share", title: "Use the QR code on a printed card or poster",
    summary: "Print the QR code so guests can point their phone at it to open your page.",
    also: "scan print poster card",
    doNow: "share",
    next: { do: "Watch the replies come in", to: "see-replies", icon: "people" },
    body: [
      { steps: ["Tap **Share**.", "Tap **QR code**.", "Print it, or save a picture of it, and add it to a card, a poster or a sign."] },
      { p: "Guests point their phone camera at the code to open the page. There is nothing to install." },
      { tip: "Print it at least 3 cm wide, in dark on light. Test it with your own phone first." },
      { h: "Private events" },
      { p: "A private event has **no QR code for the invitation**, because anyone could scan it. Send each guest [their own link](/help/personal-links) instead." },
    ],
    related: ["share-apps", "tv-and-table-cards", "private-or-google"],
  },
  {
    slug: "personal-links", group: "share", title: "Send a personal link to each guest",
    summary: "Each guest gets their own link, with their name on the envelope.",
    also: "invite names envelope named guests token",
    doNow: "guests",
    next: { do: "See who has answered", to: "see-replies", icon: "people" },
    body: [
      { steps: [
        "Tap **Who’s invited**. Under **To**, choose **Named guests**.",
        "Type each guest’s name as it should be on the envelope, or paste several, **one per line**.",
        "Send each guest their own link on WhatsApp or copy it.",
      ] },
      { p: "Their reply is joined to their name, so you know who has answered." },
      { warn: "Ask guests not to forward their own link. Anyone who opens it can reply as that guest." },
      { p: "Other ways to invite, also under **To**: **One link** (for family and friends) and **Anyone** (teams, stalls, posters)." },
    ],
    related: ["share-apps", "private-or-google", "envelope-settings"],
  },
  {
    slug: "private-or-google", group: "share", title: "Make your page private, or show it on Google",
    summary: "Private means only guests with their own link. Show on Google is an optional switch.",
    also: "search seo visible public hide indexed strangers stop seeing who can see only guests password",
    doNow: "settings",
    next: { do: "Send your link", to: "share-apps", icon: "share" },
    body: [
      { p: "Both are switches in **Settings**." },
      { h: "Private event" },
      { p: "A private event is not a different kind of event. It is a switch you can turn on for any event, and it is off unless you choose it. Only guests with their own **personal link** can open the page. A shared link, the short link and the event code will not work." },
      { steps: [
        "Tap **Settings**, then switch on **Private event**.",
        "If your page is already published, tap **Update my page**.",
        "Tap **Who’s invited**, choose **Named guests**, and add each guest’s name.",
        "Send each guest their own link.",
      ] },
      { wrap: true, table: [
        ["What", "On a private event"],
        ["Invitation", "Each guest’s own link only. No general link or QR code."],
        ["Replies", "Guests reply from their own link."],
        ["Reminders and updates", "The message has no link. Guests use the one you sent them."],
        ["Photos", "Guests use their own link, or scan the photo QR code at the event."],
        ["TV", "No short TV address. Use the TV links under **Photos**."],
      ] },
      { warn: "Private is not a password. Anyone a guest forwards their link to can open the page and reply as that guest. Anyone with the photo QR code can see and add photos, so show it only at the event." },
      { h: "Show on Google" },
      { p: "Off unless you choose it. When on, anyone can find your page by searching, with its date and place shown in Google’s event listings. It can be a good way to connect family and friends at home and abroad, or to fill a community day." },
      { list: [
        "Never available for a private event.",
        "Guests’ photos are never shown on Google.",
        "Personal links are never shown on Google.",
      ] },
      { warn: "Leave it off if your page has a child’s name or your home address." },
    ],
    related: ["personal-links", "photos-wall", "privacy-summary"],
  },

  // ───────────── Replies and guests ─────────────
  {
    slug: "guest-list", group: "guests", title: "Make your guest list first, and group links",
    summary: "Add names before anything is ready. A community group gets one link, and each family replies for itself.",
    also: "guest list paste names families community samaj group link leader whatsapp group invite many people",
    doNow: "list",
    next: { do: "Publish and send", to: "publish-your-invitation", icon: "share" },
    body: [
      { p: "A guest list is **optional**. Everything works without one. If you have your names on paper, add them first and start from there." },
      { steps: [
        "Tap **Start with my guest list** on the first screen. Later, tap **Guest list** on Home: it is always there, with the number of names.",
        "Type a name and how many people, then tap **Add**. Or tap **Paste several** and paste one name per line, such as “Maya & family, 4”.",
        "For one person, you can tap a title first: **Mr**, **Mrs**, **Ms**, **Miss**, **Dr** or **Mr & Mrs**. It goes on their envelope and message.",
        "Tap **Add a note** to write something only you can see.",
        "Tap the pencil beside a name to change or remove it.",
        "Sign in to keep the list safe and open it on another phone or a laptop. Signed out, it stays on that phone only.",
      ] },
      { h: "A group, such as a community association" },
      { p: "Tap **Group**, then type **who will share it** (your contact), the **name of the group** and **about how many people**. You send your contact one link, and they post it in the group’s chat." },
      { list: [
        "Every family replies for itself on that one link.",
        "The envelope is addressed to the group’s name.",
        "Each reply is labelled for you, such as “Prakash Gurung from Reading Samaj”.",
        "A group is never counted as “still to reply”.",
      ] },
      { warn: "If your event is private, anyone the group link is passed to can open the page." },
      { h: "When you publish" },
      { p: "With **Named guests**, your list moves into **Who’s invited**. Nothing is sent until you send it. To invite only some people, tap **Choose from guest list** first and untick the others: they stay on your list. With **One link** or **Anyone** the list waits." },
      { h: "Send them one at a time" },
      { steps: [
        "In **Who’s invited**, tap **Send next**. You see that guest’s envelope and message.",
        "Tap **Send on WhatsApp**, pick their chat, press Send, then come back.",
        "Tap **Next** for the next guest. If you did not press Send in WhatsApp, tap **I didn’t send it**.",
      ] },
      { p: "You can stop at any time: we keep your place. Tap any name in the list to see that guest’s envelope." },
      { p: "A list you never use is deleted 12 months after you last changed it." },
    ],
    related: ["how-guests-reply", "see-replies", "private-or-google"],
  },
  {
    slug: "how-guests-reply", group: "guests", title: "How guests reply (Yes, No, Maybe)",
    summary: "Guests tap Yes, Maybe or No, say how many are coming, and may leave a message.",
    also: "rsvp response answer reply by deadline date",
    doNow: "replies",
    next: { do: "See who is coming", to: "see-replies", icon: "people" },
    body: [
      { p: "On your page, guests see the reply form. They:" },
      { list: ["tap **Yes**, **Maybe** or **No**", "say how many people are coming", "can add a message", "can tick any food needs", "if they tap **No**, can tick **I’ve sent, or I’m sending, a gift** (not offered on memorial pages)"] },
      { p: "After a Yes they can **Add to calendar**. The gift tick is only a note so you can thank them: in2min2 never handles gifts or money." },
      { p: "**Reply by a date.** Every invitation asks guests to reply by a date, such as “Please reply by Sat 12 Dec”. It shows on the card, next to the Reply button, and again above the reply buttons on the page. We set it for you from how far away your event is, and you can change it any time: see **Ask guests to reply by a date**. Anyone who said Maybe is asked for a firm answer by then. On Replies, tap **Chase the Maybes** to send them a WhatsApp nudge." },
      { tip: "You can switch Replies off in **Settings** if you do not need them." },
    ],
    related: ["reply-by-date", "see-replies", "food-needs", "add-to-calendar"],
  },
  {
    slug: "reply-by-date", group: "guests", title: "Ask guests to reply by a date",
    summary: "Every invitation can say “Please reply by Sat 12 Dec”. Choose 1 week before, 2 weeks before and so on, or pick a date.",
    also: "rsvp deadline reply by date weeks before chase maybe closing date",
    doNow: "details",
    next: { do: "Send your invitation", to: "share-apps", icon: "share" },
    body: [
      { p: "A reply-by date helps you plan the food, the seating and the numbers. Guests see it in two places: on the **invitation card**, just above the Reply button, and above the reply buttons on the **page**. It is also in the ready-made WhatsApp invitation message, and anyone who said Maybe is asked for a firm answer by that date." },
      { p: "You do not have to do anything. When you choose your date, we set a reply-by date for you: 2 weeks before if your event is a month or more away, then 1 week, 5 days or 3 days before as it gets closer. If your event is less than a week away, no date is set, but you can still choose one." },
      { steps: [
        "On Home, tap **When and where**. (You also see it on the **When is it?** screen as you start.)",
        "Under **Reply by**, tap a quick choice: **3 days before**, **5 days before**, **1 week before**, **2 weeks before**, **3 weeks before** or **1 month before**. The date is counted back from your event, and moves with it if you change the day.",
        "Prefer an exact day? Tap **Pick a date** and choose it on the calendar.",
        "Tap **No date** if you do not want to ask for one.",
        "Check the line that says what guests see, then tap **Save and update my page** if your page is already published.",
      ] },
      { p: "The date stays on the card after it has passed, so late guests know you planned around it. A note under it says “That date has passed. Please check with the host before you reply.” Guests can still reply, and you may want to message anyone who does. For a memorial, no date is set unless you choose one, and the card says “Please let the family know by …”." },
      { tip: "Choose a date a few days before you need to give numbers to the caterer or venue. Ask guests to reply by then." },
    ],
    related: ["how-guests-reply", "see-replies", "date-time-place"],
  },
  {
    slug: "see-replies", group: "guests", title: "See who is coming and copy the list",
    summary: "The Reply dashboard shows every reply, numbered, with totals. Copy the list for the caterer or venue.",
    also: "guest list count total numbered reminder remove chase not replied yet who has not answered nudge ask leader group",
    doNow: "replies",
    next: { do: "Check the food needs", to: "food-needs", icon: "bowlfood" },
    body: [
      { steps: [
        "Open your event. Once your page is live, **Reply dashboard** is at the top of Home, showing who is coming, maybe and can’t come. Tap it.",
        "At the top, a dark panel shows your kind of event, its day and date, the venue address on one line, a gold **days to go** badge, a **reply-by bar** (how many days guests have left, and how many personal invitations have not answered yet), a ring of who is coming, **Plan for about** (everyone coming plus about half of the Maybes, so you know how many to cater for), **Places left** and the **Food needs**. On a laptop it sits beside the replies.",
        "Below it the replies are grouped as **Coming**, **Maybe**, **Can’t come** and **Waiting list**. Tap a group’s heading to fold it. With 10 or more replies, a **Find a name** box finds one guest quickly, and a long group shows the first 50 with a **Show 50 more** button. A guest who can’t come but has sent a gift shows a pink **Gift sent** tag, a striped slice on the ring, and a **Gift sent** filter. No. 1 is the first reply in.",
        "Tap **Share with caterer** under **Plan for about** to copy a short message with the numbers and food needs, ready to paste to your caterer. Or tap **Copy the list** for every name, then paste it in a message or document.",
      ] },
      { p: "Tap **Send a reminder** to nudge everyone at once: you see how the message will look, then tap **Send on WhatsApp**. Tap **Refresh** to see new replies." },
      { p: "**To chase only those who haven’t replied** (personal invitations), tap **Not replied**, or the line that says how many are still to reply. You see one example of the message, then each name has its own **Remind** button, which sends that guest their own link. Names you haven’t sent to yet are listed apart, with **Send**. in2min2 notes “reminded today” when you tap; it can’t tell whether you then pressed send in WhatsApp. A warning appears if a reply with the same name has already come in another way. For a group you can’t know who is missing, so **Ask leader** asks them to share the link again. The list goes once the day is over." },
      { p: "Tap a reply to open it. To remove it, tap **Remove this reply**, then **Yes, remove**." },
      { p: "**After your event**, tap a reply to see its **Send a thank-you** button: it opens WhatsApp with your thank-you words and that guest’s own link, which shows the photos too if you have them switched on. A name such as “Mrs Maya Gurung” or “Maya & family” is used in full. There’s one button per guest, so you send them one at a time, in whatever order you like, all from this one screen." },
    ],
    related: ["food-needs", "limit-guests"],
  },
  {
    slug: "food-needs", group: "guests", title: "Ask about food needs (vegetarian, halal, allergies and so on)",
    summary: "Guests tick their needs when they reply. You see totals and each person’s needs.",
    also: "diet vegan vegetarian halal gluten nut allergy dairy caterer",
    doNow: "settings",
    next: { do: "See your replies", to: "see-replies", icon: "people" },
    body: [
      { p: "Guests can tick: vegetarian, vegan, halal, gluten-free, nut allergy or dairy-free." },
      { p: "In the **Reply dashboard** the **Food needs** panel shows each need in its own colour with its total (tap one to see who), and each reply carries small icons for that guest’s needs. **Copy the list** includes them for your caterer." },
      { h: "Turn it off" },
      { p: "Go to **Settings**. Under **Replies (RSVP)** switch off **Ask about food needs**. It is off by default for memorials." },
      { tip: "A nut allergy is marked clearly so it isn’t missed." },
    ],
    related: ["see-replies", "running-order"],
  },
  {
    slug: "limit-guests", group: "guests", title: "Limit how many people can come",
    summary: "Two limits matter: your plan’s people limit, and the venue’s safe capacity.",
    also: "capacity waiting list full maximum places",
    doNow: "details",
    next: { do: "Check what your plan includes", to: "plans-and-prices", icon: "tag" },
    body: [
      { h: "The venue’s safe capacity" },
      { p: "On **When and where**, fill in **The venue’s safe capacity**. When it is reached, replies stop and a waiting list takes over." },
      { h: "Your plan’s people limit" },
      { p: "Each plan allows a number of people (see [What is free, and what do the paid plans add?](/help/plans-and-prices)). Only guests who reply **Coming** or **Maybe** count, so you can invite as many as you like. If you need more, you can add **+100 people** packs once paying opens." },
    ],
    related: ["date-time-place", "plans-and-prices", "see-replies"],
  },
  {
    slug: "add-to-calendar", group: "guests", title: "Guests can add the event to their calendar",
    summary: "An Add to calendar button is on your page and after a Yes. It includes a day-before reminder.",
    also: "ics reminder google apple outlook",
    next: { do: "Send your invitation", to: "share-apps", icon: "share" },
    body: [
      { p: "Guests see **Add to calendar** on your page and after they tap Yes. It works with Apple, Google and Outlook calendars." },
      { p: "The calendar entry has the date, time and place, and a **reminder the day before**." },
      { tip: "If you change the date or time, tell guests. A calendar entry they saved earlier will not update itself." },
    ],
    related: ["date-time-place", "how-guests-reply"],
  },

  // ───────────── Photos ─────────────
  {
    slug: "photos-wall", group: "photos", title: "Let guests share photos and comments",
    summary: "A photo wall opens on the day. Guests add photos from their phone, with no app.",
    also: "upload gallery wall comments cheers moderate approve hide remove picture pictures add",
    doNow: "photos",
    next: { do: "Show the photos on a TV", to: "tv-and-table-cards", icon: "tv" },
    body: [
      { p: "Photos open at midnight on the day of your event. To let guests add them earlier, open **Photos** and switch on **Let guests add photos before the day**." },
      { steps: [
        "Tap **Photos** on Home to see what has been added.",
        "Switch on **Check each photo before it shows** if you want to approve first: new photos then wait for you, and the bell shows how many. With it off they go on the wall straight away. Good for community events and memorials.",
        "To ask guests to add theirs, tap **Send the photo link** or **Copy the photo link**. Either way you see how the message will look, and you can then **Send on WhatsApp**.",
      ] },
      { p: "Each phone can add **3 photos**, so there is room for everyone. To change it, open **Photos**, find **Photo rules**, and under **Photos from each phone** tap 1, 3, 5 or 10. You only see numbers your plan allows." },
      { p: "Every photo has a **Please remove this photo** button for guests in it. Those come first under **Your photos**, marked **Remove?**, and are hidden until you decide." },
      { p: "Under **Your photos**, tap a photo to see it big, then **Replace**, **Remove for good**, **Hide** or **Favourite** (it comes round the wheel more often). Tap **+ Upload** to add your own. You also find these on the **On the day page**, under **Live**." },
      { p: "Comments and cheers have their own section, with **Check words before they show**." },
      { p: "Guests see every photo whole, upright or wide, as it was taken. They tap the heart to love a photo, and tap **Comments** to read or write for the whole event." },
      { p: "Guests have six emojis: ❤️ 👍 🙏 👏 🎉 🥹. On the day, one tap sends an emoji up the screen. After the day, the writing box is open on your thank-you page and a tapped emoji goes into the message, to send with **Send**. Memorials offer only ❤️ 🙏 🥹." },
    ],
    related: ["tv-and-table-cards", "photos-kept", "plans-and-prices"],
  },
  {
    slug: "tv-and-table-cards", group: "photos", title: "Show photos on a TV with a QR code",
    summary: "Open the TV wheel or slideshow on a laptop or smart TV, and print table cards.",
    also: "wheel slideshow screen big projector table cards print",
    doNow: "photos",
    next: { do: "Try it: open the TV page", to: "/tv", icon: "play" },
    body: [
      { h: "Who uses which address" },
      { wrap: true, table: [
        ["Who", "Screen", "Address"],
        ["You, the host", "Your phone", "in2min2.com/new"],
        ["Guests", "Their own phone", "in2min2.com/e/**code**"],
        ["TV", "The big screen", "in2min2.com/tv, then the code"],
      ] },
      { p: "The **code** is the short code at the end of your link." },
      { h: "On a smart TV" },
      { steps: [
        "Open the TV’s **Internet** or **Browser** app. Not every TV has one.",
        "Type **in2min2.com/tv**.",
        "Type your event’s code.",
        "Press **Photo wheel** or **Slideshow**.",
      ] },
      { tip: "In **Photos**, under **On the day**, tap **Short TV address** to copy these words and send them to whoever runs the TV." },
      { h: "With a laptop plugged into the TV" },
      { steps: [
        "Open **Photos**, then find **On the day**.",
        "Tap **TV wheel** (photos turning in the sky) or **TV slideshow** (one photo at a time).",
        "Press **Full screen**.",
      ] },
      { h: "Table cards" },
      { p: "Tap **Print table cards** for cards with a QR code, four to a page. Guests scan one to add photos." },
      { h: "Good to know" },
      { list: [
        "The TV and the phones **do not need the same wifi**. Each one only needs internet. Check the venue’s wifi for the TV before the day.",
        "Guests can use their own mobile data.",
        "The screen shows a QR code and a short address, for guests to add photos.",
        "New photos and comments appear as guests add them. On a wide screen, two upright photos show side by side.",
        "Private events don’t have a short TV address yet: use the **TV wheel** or **TV slideshow** link from **Photos**.",
        "If the code is typed wrongly many times, the screen asks you to wait a little.",
      ] },
      { h: "Try it first" },
      { p: "Type **in2min2.com/tv** on a TV or laptop, then **demo**. Open **in2min2.com/e/demo** on your phone and tap a picture. It turns up on the TV." },
    ],
    related: ["watch-and-add-photos", "photos-wall", "qr-code"],
  },
  {
    slug: "watch-and-add-photos", group: "photos", title: "Guests: watch the photos on your phone and add yours",
    summary: "See the photo wheel on your own phone and add your photos, while the big screen carries on.",
    also: "guest upload phone wheel tv far scan qr code add picture",
    next: { do: "Open the page with your code", to: "/tv", icon: "phone" },
    body: [
      { wrap: true, table: [
        ["You want to", "Open this on", "Address"],
        ["Watch and add photos", "Your own phone", "in2min2.com/e/**code**"],
        ["Show photos to the room", "The TV or big screen", "in2min2.com/tv, then the code"],
      ] },
      { p: "The **code** is on the big screen, under the QR code, and at the end of the host’s link. You don’t need an app or an account." },
      { h: "Add your photos" },
      { steps: [
        "Open the host’s link, or type **in2min2.com/e/** and then the code.",
        "On the day, tap **Live** at the top.",
        "Tap **Add your photos**.",
        "Choose your photos. They join the wheel, on your phone and on the big screen.",
      ] },
      { h: "If you are already at in2min2.com/tv on your phone" },
      { list: [
        "Type the code, then tap **I’m on my phone: watch and add photos**.",
        "If your phone is showing the TV screen, tap **Add your photos** at the bottom.",
      ] },
      { h: "Good to know" },
      { list: [
        "There is no need to scan the QR code on the big screen if it is too far away.",
        "Photos can usually be added from midnight on the day. The host may open them earlier.",
        "The host chooses how many photos each phone can add.",
        "For a private event, use the personal link the host sent you, or scan a table card.",
      ] },
    ],
    related: ["tv-and-table-cards", "photos-wall"],
  },
  {
    slug: "photos-kept", group: "photos", title: "How long are photos kept, and how do I save them?",
    summary: "They stay while your page is online. Save the ones you want before your page closes.",
    also: "download keep delete storage expire",
    doNow: "photos",
    next: { do: "Check how long your page is online", to: "how-long-online", icon: "hourglass" },
    body: [
      { p: "Photos stay while your page is online. Your plan sets how long that is: see [How long does my page stay online?](/help/how-long-online)." },
      { p: "30 days after your page closes, your whole event is deleted: the page, the guest list, replies and photos. They cannot be brought back after that." },
      { p: "We email you when your page goes live, and again shortly before it ends, with the date and a reminder to save what you want." },
      { h: "Saving all the photos" },
      { steps: ["Open your event and tap **Photos**.", "Tap **Save all photos**.", "Wait for the count to finish. A zip file arrives in your Downloads."] },
      { p: "It saves the photos on your wall. If there are a lot, you get more than one zip file. Photos you have hidden are not included." },
      { h: "Saving one photo" },
      { p: "Open any photo and tap **Save this photo**." },
      { warn: "Save the photos you want before your page closes." },
    ],
    related: ["how-long-online", "delete-event-account", "photos-wall"],
  },

  // ───────────── in2min2 as an app ─────────────
  {
    slug: "web-app", group: "app", title: "Is there an in2min2 app? What is the web app?",
    summary: "No app store needed. in2min2 opens in your browser, and you can add it to your home screen so it works like an app.",
    also: "app download install app store play store ios android iphone pwa web app home screen",
    next: { do: "Add it to your home screen", to: "add-to-home-screen", icon: "phone" },
    body: [
      { p: "**You don’t need to download anything.** in2min2 works in the browser on any phone, tablet or computer." },
      { p: "If you like, you can add it to your home screen. It then gets its own icon and opens full-screen, like an app. This is the **web app**. It is the same in2min2, with the same account and the same events." },
      { h: "Why it is not in an app store" },
      { list: [
        "**Getting it:** from a shop you search, download and wait. Here it is two taps in your browser.",
        "**Space:** shop apps usually take tens of MB or more. This takes very little.",
        "**Updates:** you never have to update it. You always get the newest version.",
        "**Taking it off:** press and hold the icon, then remove it, like any other app.",
        "**Your events:** the same account and the same events, whichever way you open it.",
      ] },
      { h: "Your guests never need it" },
      { p: "Guests open your link and reply. They are never asked to install anything. The home-screen option is only for you, the host, inside the builder." },
      { tip: "The web app is optional. If you only make one invitation, you can skip it and just sign in on the website when you need to." },
      { p: "To add it, see [Add in2min2 to your home screen](/help/add-to-home-screen)." },
    ],
    related: ["add-to-home-screen", "phone-and-computer", "remove-the-app"],
  },
  {
    slug: "add-to-home-screen", group: "app", title: "Install or add in2min2 to your phone",
    summary: "No app store. Add it once and it opens from its own icon. Follow the numbers.",
    also: "install add to home screen icon shortcut iphone safari android chrome laptop dock",
    next: { do: "Use it on your computer too", to: "phone-and-computer", icon: "globe" },
    body: [
      { warn: "**Sign in first.** On an iPhone, the home-screen app starts with nothing saved in it, so you sign in again with the same email. An event you have not published yet stays in the browser where you made it. Publish it first, then add in2min2 to your home screen." },
      { h: "iPhone or iPad (Safari)" },
      { steps: [
        "Open in2min2.com/new in **Safari** and sign in.",
        "Tap the **Share** button at the bottom of the screen.",
        "Scroll down and tap **Add to Home Screen**.",
        "Tap **Add**. The in2min2 icon now sits with your other apps.",
      ], icons: ["browser", "share", "download", "check"] },
      { h: "Android (Chrome)" },
      { steps: [
        "Open in2min2.com/new in **Chrome** and sign in.",
        "Tap the **⋮** menu at the top right.",
        "Tap **Add to Home screen** or **Install app**.",
        "Tap **Add** or **Install**. The in2min2 icon now sits with your other apps.",
      ], icons: ["browser", "menu", "download", "check"] },
      { tip: "Opened the link inside WhatsApp or Facebook? Those apps cannot add it to your home screen. Copy the link into Safari or Chrome first, then follow the steps above." },
      { h: "Computer (Chrome or Edge)" },
      { steps: [
        "Open in2min2.com/new and sign in.",
        "Click the small install icon at the right end of the address bar, or open **You** and tap **Add in2min2 to this computer**.",
        "It opens in its own window. On a Mac with Safari, choose **File**, then **Add to Dock**.",
      ], icons: ["browser", "install", "check"] },
      { h: "The quick way: scan this" },
      { qr: "https://in2min2.com/new", caption: "Scan with your phone’s camera to open in2min2. Sign in, then follow the steps above." },
      { h: "If you can’t find the option" },
      { list: [
        "On an iPhone, use **Safari**. If you opened the link from inside WhatsApp, Facebook or Instagram, tap the **⋯** or share icon and choose **Open in Safari** first.",
        "On Android, use **Chrome**. Some other browsers hide the option in their menu.",
        "Already added it? Look for the icon on your home screen or in your app list.",
      ] },
    ],
    related: ["web-app", "phone-and-computer", "remove-the-app"],
  },
  {
    slug: "phone-and-computer", group: "app", title: "Use in2min2 on your phone and your computer",
    summary: "Sign in with the same email on both. Your events are waiting on each.",
    also: "laptop desktop phone sync devices same account switch computer",
    doNow: "events",
    next: { do: "Open your invitation", to: "/new?signin=1", icon: "user" },
    body: [
      { p: "Your events belong to your account, not to one device. Sign in with the **same email** on your phone and your computer, and both show the same events." },
      { h: "What works well where" },
      { list: [
        "**Computer:** the builder on the left and a live preview on the right, which is easier for long words, the day plan and the guest list.",
        "**Phone:** quick changes, the Reply dashboard on the way to the venue, Announce on the day, and the photo wall.",
      ] },
      { h: "Switch between them" },
      { steps: [
        "On the other device, open in2min2.com/new and sign in with the same email.",
        "Tap **You**, then **Your events**, and tap the event.",
      ] },
      { tip: "On a computer, **You** shows a QR code. Scan it with your phone to open in2min2 there." },
      { warn: "An event you have **not published yet**, or changes that are **not live yet**, stay on the device where you made them. They show as \"Only on this phone\" or \"Changes not live yet\". Publish or update first to see them everywhere." },
    ],
    related: ["add-to-home-screen", "sign-in", "publish-your-invitation"],
  },
  {
    slug: "remove-the-app", group: "app", title: "Take in2min2 off your phone, or free up space",
    summary: "Press and hold the icon, then remove it. Your events stay in your account.",
    also: "uninstall remove delete app icon free up space storage memory phone full",
    next: { do: "Delete an event or account too", to: "delete-event-account", icon: "trash" },
    body: [
      { warn: "Removing the icon does **not** delete your events, your account, or your guests’ replies and photos. They stay safe in your account." },
      { h: "iPhone or iPad" },
      { steps: [
        "Press and hold the in2min2 icon.",
        "Tap **Remove App**, then **Delete App**.",
      ] },
      { h: "Android" },
      { steps: [
        "Press and hold the in2min2 icon.",
        "Tap **Uninstall** or **Remove**, then confirm.",
      ] },
      { h: "Computer" },
      { list: [
        "**Chrome or Edge:** open the in2min2 window, click the **⋮** menu, then **Uninstall in2min2**.",
        "**Mac Dock (Safari):** right-click the icon, choose **Options**, then **Remove from Dock**.",
      ] },
      { h: "If your phone is short of space" },
      { p: "in2min2 takes very little room. Before you remove anything else, note that photos a guest has chosen but not yet sent wait on their phone until they send, and an unpublished draft stays on the phone where you made it. Publish the draft first." },
      { p: "To stop your event page showing, or delete the event or your account, see [Delete my event or my account](/help/delete-event-account) and [How long does my page stay online](/help/how-long-online)." },
    ],
    related: ["web-app", "delete-event-account", "how-long-online"],
  },

  // ───────────── Plans, payment and your page ─────────────
  {
    slug: "plans-and-prices", group: "plans", title: "What is free, and what do the paid plans add?",
    summary: "Free is free for ever. Paid plans add more people and photos, and keep your page online longer.",
    also: "price cost pay free upgrade season keepsake half-year pack people",
    next: { do: "Start your free invitation", to: "/new", icon: "envelope" },
    body: (now) => {
      const free = plan("popup"); const festive = plan("festive");
      const paid = PLANS.filter((p) => ["season", "half_year", "keepsake"].includes(p.key));
      const row = (p: typeof free) => [p.name, p.pricePence ? formatPence(p.pricePence) : "Free", String(p.guestLimit), String(p.photoLimit)];
      const ai = [free, ...paid].map((p) => `${p.name} ${p.aiWrites}`).join(", ");
      return [
        ...(now < FESTIVE_UNTIL ? [{ p: `**Until 31 January 2027, every family event is free** with up to ${festive.guestLimit} people and ${festive.photoLimit} photos, online until 90 days after your event.` }] : []),
        { p: "**Memorials are always free.**" },
        { table: [["Plan", "Price", "People", "Photos"], row(free), ...paid.map(row)] },
        { p: `**AI writes included:** ${ai}. How long each plan keeps your page online is in [How long does my page stay online?](/help/how-long-online).` },
        { p: `Need more people? Each extra 100 people is ${formatPence(free.packPence ?? 300)}.` },
        { p: "Paid plans are one payment for one event. There is nothing to renew or cancel." },
        { warn: "Paying opens in February 2027. Until then every page is free." },
        { p: "Community events (melas, tournaments) have their own plan with a small booking fee. It is coming soon." },
      ];
    },
    related: ["how-long-online", "refunds", "limit-guests"],
  },
  {
    slug: "how-long-online", group: "plans", title: "How long does my page stay online, and how do I close it early?",
    summary: "It depends on your plan. You can close it yourself at any time.",
    also: "close early expire reopen end finish remove offline",
    doNow: "settings",
    next: { do: "Save your photos in time", to: "photos-kept", icon: "images" },
    body: (now) => [
      ...(now < FESTIVE_UNTIL ? [{ p: "Until 31 January 2027, a family page stays online until **90 days after your event**, free." }] : []),
      { list: [
        `**Free plan:** ${plan("popup").duration} from the day you publish.`,
        "**Season:** 90 days after the event.",
        "**Half-Year:** 6 months after the event.",
        "**Keepsake:** 12 months after the event.",
        "**Memorials:** 90 days after the event.",
      ] },
      { p: "Open **Settings**, then **Your page online**, to see the exact date." },
      { h: "Close it early" },
      { steps: ["Open **Settings**.", "Under **Your page online**, tap **Close the page now**.", "Tap **Yes, close it now**."] },
      { p: "Guests who open the link then see **This page is now closed**." },
      { h: "Open it again" },
      { p: "Tap **Open it again**. You can do this **within 30 days of closing, and only while your plan’s time has not run out**. After that it cannot be reopened." },
      { warn: "30 days after a page closes, the whole event is deleted and cannot be brought back. **Your events** shows the date." },
    ],
    related: ["photos-kept", "plans-and-prices", "delete-event-account"],
  },
  {
    slug: "refunds", group: "plans", title: "How do I pay, and what is the refund rule?",
    summary: "Payments are taken by Stripe from February 2027. You have 14 days to cancel, and may get a refund in genuine cases.",
    also: "payment card stripe money back cancel cooling off 14 days",
    next: { do: "Write to us about a payment", to: "/contact", icon: "message" },
    body: [
      { warn: "Paying opens in February 2027. Until then every page is free." },
      { h: "Paying" },
      { p: "You pay once for one event, by card, Apple Pay or Google Pay. Payments are taken securely by **Stripe**. We never see your card number. You see the price before you pay." },
      { h: "Cancelling within 14 days" },
      { p: "If you buy a paid plan, UK law gives you **14 days to cancel**, without giving a reason. Your page goes live when you publish, so when you pay we ask you to tick a box to say you want us to start straight away. If you cancel within the 14 days, we may keep a fair amount for the time your page has been live and refund the rest." },
      { p: "The Free plan’s 14 days is a different thing. It is only how long a Free page stays online." },
      { h: "Refunds in genuine cases" },
      { p: `After the 14 days, or if something has gone wrong, you may be given a full or part refund in genuine cases, for example if your page didn’t work on the day or you were charged twice. Write to ${MAIL} and tell us what happened. Attach anything that helps, such as a screenshot, your receipt or the order email. We look at every request and tell you our decision in writing.` },
      { p: "None of this affects your legal rights as a consumer." },
    ],
    related: ["plans-and-prices", "contact-us"],
  },
  {
    slug: "delete-event-account", group: "plans", title: "Delete my event or my account, and what happens to guests’ data",
    summary: "When an account is closed, everything is deleted. Write to us and we do it.",
    also: "remove erase data gdpr close account forget cancel cancelled party called off stop",
    doNow: "events",
    next: { do: "Save your photos first", to: "photos-kept", icon: "images" },
    body: [
      { p: "You can delete your event, or your whole account, at any time." },
      { h: "How" },
      { p: "**One event:** open **Your events**, tap **Delete** under the event, tick the box and tap **Delete for good**. Only the person who made the event can do this. Its guest list, replies and comments go at once, and its photo files within a few days. If the event is only off, tap **Cancel event** instead: the page closes, and you have 30 days to copy your replies and save your photos before it is deleted." },
      { p: `**Your whole account:** write to ${MAIL} from the email address you sign in with. We confirm by email when it is done.` },
      { h: "What is deleted" },
      { list: [
        "Your event pages, words, photos and settings.",
        "Guests’ replies, names, messages, food needs and photos.",
        "Your account and email address.",
      ] },
      { p: "Once an account is closed we do not keep any of it. UK data protection law does not let us keep personal data longer than we need it." },
      { h: "What we may still hold" },
      { list: [
        "**Payment records**, such as invoices, which the law requires us to keep for tax (6 years). These stay with our payment company, Stripe, and hold no guest information.",
        "**Backups**, which clear automatically within 30 days.",
      ] },
      { warn: "Deleting cannot be undone. Tap **Save all photos** in Photos first, and copy your guest list from the **Reply dashboard**." },
    ],
    related: ["photos-kept", "how-long-online", "privacy-summary"],
  },

  // ───────────── Privacy and contact ─────────────
  {
    slug: "privacy-summary", group: "privacy", title: "Privacy: what we keep and who can see it",
    summary: "We keep what we need to run your event, and delete it on a timetable.",
    also: "data protection gdpr ico cookies safe secure",
    next: { do: "Choose who can see your page", to: "private-or-google", icon: "lock" },
    body: [
      { list: [
        "Only people you send the link to can open your page, unless you switch on **Show on Google**.",
        "Guests’ details and photos are visible to you, and your co-hosts. Never to other hosts.",
        "Your whole event is deleted 30 days after your page closes, or after you cancel it.",
        "Payment records are kept for tax. Backups clear within 30 days.",
        "We use what you add only to run your event, and never in our own advertising unless you say yes.",
      ] },
      { p: "Read the full [privacy notice](/privacy) and the [terms](/terms)." },
      { p: `Questions about your data? Write to ${MAIL}.` },
    ],
    related: ["delete-event-account", "private-or-google", "contact-us"],
  },
  {
    slug: "contact-us", group: "privacy", title: "Contact us",
    summary: "Use the form, or email us. A real person replies.",
    also: "email help support message phone",
    next: { do: "Open the contact form", to: "/contact", icon: "message" },
    body: [
      { p: "Use the [contact form](/contact), or email " + MAIL + "." },
      { p: "Please tell us:" },
      { list: ["the email address you sign in with", "the name of your event", "what you were trying to do"] },
      { p: "We reply by email. Please check your spam folder if you hear nothing." },
    ],
    related: ["report-problem", "refunds"],
  },
  {
    slug: "report-problem", group: "privacy", title: "Report a problem",
    summary: "Tell us what happened, and what you saw, so we can fix it quickly.",
    also: "bug error broken not working fault",
    next: { do: "Send us a message", to: "/contact", icon: "message" },
    body: [
      { p: "Send us a message through the [contact form](/contact). The more we know, the faster we fix it." },
      { list: [
        "What you tapped, and what you expected.",
        "What happened instead, and any message on the screen.",
        "Your phone and browser, for example iPhone, Safari.",
        "A screenshot, if you can.",
      ] },
      { tip: "Try closing the page and opening it again first. Often that fixes it." },
    ],
    related: ["contact-us"],
  },
];

export function articleOf(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
export function bodyOf(a: Article, now: number): Block[] {
  return typeof a.body === "function" ? a.body(now) : a.body;
}
export function groupOf(key: string): Group {
  return GROUPS.find((g) => g.key === key) ?? GROUPS[0];
}
// Plain text of a block list, for structured data and search.
export function plainText(blocks: Block[]): string {
  const strip = (s: string) => s.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  return blocks.map((b) =>
    "p" in b ? strip(b.p) : "h" in b ? strip(b.h) : "steps" in b ? b.steps.map(strip).join(" ") : "list" in b ? b.list.map(strip).join(" ")
      : "tip" in b ? strip(b.tip) : "warn" in b ? strip(b.warn) : "qr" in b ? strip(b.caption) : b.table.map((r) => r.map(strip).join(" ")).join(" ")).join(" ");
}
