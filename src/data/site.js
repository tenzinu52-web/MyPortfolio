/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT THIS FILE TO MAKE THE SITE YOURS
 * ─────────────────────────────────────────────────────────────────────────────
 *  Every word, link, skill, project and timeline entry on the site comes from
 *  here. You should not need to touch the components.
 *
 *  Entries marked `placeholder: true` show a small "Placeholder" label until you
 *  replace them and delete the line. Set `showPlaceholderLabels` to false to
 *  hide every label at once.
 *
 *  Links that are empty, or still look like `your-username`, are shown as
 *  disabled instead of pointing nowhere.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const site = {
  // ── Identity ───────────────────────────────────────────────────────────────
  name: 'Ugyen Tenzin',
  initials: 'UT',
  role: 'Front-End Developer',
  location: 'Bhutan',
  email: 'tenzinu52@gmail.com',
  socials: {
    github: 'https://github.com/tenzinu52-web',
    linkedin: 'https://www.linkedin.com/in/your-username', // PLACEHOLDER: add yours
  },
  // Your CV for the "View CV" link. Put the PDF in public/ and use its path, e.g. '/cv.pdf'.
  cv: '',

  showPlaceholderLabels: true,

  // ── SEO ────────────────────────────────────────────────────────────────────
  seo: {
    title: '', // empty = "Ugyen Tenzin | Front-End Developer"
    description:
      'Ugyen Tenzin is a front-end developer from Bhutan building fast, well-crafted websites with React for restaurants, retail brands and travel businesses.',
    siteUrl: '', // your live address, e.g. 'https://ugyentenzin.dev'. Enables canonical + preview image tags.
    ogImage: '', // e.g. '/images/og.png' (1200×630). Needs siteUrl.
  },

  // ── Navigation (ids must match the section ids) ────────────────────────────
  nav: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'journey', label: 'Journey' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
  ],

  // ── Hero ───────────────────────────────────────────────────────────────────
  hero: {
    greeting: "Kuzuzangpo la, I'm", // 'Kuzuzangpo la' is the Dzongkha hello
    tagline: 'I build fast, clear websites that feel good to use.',
    bio: "I'm a front-end developer based in Bhutan, studying computer science at GCIT. I build websites for restaurants, retail brands and travel businesses, and I'm always learning something new.",
    portrait: '/images/portrait.jpg',
    portraitAlt: 'Ugyen Tenzin in a gho, in front of a golden dharma wheel',
    // The square of the portrait shown inside the round 3D frame: [left, top, size] as fractions of the photo width.
    portraitCrop: [0.13, 0.15, 0.74],
    // Small cards that float around the 3D frame. `icon` is any Lucide icon name.
    cards: [
      { icon: 'MapPin', label: 'Based in', value: 'Bhutan' },
      { icon: 'GraduationCap', label: 'Studying', value: 'Computer Science, GCIT' },
      { icon: 'Layers', label: 'Websites shipped', value: '{projectCount}' },
      { icon: 'Sparkles', label: 'Focus', value: 'AI & full-stack' },
    ],
  },

  // ── About ──────────────────────────────────────────────────────────────────
  about: {
    title: 'About me',
    lead: 'I build for the web because I like the moment an idea becomes something you can click, scroll and use.',
    paragraphs: [
      "I'm studying computer science, specialising in AI and full-stack development, at Gyalpozhing College of Information Technology in Thimphu. Outside class I learn by building. I started with HTML and CSS, then moved on to JavaScript, React and the tools around them.",
      "I'm based in Bhutan and work mostly with small businesses: restaurants, retail brands and travel. The front end is where I'm strongest, but I'm increasingly drawn to the whole product: APIs, databases and the AI features that are becoming part of everyday software.",
    ],
    placeholder: true, // Draft copy. Rewrite in your own words, then delete this line.
    interests: [
      { icon: 'Monitor', title: 'Web development', text: 'Responsive, well-crafted interfaces.' },
      { icon: 'BrainCircuit', title: 'Artificial intelligence', text: 'How AI works and how to build with it.' },
      { icon: 'Database', title: 'Full-stack development', text: 'Whole products, from database to browser.' },
      { icon: 'Rocket', title: 'Emerging technology', text: 'What the web and its tools do next.' },
    ],
  },

  // ── Journey (the timeline) ─────────────────────────────────────────────────
  // category: 'Education', 'Client work', 'Own projects' or 'Learning'. Newest first.
  journey: [
    {
      period: '2025 to 2029',
      category: 'Education',
      title: 'Bachelor of Computer Science (AI & Fullstack Development)',
      org: 'Gyalpozhing College of Information Technology, Royal University of Bhutan · Thimphu',
      text: 'A four-year degree in the School of Future Computing. Modules include back-end web development, machine learning, deep learning, natural language processing and mobile app development, finishing with an industry capstone project.',
      tags: ['Full-stack', 'Machine learning', 'Mobile'],
    },
    {
      period: '20XX to present',
      category: 'Client work',
      title: 'Freelance web developer',
      org: 'Restaurants, retail and services in Bangkok',
      text: 'Websites for Klean Khao, MOR.BKK and Culture Barbershop BKK: menus and ordering, a streetwear storefront, and service lists with online booking.',
      tags: ['React', 'Responsive design', 'Client projects'],
      placeholder: true, // add the year you started, then delete this line
    },
    {
      period: '20XX',
      category: 'Own projects',
      title: 'Travel and education websites',
      org: 'Global Youth Expedition · Siam Local Trip',
      text: 'Sites for an expedition programme for Bhutanese high school students and a Thailand travel business, with trip itineraries, a destination map and WhatsApp contact.',
      tags: ['Content design', 'Maps', 'Travel'],
      placeholder: true, // add the year, then delete this line
    },
    {
      period: '20XX',
      category: 'Learning',
      title: 'First lines of code',
      org: 'Self-taught',
      text: 'Started with HTML and CSS, then moved on to JavaScript, React and the tools around them, learning by building real pages.',
      tags: ['HTML', 'CSS', 'JavaScript'],
      placeholder: true, // add the year, then delete this line
    },
  ],

  // ── Skills ─────────────────────────────────────────────────────────────────
  // `icon` is a Simple Icons name (simpleicons.org), or a Lucide icon name for tools without a logo there.
  // Add `level: 0–100` to an item to show a progress bar for it.
  skills: {
    title: 'Skills & tools',
    description: 'The languages, frameworks and tools I use to take a site from idea to launch.',
    groups: [
      {
        title: 'Frontend',
        icon: 'Palette',
        items: [
          { name: 'HTML', icon: 'siHtml5' },
          { name: 'CSS', icon: 'siCss' },
          { name: 'JavaScript', icon: 'siJavascript' },
          { name: 'React', icon: 'siReact' },
        ],
      },
      {
        title: 'Backend',
        icon: 'Server',
        items: [
          { name: 'Node.js', icon: 'siNodedotjs' },
          { name: 'Express.js', icon: 'siExpress' },
          { name: 'MySQL', icon: 'siMysql' },
        ],
      },
      {
        title: 'Programming',
        icon: 'Code',
        items: [
          { name: 'Java', icon: 'siOpenjdk' },
          { name: 'Python', icon: 'siPython' },
          { name: 'JavaScript', icon: 'siJavascript' },
        ],
      },
      {
        title: 'Tools',
        icon: 'Wrench',
        items: [
          { name: 'Git', icon: 'siGit' },
          { name: 'GitHub', icon: 'siGithub' },
          { name: 'VS Code', icon: 'SquareCode', color: '#007ACC' },
          { name: 'Figma', icon: 'siFigma' },
        ],
      },
    ],
  },

  // ── Projects ───────────────────────────────────────────────────────────────
  // Screenshots live in public/projects/<slug>.webp and <slug>-mobile.webp.
  // `npm run shots` takes fresh ones from each live site.
  //   kind    'client' or 'own'
  //   accent  the colour of the card's glow, taken from the site itself
  //   tech    technologies used. Empty = a placeholder label shows.
  //   github  optional repository URL. A "Source" button appears only when set.
  portfolio: {
    title: 'Selected projects',
    description: 'Websites for clients and for projects of my own. Open any card for a closer look.',
    projects: [
      {
        title: 'Klean Khao',
        kind: 'client',
        summary: 'Restaurant website',
        description:
          "A website for a Thai rice bowl restaurant in Thonglor, Bangkok. It covers the menu and cold-pressed juices, a build-your-own-bowl tool, the founders' story, merch and visit and ordering details.",
        highlights: ['Build-your-own-bowl tool', 'Menu & juices', 'Ordering details'],
        tech: [],
        github: '',
        demo: 'https://kleankhao.com',
        accent: '#2f6b3f',
      },
      {
        title: 'MOR.BKK',
        kind: 'client',
        summary: 'Retail brand website',
        description:
          'The online home of a Bangkok streetwear store that stocks labels such as BAPE, Stüssy and Human Made.',
        highlights: ['Brand storytelling', 'Label showcase', 'Store details'],
        tech: [],
        github: '',
        demo: 'https://morbkk.com',
        accent: '#6b6b6b',
      },
      {
        title: 'Culture Barbershop BKK',
        kind: 'client',
        summary: 'Barbershop website',
        description:
          'A website for a barbershop on Sukhumvit 89, Bangkok: services and prices in baht, the barber lineup, a lookbook gallery, Google reviews and visit details. Bookings run through Fresha.',
        highlights: ['Services & prices', 'Lookbook gallery', 'Fresha booking'],
        tech: [],
        github: '',
        demo: 'https://culturebarbershopbkk.com',
        accent: '#3f5bd8',
      },
      {
        title: 'Global Youth Expedition',
        kind: 'own',
        summary: 'Youth expedition website',
        description:
          'A site for an organisation that runs supervised educational expeditions for Bhutanese high school students. It presents an 11-day Thailand programme of university and workplace visits, culture and adventure.',
        highlights: ['11-day itinerary', 'University visits', 'Parent information'],
        tech: [],
        github: '',
        demo: 'https://globalyouthexpedition.com',
        accent: '#18a4c9',
      },
      {
        title: 'Siam Local Trip',
        kind: 'own',
        summary: 'Travel business website',
        description:
          'A website for a Thailand travel business that offers local experiences and tour packages. It shows featured trips, a destination map, travel services, trip customisation and a WhatsApp contact.',
        highlights: ['Destination map', 'Trip customisation', 'WhatsApp contact'],
        tech: [],
        github: '',
        demo: 'https://localtripthailand.com',
        accent: '#2c7a68',
      },
    ],
  },

  // ── Contact ────────────────────────────────────────────────────────────────
  // How messages are delivered is described in README.md ("Contact form").
  contact: {
    title: "Let's build something",
    description:
      "Have a project in mind, a role to fill or just want to say hello? Send a message and I'll reply as soon as I can.",
    mailSubject: 'Hello from your portfolio',
    closing: 'Thanks for scrolling this far. Kadrinchey la.',
  },
}

/** "Culture Barbershop BKK" -> "culture-barbershop-bkk" */
export const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
