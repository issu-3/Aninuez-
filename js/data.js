/**
 * ANINUEZ — Editorial Guides Dataset & Sample Schedule
 * Zero external dependencies. Built-in guides carry their real fixed
 * publish date (9 Dec 2026); timestamps do not refresh on load.
 */
(function (global) {
  "use strict";

  const BASE_TIME = Date.parse("2026-12-09T05:00:00Z"); // fixed publish date of built-in guides

  function hoursAgoISO(hours) {
    return new Date(BASE_TIME - hours * 3600 * 1000).toISOString();
  }

  const CATEGORIES = {
    anime: {
      slug: "anime",
      name: "Anime",
      description:
        "Beginner watch guides, chronological watch orders, demographic explainers, and overviews of notable Japanese animated series.",
      accent: "#E50914",
      gradient: "linear-gradient(135deg, #2B070E 0%, #E50914 55%, #14141C 100%)"
    },
    manga: {
      slug: "manga",
      name: "Manga",
      description:
        "Reading guides, worldbuilding breakdowns, format explainers, and entry points for acclaimed Japanese manga series.",
      accent: "#F97316",
      gradient: "linear-gradient(135deg, #2D1206 0%, #C2410C 55%, #14141C 100%)"
    },
    manhwa: {
      slug: "manhwa",
      name: "Manhwa",
      description:
        "Korean webtoon primers, progression-fantasy explainers, and comparisons between vertical-scroll comics and their adaptations.",
      accent: "#3B82F6",
      gradient: "linear-gradient(135deg, #091B3A 0%, #2563EB 55%, #14141C 100%)"
    },
    manhua: {
      slug: "manhua",
      name: "Manhua",
      description:
        "Chinese comic guides covering cultivation systems, wuxia vs. xianxia distinctions, and long-running fantasy series.",
      accent: "#10B981",
      gradient: "linear-gradient(135deg, #06281E 0%, #059669 55%, #14141C 100%)"
    },
    donghua: {
      slug: "donghua",
      name: "Donghua",
      description:
        "Introductions to 2D and 3D Chinese animation, cross-media watch orders, and accessible starting points for newcomers.",
      accent: "#8B5CF6",
      gradient: "linear-gradient(135deg, #1E0B3B 0%, #7C3AED 55%, #14141C 100%)"
    },
    webnovel: {
      slug: "webnovel",
      name: "Webnovel",
      description:
        "Guides to serialized web fiction, world systems, novel-to-comic comparisons, and how web serials become print and anime adaptations.",
      accent: "#EC4899",
      gradient: "linear-gradient(135deg, #330820 0%, #DB2777 55%, #14141C 100%)"
    }
  };

  const BREAKING_ITEMS = [
    {
      id: "anime-attack-on-titan-watch-guide",
      label: "ANIME",
      text: "New anime beginner guides and chronological watch orders added"
    },
    {
      id: "manga-one-piece-worldbuilding-guide",
      label: "MANGA",
      text: "Manga desk: One Piece, Berserk, Monster, and Chainsaw Man reading guides"
    },
    {
      id: "manhwa-solo-leveling-beginner-guide",
      label: "MANHWA",
      text: "Trending topics: Solo Leveling, Tower of God, and Omniscient Reader primers"
    },
    {
      id: "manhua-wuxia-xianxia-xuanhuan-explainer",
      label: "MANHUA",
      text: "Genre explainers: Wuxia vs. Xianxia, Martial Peak, and Soul Land guides"
    },
    {
      id: "donghua-link-click-watch-guide",
      label: "DONGHUA",
      text: "Donghua spotlights: Link Click, Heaven Official's Blessing, and 2D/3D styles"
    },
    {
      id: "webnovel-lord-of-the-mysteries-guide",
      label: "WEBNOVEL",
      text: "Webnovel guides: Lord of the Mysteries and The Beginning After The End"
    }
  ];

  const RAW_ARTICLES = [
    {
      id: "anime-attack-on-titan-watch-guide",
      image: "https://aninuez.vercel.app/images/anime-attack-on-titan-watch-guide.jpg",
      title: "Attack on Titan: Beginner's Guide & Chronological Watch Order",
      category: "anime",
      featured: true,
      excerpt:
        "How Hajime Isayama's dark survival story unfolds from the fall of Shiganshina to its multi-part finale, and how to watch every season in order.",
      body: [
        "Attack on Titan begins in a walled civilization where humanity survives behind three concentric barriers—Maria, Rose, and Sina—to keep out towering humanoid creatures known as Titans. When the outer wall is breached, young Eren Yeager, Mikasa Ackerman, and Armin Arlert join the Scout Regiment in hopes of reclaiming the outside world.",
        "For first-time viewers, the main television series is best watched strictly in broadcast order from Season 1 through Season 2, Season 3 (Parts 1 and 2), and The Final Season. Because the series relies heavily on gradual mystery reveals about the world beyond the walls, watching out of sequence can spoil major turning points.",
        "Several optional OVA episodes—such as No Regrets, which explores Levi Ackerman's backstory, and Lost Girls—add character depth without being mandatory for the central plot. These fit naturally between Season 1 and Season 3 once the core cast and Scout leadership are familiar.",
        "Tonally, Attack on Titan evolves from a desperate survival horror premise into a layered political and historical drama. New viewers should be prepared for intense action, bleak stakes, and shifting perspectives as the narrative expands."
      ],
      author: "ANINUEZ Anime Desk",
      offsetHours: 1.5,
      tags: ["Attack on Titan", "Watch Order", "Beginner Guide", "Action", "Dark Fantasy"],
      popularity: 985,
      status: "completed",
      gradient: "radial-gradient(circle at 20% 20%, rgba(229,9,20,0.65), transparent 55%), linear-gradient(135deg, #1B0B12 0%, #0A0A0F 100%)",
      visualLabel: "WATCH ORDER GUIDE"
    },
    {
      id: "anime-jujutsu-kaisen-where-to-start",
      image: "https://aninuez.vercel.app/images/anime-jujutsu-kaisen-where-to-start.jpg",
      title: "Jujutsu Kaisen Watch Guide: Series, Prequel Film, and Core World Concepts",
      category: "anime",
      excerpt:
        "Where to place the Jujutsu Kaisen 0 film alongside the television seasons, plus a spoiler-free primer on cursed energy and sorcerers.",
      body: [
        "Created by Gege Akutami, Jujutsu Kaisen follows high schooler Yuji Itadori after he swallows a cursed talisman—a finger belonging to the ancient King of Curses, Ryomen Sukuna—and enters Tokyo Jujutsu High to learn how to contain and confront supernatural threats.",
        "In the series' world, negative human emotions manifest as Curses, while trained Jujutsu Sorcerers channel cursed energy into specialized techniques and Domain Expansions. Understanding these foundational rules early makes the series' tactical battles much easier to follow.",
        "Newcomers often ask whether to start with Season 1 or the prequel film Jujutsu Kaisen 0. Watching Season 1 first introduces the power system, school setting, and mentor Satoru Gojo smoothly, making Jujutsu Kaisen 0 an ideal watch right before Season 2.",
        "Alternatively, viewers who prefer strict chronological order can begin with Jujutsu Kaisen 0, which centers on Yuta Okkotsu a year prior to Yuji's arrival, before moving into Season 1 and the subsequent flashback and Shibuya arcs."
      ],
      author: "ANINUEZ Anime Desk",
      offsetHours: 4,
      tags: ["Jujutsu Kaisen", "Watch Order", "Supernatural", "Shonen", "Guide"],
      popularity: 910,
      status: "ongoing",
      gradient: "radial-gradient(circle at 80% 25%, rgba(59,130,246,0.5), transparent 55%), linear-gradient(135deg, #0D1528 0%, #14141C 100%)",
      visualLabel: "WHERE TO START"
    },
    {
      id: "anime-frieren-guide-tone-themes",
      image: "https://aninuez.vercel.app/images/anime-frieren-guide-tone-themes.jpg",
      title: "Frieren: Beyond Journey's End — A Beginner's Guide to Its Quiet Fantasy World",
      category: "anime",
      excerpt:
        "Instead of opening with a quest to defeat the Demon King, this contemplative fantasy explores what happens decades after the heroes' victory.",
      body: [
        "Frieren: Beyond Journey's End flips traditional fantasy structure on its head by opening at the end of a ten-year adventure. After the Hero's Party defeats the Demon King, the elven mage Frieren—whose lifespan stretches across centuries—watches her human companions grow old and pass away.",
        "Realizing how little she understood her former comrade Himmel during their journey, Frieren sets out decades later with young mage Fern and warrior Stark. Rather than rushing toward a single grand battle, the story lingers on small towns, folk magic, and quiet memories.",
        "For viewers accustomed to high-tempo action fantasy, Frieren offers a refreshing change of pace. Its action sequences are crisp and deliberate, yet its emotional core rests on themes of grief, passage of time, and appreciating fleeting relationships.",
        "Newcomers can jump straight into the anime or the original manga without prior background, as the series naturally introduces its magic system and history along the road."
      ],
      author: "ANINUEZ Editorial",
      offsetHours: 11,
      tags: ["Frieren", "Fantasy", "Beginner Guide", "Character Study", "Anime"],
      popularity: 865,
      status: "ongoing",
      gradient: "radial-gradient(circle at 30% 70%, rgba(236,72,153,0.45), transparent 55%), linear-gradient(135deg, #230F1D 0%, #14141C 100%)",
      visualLabel: "SERIES PRIMER"
    },
    {
      id: "anime-one-piece-beginner-entry-guide",
      image: "https://aninuez.vercel.app/images/anime-one-piece-beginner-entry-guide.jpg",
      title: "How to Start One Piece: Anime, Manga, and Story Saga Structure Explained",
      category: "anime",
      excerpt:
        "A practical roadmap for newcomers weighing the anime against the manga and wanting to understand how the Grand Line's sagas fit together.",
      body: [
        "Eiichiro Oda's One Piece follows Monkey D. Luffy and the Straw Hat Pirates as they sail across uncharted oceans in search of the legendary treasure left behind by the Pirate King, Gol D. Roger. Though its length can look intimidating, the story is structured into clear, self-contained sagas.",
        "The journey begins in the East Blue Saga, which introduces Luffy's core crewmates and establishes the heart of the adventure before the ship crosses into the unpredictable Grand Line. Watching or reading through the Arlong Park arc is widely considered the best milestone to decide if the series clicks for you.",
        "Newcomers choosing between formats often weigh pacing against atmosphere. The manga offers brisker pacing and Oda's original cover stories, while the anime brings voice acting, orchestral music, and iconic emotional moments—though viewers can skip optional non-canon filler arcs if they prefer a streamlined watch.",
        "Whichever medium you choose, taking One Piece one saga at a time turns a sprawling maritime epic into an approachable, rewarding journey."
      ],
      author: "ANINUEZ Anime Desk",
      offsetHours: 29,
      tags: ["One Piece", "Beginner Guide", "Anime vs Manga", "Shonen", "Adventure"],
      popularity: 890,
      status: "ongoing",
      gradient: "radial-gradient(circle at 70% 20%, rgba(245,158,11,0.45), transparent 50%), linear-gradient(135deg, #241908 0%, #14141C 100%)",
      visualLabel: "ENTRY ROADMAP"
    },
    {
      id: "anime-demographics-shonen-seinen-shojo",
      image: "https://aninuez.vercel.app/images/anime-demographics-shonen-seinen-shojo.jpg",
      title: "Shonen, Shojo, Seinen, and Josei Explained: Understanding Anime & Manga Demographics",
      category: "anime",
      excerpt:
        "Why Japanese demographic labels describe target magazine audiences rather than strict genres, and how to use them to find your next favorite series.",
      body: [
        "Readers new to Japanese anime and manga often treat terms like Shonen, Shojo, Seinen, and Josei as story genres. In Japanese publishing, however, these labels indicate the primary audience demographic of the magazine where a manga was serialized.",
        "Shonen magazines target younger male readers and feature action adventures like One Piece and Jujutsu Kaisen alongside comedies and sports dramas. Shojo magazines target younger female readers and span everything from school romance to supernatural mysteries and historical epics.",
        "Seinen and Josei publications target older teen and adult men and women respectively, allowing room for slower pacing, psychological thrillers like Naoki Urasawa's Monster, workplace dramas, and intricate historical fiction like Vagabond.",
        "Because these categories describe audience rather than tone, a shonen title can be dark and philosophical while a seinen series can be a cozy slice-of-life. Looking past the label helps readers discover great stories across every category."
      ],
      author: "ANINUEZ Guides Team",
      offsetHours: 48,
      tags: ["Shonen", "Seinen", "Shojo", "Josei", "Genre Explainer"],
      popularity: 740,
      status: "completed",
      gradient: "radial-gradient(circle at 25% 25%, rgba(16,185,129,0.5), transparent 55%), linear-gradient(135deg, #09211B 0%, #14141C 100%)",
      visualLabel: "DEMOGRAPHICS GUIDE"
    },
    {
      id: "manga-one-piece-worldbuilding-guide",
      image: "https://aninuez.vercel.app/images/manga-one-piece-worldbuilding-guide.jpg",
      title: "One Piece Worldbuilding Guide: Seas, Devil Fruits, and Major Global Factions",
      category: "manga",
      excerpt:
        "A high-level primer on the geography of the Four Blues, how Devil Fruit powers work, and the shifting balance between pirates and Marines.",
      body: [
        "One of One Piece's defining strengths is its interconnected world. The planet is divided by a massive continent called the Red Line and a perilous equatorial sea current known as the Grand Line, splitting the oceans into four outer seas: East, West, North, and South Blue.",
        "Navigating the Grand Line requires a Log Pose rather than a standard compass because each island generates its own magnetic field. This geography naturally turns every island into a distinct miniature ecosystem with its own culture, architecture, and conflict.",
        "Combat and exploration are shaped by Devil Fruits—mysterious fruits that grant unique supernatural abilities at the cost of losing the ability to swim. They fall into three main types: Paramecia (body or environment alterations), Zoan (animal transformations), and Logia (elemental intangibility).",
        "Overarching these adventures is a tense three-way balance among independent pirate crews, the Marine forces upholding World Government order, and the Revolutionary Army challenging global authority."
      ],
      author: "ANINUEZ Manga Desk",
      offsetHours: 2.5,
      tags: ["One Piece", "Worldbuilding", "Manga", "Devil Fruits", "Explainer"],
      popularity: 950,
      status: "ongoing",
      gradient: "radial-gradient(circle at 75% 30%, rgba(249,115,22,0.6), transparent 55%), linear-gradient(135deg, #271107 0%, #14141C 100%)",
      visualLabel: "WORLD & LORE"
    },
    {
      id: "manga-berserk-reading-guide",
      image: "https://aninuez.vercel.app/images/manga-berserk-reading-guide.jpg",
      title: "Understanding Berserk: Dark Fantasy Themes, Arcs, and Where to Begin",
      category: "manga",
      excerpt:
        "An orientation guide to Kentaro Miura's landmark dark fantasy manga, explaining its flashback structure and why the printed page remains essential.",
      body: [
        "Kentaro Miura's Berserk follows Guts, a wandering mercenary carrying a massive iron sword in a brutal medieval-inspired world haunted by demonic Apostles. Beneath its visceral combat, the series is deeply concerned with trauma, agency, and loyalty.",
        "New readers are sometimes surprised by the manga's opening structure: the initial Black Swordsman arc introduces Guts at his most hardened and cynical before transitioning into the lengthy Golden Age flashback, which reveals his years with Griffith and the Band of the Hawk.",
        "Because later animated adaptations cover only portions of the story or alter key sequences, reading the manga from Volume 1 remains the most complete way to experience Miura's detailed linework and character arcs.",
        "Prospective readers should also note that Berserk contains intense violence and mature themes throughout, making content awareness worthwhile before diving in."
      ],
      author: "ANINUEZ Manga Desk",
      offsetHours: 9,
      tags: ["Berserk", "Dark Fantasy", "Seinen", "Reading Guide", "Manga"],
      popularity: 840,
      status: "ongoing",
      gradient: "radial-gradient(circle at 20% 80%, rgba(249,115,22,0.45), transparent 55%), linear-gradient(135deg, #1E130B 0%, #14141C 100%)",
      visualLabel: "READING GUIDE"
    },
    {
      id: "manga-monster-naoki-urasawa-guide",
      image: "https://aninuez.vercel.app/images/manga-monster-naoki-urasawa-guide.jpg",
      title: "Monster Reading & Watching Guide: Naoki Urasawa's Psychological Thriller",
      category: "manga",
      excerpt:
        "Why this grounded medical-mystery thriller set in post-Cold War Germany stands apart from action-driven manga and how its anime compares.",
      body: [
        "Monster opens in late-1980s Germany with Dr. Kenzo Tenma, a brilliant Japanese neurosurgeon who chooses to operate on a young boy named Johan Liebert rather than a prominent politician—a decision that costs Tenma his hospital standing.",
        "Years later, a string of unexplained murders forces Tenma to confront the possibility that the boy he saved has grown into a calculating manipulator. Disgraced and framed, Tenma travels across Germany and Central Europe to uncover Johan's past.",
        "Unlike supernatural battle series, Monster derives its tension from investigative journalism, moral dilemmas, and intimate character portraits of everyday people caught in Johan's wake.",
        "Both the completed manga and its full anime adaptation cover the entire story faithfully, meaning newcomers can pick whichever format suits their preference for reading speed or atmospheric pacing."
      ],
      author: "ANINUEZ Manga Desk",
      offsetHours: 22,
      tags: ["Monster", "Mystery", "Thriller", "Seinen", "Completed"],
      popularity: 770,
      status: "completed",
      gradient: "radial-gradient(circle at 65% 70%, rgba(229,9,20,0.5), transparent 55%), linear-gradient(135deg, #240B13 0%, #14141C 100%)",
      visualLabel: "THRILLER PRIMER"
    },
    {
      id: "manga-chainsaw-man-part-one-guide",
      image: "https://aninuez.vercel.app/images/manga-chainsaw-man-part-one-guide.jpg",
      title: "Chainsaw Man Primer: Devils, Public Safety, and Part 1 vs. Part 2",
      category: "manga",
      excerpt:
        "A general look at Tatsuki Fujimoto's kinetic dark-comedy series, how Devil contracts work, and how the story shifts between its two major parts.",
      body: [
        "Set in an alternate late-1990s world where Devils are born from collective human fears, Chainsaw Man begins with Denji, an impoverished teenager working off debts alongside his chainsaw-dog Devil, Pochita. After an ambush leaves Denji near death, the two merge into a Devil-human hybrid.",
        "Recruited into Japan's Public Safety Devil Hunters, Denji works alongside focused swordsman Aki Hayakawa and chaotic fiend Power. Much of the series' appeal lies in its blend of absurd humor, cinematic panel layouts, and unexpected emotional vulnerability.",
        "In the manga, the narrative is divided into two distinct halves: Part 1 focuses on the Public Safety Bureau and builds to a self-contained climax, while Part 2 shifts perspective toward high school life and new protagonist Asa Mitaka.",
        "Newcomers who enjoy the anime's opening chapters can pick up the manga smoothly to see how Fujimoto's fast-paced paneling drives the larger story."
      ],
      author: "ANINUEZ Manga Desk",
      offsetHours: 54,
      tags: ["Chainsaw Man", "Manga", "Action", "Shonen", "Guide"],
      popularity: 795,
      status: "ongoing",
      gradient: "radial-gradient(circle at 30% 30%, rgba(234,88,12,0.5), transparent 50%), linear-gradient(135deg, #221409 0%, #14141C 100%)",
      visualLabel: "SERIES OVERVIEW"
    },
    {
      id: "manga-how-to-read-formats-volumes",
      image: "https://aninuez.vercel.app/images/manga-how-to-read-formats-volumes.jpg",
      title: "Manga Format Guide: Magazine Serialization, Tankobon Volumes, and Omnibus Editions",
      category: "manga",
      excerpt:
        "From right-to-left reading flow to understanding the difference between weekly chapters, single volumes, and collector omnibuses.",
      body: [
        "If you are picking up your first physical or digital manga, the most immediate difference from Western comics is reading direction: traditional Japanese manga reads from right to left across pages and speech bubbles, starting at what feels like the back cover of an English book.",
        "Most commercial manga debuts chapter-by-chapter in weekly or monthly anthology magazines before being compiled into standalone paperbacks called tankobon. Volume releases often include cleaned-up artwork, bonus sketches, and author notes.",
        "In English print catalogs, popular completed or long-running titles are frequently repackaged into 2-in-1 or 3-in-1 omnibus editions, or oversized hardcover collector editions that showcase detailed artwork at a larger trim size.",
        "Digital manga apps offer an easy way to sample opening chapters before deciding whether to collect tankobon volumes or larger omnibus sets on a shelf."
      ],
      author: "ANINUEZ Guides Team",
      offsetHours: 68,
      tags: ["Manga", "Format Guide", "Tankobon", "Beginner Guide", "Print"],
      popularity: 680,
      status: "completed",
      gradient: "radial-gradient(circle at 75% 55%, rgba(249,115,22,0.45), transparent 55%), linear-gradient(135deg, #241309 0%, #14141C 100%)",
      visualLabel: "FORMAT EXPLAINER"
    },
    {
      id: "manhwa-solo-leveling-beginner-guide",
      image: "https://aninuez.vercel.app/images/manhwa-solo-leveling-beginner-guide.jpg",
      title: "Solo Leveling Complete Primer: Gates, Hunter Ranks, and Manhwa to Anime",
      category: "manhwa",
      excerpt:
        "How Sung Jinwoo's progression from the weakest E-rank hunter shapes this flagship Korean webtoon, plus how the novel, manhwa, and anime connect.",
      body: [
        "Solo Leveling takes place in a modern world connected to monster-filled dungeons through mysterious portals called Gates. To protect cities from dungeon breaks, awakened humans known as Hunters—ranked from E to S—enter Gates to clear bosses and harvest magical resources.",
        "Protagonist Sung Jinwoo starts at the very bottom as an injury-prone E-rank Hunter scraping together money for his family. After surviving a deadly hidden Double Dungeon, he gains access to a mysterious System interface that lets him level up his stats and command defeated foes as shadow soldiers.",
        "Originally written as a Korean webnovel by Chugong, Solo Leveling gained massive global recognition through its full-color webtoon adaptation illustrated by DUBU (REDICE Studio), known for dynamic vertical-scroll action framing.",
        "Because the main manhwa story is complete and faithfully adapted into an ongoing anime series, newcomers can enjoy either medium—reading the webtoon for complete story payoff or watching the anime for kinetic combat and music."
      ],
      author: "ANINUEZ Manhwa Desk",
      offsetHours: 3,
      tags: ["Solo Leveling", "Manhwa", "Webtoon", "Beginner Guide", "Completed"],
      popularity: 965,
      status: "completed",
      gradient: "radial-gradient(circle at 75% 25%, rgba(59,130,246,0.65), transparent 55%), linear-gradient(135deg, #091733 0%, #14141C 100%)",
      visualLabel: "SERIES PRIMER"
    },
    {
      id: "manhwa-tower-of-god-world-guide",
      image: "https://aninuez.vercel.app/images/manhwa-tower-of-god-world-guide.jpg",
      title: "Tower of God Beginner's Guide: Floors, Positions, and Climber Roles Explained",
      category: "manhwa",
      excerpt:
        "Understand Regulars vs. Irregulars, Shinsu energy, and team battle roles before climbing SIU's sprawling fantasy webtoon.",
      body: [
        "SIU's Tower of God begins with Twenty-Fifth Bam, a boy who enters a colossal, mysterious Tower simply to reunite with his friend Rachel. Inside, every floor resembles an entire world governed by strict Floor Administrators and high-stakes tests.",
        "Climbers chosen by the Tower's guardian are called Regulars, while rare outsiders who force the Tower's doors open themselves—like Bam—are feared and watched as Irregulars. Mastering the Tower's ambient energy, known as Shinsu, is key to surviving higher floors.",
        "Early arcs establish a tactical team system with five core positions: Fishermen lead close-range combat, Spear Bearers strike from afar, Light Bearers provide tactical vision and command, Scouts gather intel, and Wave Controllers manipulate Shinsu.",
        "With its vast cast of factions, royal families, and shifting alliances, Tower of God rewards patient readers who enjoy ensemble worldbuilding and gradual lore mysteries."
      ],
      author: "ANINUEZ Manhwa Desk",
      offsetHours: 7,
      tags: ["Tower of God", "Manhwa", "Worldbuilding", "Webtoon", "Fantasy"],
      popularity: 905,
      status: "ongoing",
      gradient: "radial-gradient(circle at 20% 35%, rgba(96,165,250,0.55), transparent 55%), linear-gradient(135deg, #0C1A38 0%, #14141C 100%)",
      visualLabel: "WORLD & ROLES"
    },
    {
      id: "manhwa-omniscient-reader-guide",
      image: "https://aninuez.vercel.app/images/manhwa-omniscient-reader-guide.jpg",
      title: "Omniscient Reader's Viewpoint Guide: Scenarios, Constellations, and Meta-Storytelling",
      category: "manhwa",
      excerpt:
        "How Kim Dokja uses ten years of reading an obscure apocalypse webnovel to survive when its fictional scenarios become reality.",
      body: [
        "Omniscient Reader's Viewpoint starts on a subway train in Seoul when ordinary office worker Kim Dokja finishes the final chapter of an obscure webnovel he followed for years—only for the novel's apocalyptic opening scenario to begin in the real world moments later.",
        "Armed with foreknowledge of hidden routes, character traits, and future calamities, Dokja must navigate survival tasks overseen by supernatural Dokkaebi streamers while powerful mythical beings called Constellations watch and sponsor favored incarnations.",
        "What elevates the series beyond standard survival-game fiction is its focus on storytelling itself: how readers, authors, and protagonists interpret a narrative, and what happens when someone who stood outside the story becomes part of it alongside its original hero, Yoo Joonghyuk.",
        "Newcomers can read the ongoing full-color webtoon adaptation for expressive visual storytelling or explore the completed original webnovel for deeper internal monologue."
      ],
      author: "ANINUEZ Manhwa Desk",
      offsetHours: 16,
      tags: ["Omniscient Reader", "Manhwa", "Webtoon", "Fantasy", "Guide"],
      popularity: 880,
      status: "ongoing",
      gradient: "radial-gradient(circle at 80% 75%, rgba(37,99,235,0.5), transparent 55%), linear-gradient(135deg, #081226 0%, #14141C 100%)",
      visualLabel: "CONCEPT EXPLAINER"
    },
    {
      id: "manhwa-vs-manga-format-differences",
      image: "https://aninuez.vercel.app/images/manhwa-vs-manga-format-differences.jpg",
      title: "Manga vs. Manhwa vs. Manhua: Key Differences in Format, Direction, and Color",
      category: "manhwa",
      excerpt:
        "A side-by-side breakdown of Japanese manga, Korean manhwa, and Chinese manhua so new readers know what to expect from each tradition.",
      body: [
        "Although manga, manhwa, and manhua all translate broadly to comics in their respective languages, each medium reflects distinct regional publishing traditions and visual layouts.",
        "Japanese manga is traditionally published in black-and-white print pages read right-to-left, relying on screentones, expressive inkwork, and multi-panel page spreads. Korean manhwa—especially modern webtoons—is typically drawn in full color and designed for continuous vertical scrolling on smartphones, reading top-to-bottom.",
        "Chinese manhua spans both classic left-to-right print comics and full-color vertical-scroll digital serials, frequently drawing on martial arts, historical courts, and Daoist cultivation folklore.",
        "Knowing the origin of a series immediately clarifies how to read its panels, why pacing differs between page turns and vertical scrolls, and which storytelling tropes are most common."
      ],
      author: "ANINUEZ Guides Team",
      offsetHours: 38,
      tags: ["Manga", "Manhwa", "Manhua", "Format Explainer", "Comparison"],
      popularity: 785,
      status: "completed",
      gradient: "radial-gradient(circle at 30% 60%, rgba(59,130,246,0.45), transparent 55%), linear-gradient(135deg, #0F1F3A 0%, #14141C 100%)",
      visualLabel: "FORMAT COMPARISON"
    },
    {
      id: "manhua-martial-peak-overview",
      image: "https://aninuez.vercel.app/images/manhua-martial-peak-overview.jpg",
      title: "Martial Peak Guide: Understanding Long-Form Cultivation Progression",
      category: "manhua",
      excerpt:
        "What draws readers to Yang Kai's journey across expanding martial realms, and how long-form cultivation manhua structure their arcs.",
      body: [
        "Martial Peak begins with Yang Kai, a low-ranking trial disciple in the High Heaven Pavilion whose modest talent changes after he obtains a mysterious Black Book. From humble sect rivalries, his journey expands across continents, star fields, and grand cosmic realms.",
        "Like many classic cultivation manhua adapted from Chinese webnovels, Martial Peak uses a tiered realm structure: whenever a protagonist reaches the pinnacle of one region, a broader world with higher energy density and stronger adversaries opens up.",
        "For newcomers, the appeal lies in steady progression, alchemy and artifact crafting, sect alliances, and clear milestone breakthroughs rather than a single short-term conflict.",
        "Because long-form cultivation stories unfold over huge world maps, reading arc-by-arc—starting with the High Heaven Pavilion and Central Capital arcs—helps keep the cast and realm hierarchy manageable."
      ],
      author: "ANINUEZ Manhua Desk",
      offsetHours: 5,
      tags: ["Martial Peak", "Manhua", "Cultivation", "Progression Fantasy", "Guide"],
      popularity: 855,
      status: "ongoing",
      gradient: "radial-gradient(circle at 75% 20%, rgba(16,185,129,0.6), transparent 55%), linear-gradient(135deg, #07261C 0%, #14141C 100%)",
      visualLabel: "PROGRESSION GUIDE"
    },
    {
      id: "manhua-tales-of-demons-and-gods-guide",
      image: "https://aninuez.vercel.app/images/manhua-tales-of-demons-and-gods-guide.jpg",
      title: "Tales of Demons and Gods Primer: Reincarnation, Demon Spirits, and Glory City",
      category: "manhua",
      excerpt:
        "An introduction to Nie Li's second chance at defending Glory City, the Demon Spiritualist system, and how the manhua and donghua relate.",
      body: [
        "Tales of Demons and Gods opens with Nie Li, a powerful Demon Spiritualist who perishes during a catastrophic beast siege on Glory City—only to awaken back in his thirteen-year-old body inside his old academy classroom.",
        "Retaining centuries of cultivation knowledge, alchemy formulas, and hidden ruins from his previous life, Nie Li works to strengthen his classmates, protect his hometown, and uncover the true forces threatening humanity.",
        "The world's power system revolves around Soul Force and Demon Spirits: fighters bond with captured spirit beasts to gain elemental transformations and specialized combat techniques.",
        "Newcomers can explore the story through its colorful, accessible manhua or its animated 3D donghua adaptation, both of which share the same foundational Glory City arc."
      ],
      author: "ANINUEZ Manhua Desk",
      offsetHours: 14,
      tags: ["Tales of Demons and Gods", "Manhua", "Cultivation", "Reincarnation", "Guide"],
      popularity: 815,
      status: "ongoing",
      gradient: "radial-gradient(circle at 25% 75%, rgba(5,150,105,0.5), transparent 55%), linear-gradient(135deg, #062118 0%, #14141C 100%)",
      visualLabel: "SERIES PRIMER"
    },
    {
      id: "manhua-wuxia-xianxia-xuanhuan-explainer",
      image: "https://aninuez.vercel.app/images/manhua-wuxia-xianxia-xuanhuan-explainer.jpg",
      title: "Wuxia, Xianxia, and Xuanhuan Explained: A Reader's Guide to Chinese Fantasy Genres",
      category: "manhua",
      excerpt:
        "Learn the practical differences between grounded martial chivalry, Daoist immortality tales, and high-fantasy cultivation hybrids.",
      body: [
        "Readers exploring manhua, donghua, and Chinese webnovels quickly encounter three genre terms—wuxia, xianxia, and xuanhuan—that can seem interchangeable at first glance.",
        "Wuxia literally translates to 'martial heroes' and focuses on human martial artists in historical or semi-historical Jianghu settings, emphasizing swordplay, inner qi, honor codes, and sect feuds without gods or cosmic realms.",
        "Xianxia ('immortal heroes') draws directly on Daoist philosophy, alchemy, spiritual roots, and tribulations as cultivators seek longevity, flight, and ascension beyond mortal limits.",
        "Xuanhuan ('mysterious fantasy') is the broadest category, blending Eastern cultivation ideas with Western-style magic, demon beasts, or alternate worlds—covering hits like Soul Land and Battle Through the Heavens."
      ],
      author: "ANINUEZ Guides Team",
      offsetHours: 42,
      tags: ["Wuxia", "Xianxia", "Xuanhuan", "Manhua", "Genre Explainer"],
      popularity: 760,
      status: "completed",
      gradient: "radial-gradient(circle at 70% 60%, rgba(16,185,129,0.45), transparent 55%), linear-gradient(135deg, #0A251D 0%, #14141C 100%)",
      visualLabel: "GENRE EXPLAINER"
    },
    {
      id: "manhua-soul-land-franchise-guide",
      image: "https://aninuez.vercel.app/images/manhua-soul-land-franchise-guide.jpg",
      title: "Soul Land (Douluo Dalu) Beginner's Guide: Martial Souls and Spirit Rings Explained",
      category: "manhua",
      excerpt:
        "How Tang San applies hidden-weapon techniques from a martial sect in a world governed by awakened Martial Souls and beast-spirit rings.",
      body: [
        "Soul Land—known in Chinese as Douluo Dalu—follows Tang San, a master of hidden weapons from a secretive martial sect who is reincarnated into the Douluo Continent with his past-life memories intact.",
        "In this world, every person awakens an innate Martial Soul at age six, ranging from tools and plants to fierce beasts. Those born with innate Spirit Power can train as Spirit Masters, absorbing Spirit Rings from defeated soul beasts to unlock new abilities every ten ranks.",
        "Joining Shrek Academy alongside six distinct teammates—together known as the Shrek Seven Devils—Tang San combines clever tactical thinking with dual Martial Souls to compete against rival academies and empires.",
        "Because Soul Land spans both a popular manhua and a flagship 3D donghua adaptation, newcomers have clear entry points in either comics or animation."
      ],
      author: "ANINUEZ Manhua Desk",
      offsetHours: 64,
      tags: ["Soul Land", "Douluo Dalu", "Manhua", "Xuanhuan", "Beginner Guide"],
      popularity: 730,
      status: "ongoing",
      gradient: "radial-gradient(circle at 30% 25%, rgba(52,211,153,0.45), transparent 50%), linear-gradient(135deg, #08231B 0%, #14141C 100%)",
      visualLabel: "WORLD & SYSTEM"
    },
    {
      id: "donghua-link-click-watch-guide",
      image: "https://aninuez.vercel.app/images/donghua-link-click-watch-guide.jpg",
      title: "Link Click (Shiguang Dailiren) Watch Guide: Time-Photo Mysteries and Where to Start",
      category: "donghua",
      excerpt:
        "Why this original 2D Chinese thriller about two friends entering photographs has become one of the most approachable gateways into donghua.",
      body: [
        "Link Click (Shiguang Dailiren) centers on Time Photo Studio, a quiet neighborhood shop run by Cheng Xiaoshi and Lu Guang. Using their combined supernatural abilities, the duo fulfills client requests by stepping into photographs at the exact moment they were taken.",
        "Cheng Xiaoshi dives directly into the photographer's body and experiences their sensory memories, while Lu Guang stays in the present to guide him through a strict twelve-hour window—operating under one ironclad rule: never alter the past.",
        "Early episodes play out like heartfelt, grounded mysteries focused on missing persons, family regrets, and everyday urban life before weaving together a tense overarching thriller.",
        "As an original 2D donghua with crisp animation, memorable music, and self-contained opening cases, Link Click is frequently recommended as a first donghua for viewers coming from Japanese anime."
      ],
      author: "ANINUEZ Donghua Desk",
      offsetHours: 6,
      tags: ["Link Click", "Donghua", "Mystery", "2D Animation", "Watch Guide"],
      popularity: 925,
      status: "ongoing",
      gradient: "radial-gradient(circle at 75% 25%, rgba(139,92,246,0.65), transparent 55%), linear-gradient(135deg, #1A0B33 0%, #14141C 100%)",
      visualLabel: "GATEWAY DONGHUA"
    },
    {
      id: "donghua-heaven-officials-blessing-guide",
      image: "https://aninuez.vercel.app/images/donghua-heaven-officials-blessing-guide.jpg",
      title: "Heaven Official's Blessing (Tian Guan Ci Fu) Guide: Realms and Adaptation Order",
      category: "donghua",
      excerpt:
        "An introduction to Xie Lian's third ascension, the Three Realms, and how the donghua, manhua, and completed webnovel compare.",
      body: [
        "Adapted from Mo Xiang Tong Xiu's acclaimed fantasy novel, Heaven Official's Blessing (Tian Guan Ci Fu) follows Xie Lian, a once-celebrated crown prince who ascends to the Heavenly Realm for the third time—now mocked by fellow gods and stripped of his followers.",
        "Tasked with descending to the mortal realm to investigate strange occurrences and earn merits, Xie Lian crosses paths with San Lang, a sharp-witted young traveler who harbors deep ties to the Ghost Realm and the feared Crimson Rain Sought Flower, Hua Cheng.",
        "The story alternates between atmospheric ghost-mystery investigations and sweeping historical flashbacks explaining how a benevolent prince fell from grace.",
        "Newcomers can start with the lushly animated 2D donghua to get a feel for the characters and visual atmosphere, then explore the completed novel or detailed manhua adaptation for the full narrative arc."
      ],
      author: "ANINUEZ Donghua Desk",
      offsetHours: 18,
      tags: ["Heaven Official's Blessing", "Donghua", "Fantasy", "Adaptation Guide"],
      popularity: 870,
      status: "ongoing",
      gradient: "radial-gradient(circle at 25% 75%, rgba(124,58,237,0.55), transparent 55%), linear-gradient(135deg, #160A2B 0%, #14141C 100%)",
      visualLabel: "ADAPTATION GUIDE"
    },
    {
      id: "donghua-modaozushi-adaptation-guide",
      image: "https://aninuez.vercel.app/images/donghua-modaozushi-adaptation-guide.jpg",
      title: "Grandmaster of Demonic Cultivation (Mo Dao Zu Shi): Donghua, Manhua, and Novel Guide",
      category: "donghua",
      excerpt:
        "Navigating the different versions of Wei Wuxian and Lan Wangji's story across completed animation, comics, and prose.",
      body: [
        "Grandmaster of Demonic Cultivation (Mo Dao Zu Shi) tells the story of Wei Wuxian, a brilliant but unconventional cultivator whose mastery of demonic paths once turned the major sects against him. Years after his death, he is summoned back in another man's body.",
        "Reunited with righteous cultivator Lan Wangji, Wei Wuxian investigates a series of cursed relics and buried clan conspiracies that gradually reveal the truth behind his tragic past.",
        "One reason the franchise remains popular is its multi-format library: a completed 2D donghua featuring striking ink-inspired action, a completed manhua, a live-action drama adaptation (The Untamed), and the original completed novel.",
        "For viewers who prefer chronological clarity, the donghua reorganizes early flashbacks cleanly while preserving the mystery structure that anchors the series."
      ],
      author: "ANINUEZ Donghua Desk",
      offsetHours: 34,
      tags: ["Mo Dao Zu Shi", "Donghua", "Xianxia", "Completed", "Guide"],
      popularity: 805,
      status: "completed",
      gradient: "radial-gradient(circle at 80% 35%, rgba(167,139,250,0.5), transparent 55%), linear-gradient(135deg, #1E1038 0%, #14141C 100%)",
      visualLabel: "CROSS-MEDIA GUIDE"
    },
    {
      id: "donghua-2d-vs-3d-animation-guide",
      image: "https://aninuez.vercel.app/images/donghua-2d-vs-3d-animation-guide.jpg",
      title: "Introduction to Donghua: Exploring 2D and 3D Chinese Animation Styles",
      category: "donghua",
      excerpt:
        "Why modern Chinese animation divides cleanly into expressive 2D storytelling and large-scale 3D CGI fantasy—and where to start with each.",
      body: [
        "The term donghua simply refers to animation produced in China, encompassing everything from classic ink-wash short films to modern streaming series. For international viewers, understanding the split between 2D and 3D production helps set expectations.",
        "2D donghua—including titles like Link Click, Heaven Official's Blessing, and Fog Hill of Five Elements—feels immediately familiar to anime fans, blending fluid hand-drawn choreography with distinct Chinese architecture, fashion, and folklore.",
        "3D CGI donghua—such as Soul Land and Battle Through the Heavens—dominates long-running cultivation adaptations, using real-time rendering pipelines to depict sprawling sects, flying swords, and large-scale martial duels.",
        "Sampling one acclaimed 2D series alongside a major 3D fantasy title is the quickest way to discover which side of the medium fits your taste."
      ],
      author: "ANINUEZ Guides Team",
      offsetHours: 72,
      tags: ["Donghua", "2D Animation", "3D CGI", "Beginner Guide", "Explainer"],
      popularity: 725,
      status: "completed",
      gradient: "radial-gradient(circle at 30% 30%, rgba(139,92,246,0.45), transparent 50%), linear-gradient(135deg, #170C2E 0%, #14141C 100%)",
      visualLabel: "MEDIUM EXPLAINER"
    },
    {
      id: "webnovel-lord-of-the-mysteries-guide",
      image: "https://aninuez.vercel.app/images/webnovel-lord-of-the-mysteries-guide.jpg",
      title: "Lord of the Mysteries Beginner's Guide: Victorian Occultism and Sequence Pathways",
      category: "webnovel",
      excerpt:
        "An orientation to Klein Moretti's gaslamp-fantasy world, the Tarot Club, and the 22 Beyonder potion pathways—without major spoilers.",
      body: [
        "Written by Cuttlefish That Loves Diving, Lord of the Mysteries opens when Zhou Mingrui awakens in a Victorian-inspired steam-and-gaslight world inside the body of Klein Moretti, a young history graduate who just suffered a mysterious tragedy.",
        "Searching for a way home while unraveling secrets left behind by Klein's original notebook, he accidentally ascends to a misty space above the gray fog—eventually adopting the persona of 'The Fool' and convening a secret gathering of strangers known as the Tarot Club.",
        "Instead of freeform magic, power in this world follows 22 strict Beyonder Pathways divided into numbered Sequences from 9 down to 0. Advancing requires brewing potions and adhering to the 'acting method,' turning every power-up into a psychological riddle.",
        "While Volume 1 takes time to establish world politics, currency, and daily life in Tingen City, readers who enjoy slow-burn mystery and intricate lore find Book 1 to be a complete, deeply rewarding fantasy epic."
      ],
      author: "ANINUEZ Webnovel Desk",
      offsetHours: 8,
      tags: ["Lord of the Mysteries", "Webnovel", "Mystery", "Completed", "Beginner Guide"],
      popularity: 935,
      status: "completed",
      gradient: "radial-gradient(circle at 75% 25%, rgba(236,72,153,0.6), transparent 55%), linear-gradient(135deg, #2B0A1F 0%, #14141C 100%)",
      visualLabel: "WORLD & PATHWAYS"
    },
    {
      id: "webnovel-beginning-after-the-end-guide",
      image: "https://aninuez.vercel.app/images/webnovel-beginning-after-the-end-guide.jpg",
      title: "The Beginning After The End Guide: Novel Origins, Webcomic, and Starting Tips",
      category: "webnovel",
      excerpt:
        "How Arthur Leywin's reincarnation story bridges Western progression fantasy and manhwa-style webcomics, and how the two formats compare.",
      body: [
        "Created by TurtleMe, The Beginning After The End begins with King Grey—a formidable ruler from a futuristic martial society—reborn as Arthur Leywin in Dicathen, a continent filled with elemental mages, elves, dwarves, and ancient beasts.",
        "Keeping the memories and combat discipline of his past life, Arthur grows up determined to protect his new family rather than repeat the isolation of his previous reign. Early arcs move from childhood magic training and elven forests into academy life and continental war.",
        "Newcomers often discover the story through its full-color Tapas webcomic before transitioning into the serialized novel. The webcomic offers brisk visual pacing and expressive character designs, while the novel provides deeper political nuance and internal reflection.",
        "Readers starting with the webcomic can seamlessly continue into the novel whenever they want to explore later arcs in greater detail."
      ],
      author: "ANINUEZ Webnovel Desk",
      offsetHours: 19,
      tags: ["The Beginning After The End", "Webnovel", "Webcomic", "Fantasy", "Guide"],
      popularity: 860,
      status: "ongoing",
      gradient: "radial-gradient(circle at 25% 75%, rgba(219,39,119,0.5), transparent 55%), linear-gradient(135deg, #26081B 0%, #14141C 100%)",
      visualLabel: "NOVEL & WEBCOMIC"
    },
    {
      id: "webnovel-omniscient-reader-novel-vs-webtoon",
      image: "https://aninuez.vercel.app/images/webnovel-omniscient-reader-novel-vs-webtoon.jpg",
      title: "Reading Omniscient Reader: Completed Webnovel vs. Ongoing Webtoon Adaptation",
      category: "webnovel",
      excerpt:
        "Should you read Sing Shong's completed original webnovel or follow the illustrated webtoon? Here is how the two reading experiences differ.",
      body: [
        "Omniscient Reader's Viewpoint began as a Korean webnovel by writing duo Sing Shong before its hit webtoon adaptation brought Kim Dokja's survival story to an even wider audience.",
        "The webtoon shines in visual spectacle: monster designs, Constellation messages, and dynamic battle choreography are rendered in vivid full color, making the opening subway and station scenarios immediately gripping.",
        "The completed original webnovel, meanwhile, lets readers experience the entire story from start to finish without waiting for weekly comic installments, while preserving subtle prose wordplay and Dokja's unreliable narration.",
        "Many fans start with the webtoon's early arcs to visualize the characters and world, then switch to the novel if they want to read the full epic without interruption."
      ],
      author: "ANINUEZ Webnovel Desk",
      offsetHours: 45,
      tags: ["Omniscient Reader", "Webnovel", "Webtoon", "Completed", "Comparison"],
      popularity: 790,
      status: "completed",
      gradient: "radial-gradient(circle at 75% 65%, rgba(244,114,182,0.45), transparent 55%), linear-gradient(135deg, #2D0B20 0%, #14141C 100%)",
      visualLabel: "FORMAT COMPARISON"
    },
    {
      id: "webnovel-from-web-serial-to-anime",
      image: "https://aninuez.vercel.app/images/webnovel-from-web-serial-to-anime.jpg",
      title: "From Web Serial to Light Novel and Anime: How the Webnovel Pipeline Works",
      category: "webnovel",
      excerpt:
        "Understanding the journey from independent online platforms like Syosetsu, Munpia, and Qidian to edited print books, comics, and animation.",
      body: [
        "Many of today's most recognizable anime, manhwa, and donghua franchises did not start in animation studios or print magazines—they began as free or serialized webnovels posted chapter by chapter online.",
        "In Japan, user-generated fiction sites like Shosetsuka ni Naro (Syosetsu) allow authors to test premises directly with readers before publishers acquire standout titles, hire illustrators, and release revised light novel volumes.",
        "A similar ecosystem drives Korea's Munpia and KakaoPage as well as China's Qidian, where popular web fiction frequently expands into webtoons, manhua, audio dramas, and animated series.",
        "Recognizing these roots helps readers understand why adaptation pacing varies across mediums—and why checking the original webnovel or light novel often reveals extra lore and character thoughts."
      ],
      author: "ANINUEZ Guides Team",
      offsetHours: 78,
      tags: ["Webnovel", "Light Novel", "Syosetsu", "Munpia", "Explainer"],
      popularity: 705,
      status: "completed",
      gradient: "radial-gradient(circle at 35% 25%, rgba(236,72,153,0.45), transparent 50%), linear-gradient(135deg, #24081A 0%, #14141C 100%)",
      visualLabel: "INDUSTRY EXPLAINER"
    },
    {
      id: "anime-fullmetal-alchemist-brotherhood-guide",
      image: "https://aninuez.vercel.app/images/anime-fullmetal-alchemist-brotherhood-guide.jpg",
      title: "Fullmetal Alchemist: Brotherhood — Why It Remains a Top Starter Anime",
      category: "anime",
      excerpt:
        "A spoiler-free guide to the Elric brothers' quest, the rule of Equivalent Exchange, and how Brotherhood compares to the 2003 anime.",
      body: [
        "Hiromu Arakawa's Fullmetal Alchemist tells the story of brothers Edward and Alphonse Elric, who attempt forbidden human transmutation to bring back their mother—leaving Edward missing limbs and Alphonse's soul bound to a hollow suit of armor.",
        "Setting out to find the legendary Philosopher's Stone, the brothers navigate military conspiracies, state alchemy politics, and deeply human conflicts across the nation of Amestris, all anchored by the scientific-magical principle of Equivalent Exchange.",
        "Newcomers occasionally wonder about the difference between the 2003 Fullmetal Alchemist series and Fullmetal Alchemist: Brotherhood. While the 2003 anime branched into an original storyline mid-way, Brotherhood adapts Arakawa's complete manga from beginning to end.",
        "With balanced pacing, a memorable ensemble cast, and a cohesive conclusion, Brotherhood remains one of the easiest complete anime series to recommend to first-time viewers."
      ],
      author: "ANINUEZ Anime Desk",
      offsetHours: 92,
      tags: ["Fullmetal Alchemist", "Anime", "Beginner Guide", "Completed", "Fantasy"],
      popularity: 830,
      status: "completed",
      gradient: "radial-gradient(circle at 60% 30%, rgba(229,9,20,0.5), transparent 55%), linear-gradient(135deg, #1E0910 0%, #14141C 100%)",
      visualLabel: "STARTER CLASSIC"
    },
    {
      id: "manhwa-like-solo-leveling-to-read-next",
      image: "https://aninuez.vercel.app/images/manhwa-like-solo-leveling-to-read-next.jpg",
      title: "6 Manhwa Like Solo Leveling to Read Next",
      category: "manhwa",
      excerpt:
        "Finished Sung Jinwoo's shadow-monarch climb? Six Korean webtoons that match Solo Leveling's progression systems, tactical dungeon stakes, and kinetic vertical-scroll art.",
      body: [
        "Selection Criteria: To build this list, the ANINUEZ Manhwa Desk selected six real, widely serialized Korean webtoons that share at least two of Solo Leveling's signature appeals: (1) visible progression or game-like system mechanics, (2) dungeon, gate, or tower survival stakes, (3) an underdog or lone-operator protagonist who wins through tactical preparation as much as raw power, and (4) dynamic full-color vertical-scroll action framing. No unverified ratings or speculative release timelines are used—each pick is chosen for narrative fit and accessibility.",
        "1. Omniscient Reader's Viewpoint — Illustrated by Sleepy-C (REDICE Studio) from Sing Shong's completed webnovel, this survival epic follows office worker Kim Dokja when the apocalyptic fantasy novel he spent ten years reading suddenly becomes reality. Like Solo Leveling, it features System-style scenario prompts, stat windows, and high-stakes boss encounters, while adding sharp strategy and ensemble dynamics.",
        "2. Tomb Raider King — Also produced by REDICE Studio, Tomb Raider King centers on Seo Joo-Heon, an excavator betrayed by his employer who gets a second chance to claim ancient mythological relics before rival factions monopolize them. Readers who enjoyed Solo Leveling's fast pace, artifact upgrades, and decisive protagonist will feel right at home.",
        "3. SSS-Class Suicide Hunter — Behind its provocative title lies one of the sharpest tower-climbing manhwa available. Kim Gong-ja gains a skill that copies an opponent's ability upon death and rewinds time by 24 hours, forcing him to solve impossible floor scenarios through persistence, empathy, and clever tactical loops rather than brute force alone.",
        "4. The Beginning After The End — While set in a continent of mages and beasts rather than modern Seoul dungeons, Arthur Leywin's disciplined climb from a reincarnated former king to a protector of Dicathen captures the same steady sense of earned strength and decisive solo showdowns.",
        "5. Overgeared — Adapted from Park Saenal's long-running novel, Overgeared follows Shin Youngwoo, a struggling player in the virtual-reality game Satisfy who unlocks a legendary blacksmith class. It pairs raid-boss spectacle and gear crafting progression with genuine character growth as Youngwoo learns to lead a guild.",
        "6. Tower of God — SIU's long-running fantasy webtoon trades solo leveling for floor-by-floor trials inside a colossal Tower. If your favorite parts of Solo Leveling were the mystery behind the Gates, escalating Hunter ranks, and clash of towering factions, Tower of God delivers that scale across hundreds of chapters."
      ],
      author: "ANINUEZ Manhwa Desk",
      offsetHours: 0.5,
      tags: ["Solo Leveling", "Manhwa", "Ranked List", "Progression Fantasy", "Webtoon"],
      popularity: 920,
      status: "ongoing",
      gradient: "radial-gradient(circle at 25% 25%, rgba(59,130,246,0.65), transparent 55%), linear-gradient(135deg, #07142E 0%, #14141C 100%)",
      visualLabel: "RANKED GUIDE"
    },
    {
      id: "anime-weekend-binge-short-anime",
      image: "https://aninuez.vercel.app/images/anime-weekend-binge-short-anime.jpg",
      title: "Weekend Binge: 5 Short Anime You Can Finish in Two Days",
      category: "anime",
      excerpt:
        "Complete, self-contained anime series between 10 and 13 episodes that tell a full story in a single weekend—no multi-season homework required.",
      body: [
        "Selection Criteria: Every title on this weekend watchlist meets four strict editorial criteria set by the ANINUEZ Anime Desk: (1) a self-contained, complete story arc in 10 to 13 television episodes (roughly four to five hours of total watch time), (2) no mandatory sequel seasons or unfinished cliffhangers needed for payoff, (3) an immediately distinct hook in episode one, and (4) genre variety so viewers can choose between sci-fi, mystery, drama, or adventure.",
        "1. Cyberpunk: Edgerunners (10 Episodes, Studio Trigger) — Directed by Hiroyuki Imaishi, this standalone story set in the Night City universe follows street kid David Martinez after a personal tragedy pushes him toward illegal cybernetic implants and a crew of mercenaries. At just ten brisk episodes, it delivers explosive Trigger animation and a complete tragic arc.",
        "2. Odd Taxi (13 Episodes, OLM / P.I.C.S.) — Written by Kazuya Konomoto, Odd Taxi centers on Hiroshi Odokawa, an eccentric walrus taxi driver in Tokyo whose late-night passengers turn out to be connected to a missing-girl case. Tight dialogue, clever foreshadowing, and a tightly wound finale make it ideal for back-to-back viewing.",
        "3. ERASED / Boku dake ga Inai Machi (12 Episodes, A-1 Pictures) — Struggling manga artist Satoru Fujinuma experiences involuntary 'Revivals' that send him minutes back in time to prevent accidents—until a sudden tragedy sends him eighteen years back to his childhood in Hokkaido. Its suspenseful weekly cliffhangers flow seamlessly in a weekend binge.",
        "4. A Place Further Than the Universe (13 Episodes, Madhouse) — Four high school girls form an unlikely bond as they work to join a civilian expedition team bound for Antarctica. Directed by Atsuko Ishizuka, this original series balances comedy, practical determination, and cathartic emotional payoff in thirteen focused episodes.",
        "5. Vivy: Fluorite Eye's Song (13 Episodes, Wit Studio) — Spanning a century of future history, this original sci-fi series follows Diva, an autonomous songstress AI tasked by a time-traveling program with preventing a future war between humans and machines. Crisp action choreography and self-contained multi-episode missions make it fly by over two days."
      ],
      author: "ANINUEZ Anime Desk",
      offsetHours: 1.0,
      tags: ["Short Anime", "Weekend Binge", "Completed", "Ranked List", "Watch Guide"],
      popularity: 895,
      status: "completed",
      gradient: "radial-gradient(circle at 75% 25%, rgba(229,9,20,0.6), transparent 55%), linear-gradient(135deg, #210810 0%, #14141C 100%)",
      visualLabel: "WEEKEND WATCHLIST"
    },
    {
      id: "manga-if-you-liked-attack-on-titan",
      image: "https://aninuez.vercel.app/images/manga-if-you-liked-attack-on-titan.jpg",
      title: "If You Liked Attack on Titan, Read These Next",
      category: "manga",
      excerpt:
        "Five acclaimed manga—many with complete anime adaptations—that share Attack on Titan's existential stakes, mystery-box reveals, and morally complex conflicts.",
      body: [
        "Selection Criteria: Rather than recommending generic battle shonen, the ANINUEZ Manga Desk chose five real serialized manga that mirror what makes Attack on Titan memorable: (1) humanity or outcast survivors confronting an overwhelming, predatory threat, (2) mystery-driven worldbuilding where early assumptions about the setting are overturned, (3) morally gray factions where survival exacts a heavy human toll, and (4) strong narrative payoff across completed or landmark arcs.",
        "1. Claymore (Norihiro Yagi, Completed Manga) — Set in a medieval world terrorized by shape-shifting predators called Yoma, Claymore follows Clare, a half-human, half-Yoma warrior in an organization hiding dark truths about its own creations. Like Attack on Titan, it evolves from monster-of-the-week survival into a conspiracy about the island's true purpose.",
        "2. Parasyte / Kiseijuu (Hitoshi Iwaaki, Completed Manga & Anime) — When parasitic organisms descend on Earth and take over human hosts, high schooler Shinichi Izumi ends up sharing his right hand with a pragmatic parasite named Migi. Both the classic manga and Madhouse's faithful anime examine predation, empathy, and what separates humans from monsters.",
        "3. Vinland Saga (Makoto Yukimura, Manga & Anime) — While grounded in eleventh-century Viking history rather than giant monsters, Vinland Saga tackles the same core thematic engine as Attack on Titan's later arcs: cycles of vengeance, the futility of endless warfare, and whether a person raised in violence can break free of it.",
        "4. Fullmetal Alchemist (Hiromu Arakawa, Completed Manga & Brotherhood Anime) — Edward and Alphonse Elric's search for the Philosopher's Stone gradually uncovers a nationwide military conspiracy spanning decades of border wars. Readers who loved Commander Erwin's political gambits and tightly plotted revelations will appreciate Arakawa's disciplined storytelling.",
        "5. Tokyo Ghoul (Sui Ishida, Completed Manga) — After surviving an encounter that turns him into a half-ghoul, college student Ken Kaneki is forced to navigate both human society and the hidden ghoul underworld. Ishida's psychological focus and dual-perspective faction conflicts resonate strongly with fans of Attack on Titan's Marley-era moral ambiguity."
      ],
      author: "ANINUEZ Manga Desk",
      offsetHours: 2.0,
      tags: ["Attack on Titan", "Manga", "Anime", "Ranked List", "Dark Fantasy"],
      popularity: 940,
      status: "completed",
      gradient: "radial-gradient(circle at 20% 75%, rgba(249,115,22,0.58), transparent 55%), linear-gradient(135deg, #281006 0%, #14141C 100%)",
      visualLabel: "READ NEXT GUIDE"
    }
  ];

  const ARTICLES = RAW_ARTICLES.map(function (item) {
    return Object.assign({}, item, {
      publishedAt: hoursAgoISO(item.offsetHours)
    });
  });

  const SCHEDULE_DATA = [
    {
      day: "Monday",
      items: [
        { title: "Link Click", category: "donghua", episode: "Sample Watchlist • Mystery Arcs", time: "Sample • Mon Eve", status: "ongoing" },
        { title: "One Piece", category: "manga", episode: "Sample Reading • Grand Line Catch-Up", time: "Sample • Mon Night", status: "ongoing" },
        { title: "Lord of the Mysteries", category: "webnovel", episode: "Sample Reading • Volume 1 Intro", time: "Sample • Mon PM", status: "completed" }
      ]
    },
    {
      day: "Tuesday",
      items: [
        { title: "Jujutsu Kaisen", category: "anime", episode: "Sample Watchlist • Early Arcs", time: "Sample • Tue Eve", status: "ongoing" },
        { title: "Tower of God", category: "manhwa", episode: "Sample Reading • Floor Tests", time: "Sample • Tue Night", status: "ongoing" },
        { title: "Martial Peak", category: "manhua", episode: "Sample Reading • Sect Progression", time: "Sample • Tue PM", status: "ongoing" }
      ]
    },
    {
      day: "Wednesday",
      items: [
        { title: "Omniscient Reader", category: "manhwa", episode: "Sample Reading • Early Scenarios", time: "Sample • Wed Eve", status: "ongoing" },
        { title: "Heaven Official's Blessing", category: "donghua", episode: "Sample Watchlist • Ghost Groom Arc", time: "Sample • Wed Night", status: "ongoing" },
        { title: "The Beginning After The End", category: "webnovel", episode: "Sample Reading • Dicathen Intro", time: "Sample • Wed PM", status: "ongoing" }
      ]
    },
    {
      day: "Thursday",
      items: [
        { title: "Frieren: Beyond Journey's End", category: "anime", episode: "Sample Watchlist • Northern Journey", time: "Sample • Thu Eve", status: "ongoing" },
        { title: "Chainsaw Man", category: "manga", episode: "Sample Reading • Public Safety Arc", time: "Sample • Thu Night", status: "ongoing" },
        { title: "Tales of Demons and Gods", category: "manhua", episode: "Sample Reading • Glory City", time: "Sample • Thu PM", status: "ongoing" }
      ]
    },
    {
      day: "Friday",
      items: [
        { title: "Solo Leveling", category: "manhwa", episode: "Sample Reading • Gate & Rank Arcs", time: "Sample • Fri Eve", status: "completed" },
        { title: "Attack on Titan", category: "anime", episode: "Sample Watchlist • Season 1 Rewatch", time: "Sample • Fri Night", status: "completed" },
        { title: "Soul Land", category: "manhua", episode: "Sample Reading • Shrek Academy", time: "Sample • Fri PM", status: "ongoing" }
      ]
    },
    {
      day: "Saturday",
      items: [
        { title: "Berserk", category: "manga", episode: "Sample Reading • Golden Age Arc", time: "Sample • Sat PM", status: "ongoing" },
        { title: "Grandmaster of Demonic Cultivation", category: "donghua", episode: "Sample Watchlist • Cloud Recesses", time: "Sample • Sat Eve", status: "completed" },
        { title: "One Piece", category: "anime", episode: "Sample Watchlist • East Blue Saga", time: "Sample • Sat Night", status: "ongoing" }
      ]
    },
    {
      day: "Sunday",
      items: [
        { title: "Monster", category: "manga", episode: "Sample Reading • Thriller Marathon", time: "Sample • Sun PM", status: "completed" },
        { title: "Omniscient Reader", category: "webnovel", episode: "Sample Reading • Novel Deep Dive", time: "Sample • Sun Eve", status: "completed" },
        { title: "Shonen, Shojo, Seinen, and Josei", category: "anime", episode: "Sample Feature • Weekend Explainer", time: "Sample • Sun AM", status: "completed" }
      ]
    }
  ];

  const EDITOR_PICK_IDS = [
    "anime-frieren-guide-tone-themes",
    "manga-monster-naoki-urasawa-guide",
    "manhwa-omniscient-reader-guide",
    "donghua-link-click-watch-guide"
  ];

  global.ISSU_DATA = {
    SITE_URL: "https://aninuez.vercel.app/",
    CATEGORIES: CATEGORIES,
    CATEGORY_ORDER: ["anime", "manga", "manhwa", "manhua", "donghua", "webnovel"],
    BREAKING_ITEMS: BREAKING_ITEMS,
    EDITOR_PICK_IDS: EDITOR_PICK_IDS,
    ARTICLES: ARTICLES,
    SCHEDULE_DATA: SCHEDULE_DATA
  };
})(window);
