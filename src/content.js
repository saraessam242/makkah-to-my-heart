// ─────────────────────────────────────────────────────────────
//  From Makkah to My Heart — all journal content, Arabic + English.
//  The printed journal and the digital journal are both built from
//  this single file, so a change here appears in both.
//
//  {name}     → the student's name (from Personalization)
//  {teacher}  → the teacher's name
//  {academy}  → the academy name
//
//  Religious texts (Quran / Hadith) are kept in their original Arabic
//  wording; the English is a translation with its reference.
// ─────────────────────────────────────────────────────────────

export const TITLE = {
  ar: 'من مكة إلى قلبي',
  en: 'From Makkah to My Heart',
  journal: { ar: 'My Umrah Journal', en: 'My Umrah Journal' },
  sub: { ar: 'رحلتي الإيمانية في شهر رجب', en: 'My journey of faith in the month of Rajab' },
  dedication: { ar: 'إهداء خاص إلى', en: 'A special gift for' },
  namePlaceholder: { ar: 'اسم الطالبة', en: 'Student name' },
};

// Stages of the emotional journey
export const STAGES = {
  before: { ar: 'قبل السفر', en: 'Before travelling' },
  during: { ar: 'في مكة', en: 'In Makkah' },
  after: { ar: 'بعد العودة', en: 'After returning' },
};

// Field sizes → number of writing lines in the printed journal.
// (Digital text areas grow automatically.)
const L = { s: 3, m: 5, l: 8, day: 9, d4: 4, xl: 12 };

const t = (ar, en) => ({ ar, en });

export const SECTIONS = [
  // ── B ──
  {
    id: 'dedication',
    stage: 'before',
    kind: 'letter',
    title: t('إهداء', 'A Dedication'),
    en: 'A Dedication',
    letter: {
      open: t('إلى {name}،', 'To {name},'),
      body: [
        t('أسأل الله أن يجعل رحلتك إلى بيته الحرام بداية لأيام أجمل، وقلب أقرب إليه، ودعوات لا تُرد.',
          'I ask Allah to make your journey to His Sacred House the beginning of more beautiful days, a heart closer to Him, and prayers that are never turned away.'),
        t('هذه هدية صغيرة مني لترافقك في رحلتك، وتذكرك بأن أجمل ما نحمله من مكة ليس الصور، بل أثر الإيمان في قلوبنا.',
          'This is a small gift from me to keep you company on your journey, and to remind you that the most beautiful thing we bring back from Makkah is not the photos, but the mark that faith leaves on our hearts.'),
        t('استمتعي بكل لحظة، وخذي من هذه الرحلة ما يعينك على أن تكوني أقرب إلى الله.',
          'Enjoy every moment, and take from this journey whatever helps you to be closer to Allah.'),
        t('ولا تنسيني من صالح دعائك.', 'And please do not forget me in your sincere duas.'),
      ],
    },
  },
  // ── a gentle "this journal is yours" page ──
  {
    id: 'yours',
    stage: 'before',
    kind: 'yours',
    title: t('هذا الدفتر لكِ', 'This Journal Is Yours'),
    en: 'This Journal Is Yours',
    intro: [
      t('هذا الدفتر رفيق لرحلتك، وليس واجبًا عليكِ. اكتبي حين تحبين، وبالترتيب الذي يناسبك، ولا بأس إن مرّت أيام دون كتابة.',
        'This journal is a companion for your journey, not a task. Write whenever you like, in whatever order suits you, and it is perfectly fine if some days pass without writing.'),
      t('ستجدين فيه صفحات لما قبل السفر، وأيامك الأربعة في مكة، وما بعد العودة.',
        'You will find pages for before you travel, for your four days in Makkah, and for after you return home.'),
    ],
    fields: [
      { id: 'yours.owner', label: t('هذا الدفتر لـ', 'This journal belongs to'), size: 'line', name: true },
      { id: 'yours.date', label: t('تاريخ الرحلة', 'Travel date'), size: 'line', travelDate: true },
      { id: 'yours.with', label: t('أسافر مع', 'I am travelling with'), size: 'line' },
    ],
  },
  // ── C ──
  {
    id: 'before',
    stage: 'before',
    title: t('قبل أن أبدأ...', 'Before I Begin...'),
    en: 'Before I Begin',
    intro: [
      t('قبل أن تبدأ رحلتك، خذي لحظة هادئة مع نفسك.\nهذه الصفحة لكِ وحدك. اكتبي ما في قلبك دون تفكير كثير، ودون أن تبحثي عن الكلمات المثالية.',
        'Before your journey begins, take a quiet moment with yourself.\nThis page is yours alone. Write what is in your heart without overthinking, and without searching for the perfect words.'),
    ],
    fields: [
      { id: 'before.why', label: t('لماذا أنا ذاهبة إلى بيت الله؟', 'Why am I going to the House of Allah?'), size: 'm' },
      { id: 'before.lookingForward', label: t('ما أكثر شيء أتطلع إليه في هذه الرحلة؟', 'What am I looking forward to most on this journey?'), size: 'm' },
      { id: 'before.change', label: t('ما الذي أتمنى أن يتغير في قلبي؟', 'What do I hope will change in my heart?'), size: 'm' },
      { id: 'before.three', label: t('ما ثلاثة أشياء أريد أن أتعلمها أو أبدأها؟', 'What are three things I want to learn or begin?'), size: 'list3' },
      { id: 'before.dua', label: t('ما الدعوة التي أحملها في قلبي؟', 'What is the dua I carry in my heart?'), size: 'm' },
    ],
  },
  // ── D ──
  {
    id: 'intention',
    stage: 'before',
    title: t('نيتي في هذه الرحلة', 'My Intention for This Journey'),
    en: 'My Intention',
    intro: [
      t('النية سرٌّ جميل بينكِ وبين الله. قبل أن تحزمي حقيبتك، جدّدي نيتك: أن تكون رحلتك لله وحده، طلبًا لرضاه والقرب منه، لا لكي يراكِ الناس أو يمدحوكِ.',
        'Your intention is a beautiful secret between you and Allah. Before you pack your bag, renew it: let your journey be for Allah alone, seeking His pleasure and nearness to Him, not so that people will see or praise you.'),
    ],
    hadith: {
      ar: '«إنما الأعمال بالنيات»',
      en: '“Actions are only by intentions.”',
      ref: t('صحيح البخاري (١)، صحيح مسلم (١٩٠٧)', 'Sahih al-Bukhari 1, Sahih Muslim 1907'),
    },
    fields: [
      { id: 'intention.sincere', label: t('أريد أن تكون عمرتي خالصة لله لأن...', 'I want my Umrah to be purely for Allah because...'), size: 'm' },
      { id: 'intention.provide', label: t('أتمنى أن يرزقني الله...', 'I hope Allah blesses me with...'), size: 'm' },
      { id: 'intention.remember', label: t('أريد أن أتذكر دائمًا أن...', 'I always want to remember that...'), size: 'm' },
    ],
  },
  // ── E ──
  {
    id: 'duas',
    stage: 'before',
    title: t('دعواتي إلى الله', 'My Duas to Allah'),
    en: 'My Duas',
    subtitle: t('هناك أشياء لا يعرفها أحد، لكن الله يعلمها كلها.', 'There are things no one else knows, but Allah knows them all.'),
    fields: [
      { id: 'duas.self', label: t('دعواتي لنفسي', 'My duas for myself'), size: 'l' },
      { id: 'duas.parents', label: t('دعواتي لوالديّ', 'My duas for my parents'), size: 'l' },
      { id: 'duas.family', label: t('دعواتي لأهلي', 'My duas for my family'), size: 'l' },
      { id: 'duas.friends', label: t('دعواتي لصديقاتي', 'My duas for my friends'), size: 'l' },
      { id: 'duas.wish', label: t('أمنية خاصة في قلبي', 'A special wish in my heart'), size: 'm' },
      { id: 'duas.repeat', label: t('دعوات أريد أن أكررها دائمًا', 'Duas I want to repeat always'), size: 'm' },
    ],
  },
  // ── F ──
  {
    id: 'rajab',
    stage: 'before',
    title: t('رحلتي في رجب', 'My Rajab Reflection'),
    en: 'My Rajab Reflection',
    intro: [
      t('رجب أحد الأشهر الحُرُم الأربعة التي ذكرها الله في كتابه، وقد بيّن النبي ﷺ أنها: ذو القعدة، وذو الحجة، والمحرم، ورجب.',
        'Rajab is one of the four sacred months that Allah mentions in His Book. The Prophet ﷺ explained that they are Dhul-Qa‘dah, Dhul-Hijjah, Muharram and Rajab.'),
    ],
    introRef: t('صحيح البخاري (٣١٩٧)، صحيح مسلم (١٦٧٩)', 'Sahih al-Bukhari 3197, Sahih Muslim 1679'),
    verse: {
      ar: '﴿فَلَا تَظْلِمُوا فِيهِنَّ أَنْفُسَكُمْ﴾',
      en: '“So do not wrong yourselves during them.”',
      ref: t('سورة التوبة، الآية ٣٦', 'Surah At-Tawbah, 9:36'),
      note: t('', 'Translation: Saheeh International'),
    },
    reflection: t('حرمة هذه الأشهر تذكير لطيف بأن نبتعد عن الذنوب ونقترب من الله. ويأتي بعد رجب شعبانُ ثم رمضان، فهذه أيام جميلة لتبدئي فيها توبة صادقة، وعملًا صالحًا صغيرًا تداومين عليه، وقلبًا يستعد لاستقبال رمضان.',
      'The sanctity of these months is a gentle reminder to stay away from sins and to come closer to Allah. After Rajab come Sha‘ban and then Ramadan, so these are beautiful days to begin a sincere repentance, a small good deed you keep doing, and a heart that is getting ready to welcome Ramadan.'),
    fields: [
      { id: 'rajab.leave', label: t('ما الشيء الذي أريد أن أتركه وأتوب إلى الله منه؟', 'What do I want to leave behind and repent to Allah from?'), size: 'm' },
      { id: 'rajab.keep', label: t('ما العبادة التي أريد أن أستمر عليها؟', 'Which act of worship do I want to keep doing?'), size: 'm' },
      { id: 'rajab.ramadan', label: t('كيف أريد أن أستقبل رمضان؟', 'How do I want to welcome Ramadan?'), size: 'm' },
      { id: 'rajab.step', label: t('ما الخطوة الصغيرة التي أستطيع أن أبدأ بها؟', 'What small step can I begin with?'), size: 'm' },
    ],
  },
  // ── G ──
  {
    id: 'kaaba',
    stage: 'during',
    kind: 'kaaba',
    title: t('لحظتي مع الكعبة', 'A Moment with the Kaaba'),
    en: 'A Moment with the Kaaba',
    intro: [
      t('قد تكون هناك لحظات لا نستطيع وصفها بالكلمات.\nعندما تقفين أمام بيت الله، خذي وقتك، واذكري الله، وادعيه بما في قلبك.\nليس عليكِ أن تكتبي شيئًا مثاليًا. اكتبي ما شعرتِ به حقًا.',
        'There may be moments we cannot put into words.\nWhen you stand before the House of Allah, take your time, remember Allah, and call upon Him with whatever is in your heart.\nYou do not have to write something perfect. Write what you truly felt.'),
    ],
    fields: [
      { id: 'kaaba.felt', label: t('ماذا شعرت عندما رأيت الكعبة؟', 'What did I feel when I saw the Kaaba?'), size: 'm' },
      { id: 'kaaba.first', label: t('ما أول شيء خطر في قلبي؟', 'What was the first thing that came to my heart?'), size: 'm' },
      { id: 'kaaba.dua', label: t('ما الدعوة التي أحب أن أتذكرها؟', 'Which dua would I love to remember?'), size: 'm' },
      { id: 'kaaba.meaning', label: t('ما المعنى الذي أريد أن أحمله معي من هذه اللحظة؟', 'What meaning do I want to carry with me from this moment?'), size: 'm' },
    ],
  },
  // ── H ──
  {
    id: 'noor',
    stage: 'during',
    title: t('نور من القرآن والسنة', 'Light from the Quran and Sunnah'),
    en: 'Light from the Quran and Sunnah',
    hadithMain: {
      ar: '«العمرة إلى العمرة كفارة لما بينهما»',
      en: '“One Umrah to the next is an expiation for what is between them.”',
      ref: t('رواه البخاري (١٧٧٣) ومسلم (١٣٤٩)', 'Narrated by al-Bukhari (1773) and Muslim (1349)'),
    },
    reflection: t('من فضل الله أن جعل العمرة سببًا للتكفير عن الذنوب بين العمرتين، وهذا من رحمته وفضله.',
      'Out of Allah’s generosity, He made Umrah a means of wiping away the sins between one Umrah and the next. This is from His mercy and His grace.'),
    fields: [
      { id: 'noor.touched', label: t('ما الذي لمس قلبي في هذا الحديث؟', 'What touched my heart in this hadith?'), size: 'm' },
      { id: 'noor.verse', label: t('آية أو حديث أحب أن أحفظه من هذه الرحلة', 'A verse or hadith I would love to memorise from this journey'), size: 'm' },
    ],
  },
  // ── I: four days ──
  ...[
    {
      n: 1,
      title: t('بداية الحكاية', 'Where the Story Begins'),
      message: t('وصلتِ إلى مكان طالما اشتاق إليه قلبك.\nلا تستعجلي اللحظات. عيشيها بقلب حاضر، واحمدي الله على أن بلغك هذه الزيارة.',
        'You have arrived at a place your heart has longed for.\nDo not rush the moments. Live them with a present heart, and thank Allah for bringing you to this visit.'),
      tip: t('خذي لحظة هادئة لتستشعري هذه النعمة، واتّبعي إرشادات مجموعة السفر.',
        'Take a quiet moment to appreciate this blessing, and follow your travel group’s instructions.'),
      question: t('ما أكثر لحظة شعرت فيها بالامتنان اليوم؟', 'Which moment today made me feel most grateful?'),
    },
    {
      n: 2,
      title: t('قلبي مع القرآن', 'My Heart with the Quran'),
      message: t('اجعلي للقرآن نصيبًا من يومك، ولو آيات قليلة تتدبرينها بقلب حاضر.\nليس المهم كثرة ما تقرئين فقط، بل أن تحاولي فهم ما تقرئين والعمل به.',
        'Give the Quran a share of your day, even a few verses you reflect on with a present heart.\nWhat matters is not only how much you read, but trying to understand what you read and to live by it.'),
      tip: t('اختاري مقطعًا قصيرًا تقرئينه وتتدبرين معانيه.', 'Choose a short passage to read and reflect on.'),
      question: t('ما الآية أو المعنى الذي بقي في قلبي اليوم؟', 'Which verse or meaning stayed in my heart today?'),
    },
    {
      n: 3,
      title: t('بداية جديدة', 'A New Beginning'),
      message: t('كل يوم فرصة جديدة للرجوع إلى الله.\nلا تيأسي من التقصير، ولا تؤجلي التوبة، واسألي الله دائمًا أن يعينك على الخير.',
        'Every day is a new chance to return to Allah.\nDo not despair over your shortcomings, do not delay repentance, and always ask Allah to help you do good.'),
      tip: t('خذي لحظة هادئة للتأمل والتوبة والدعاء بما في قلبك.', 'Take a quiet moment to reflect, repent, and make your own personal dua.'),
      question: t('ما الشيء الذي أتمنى أن أصلحه في نفسي؟', 'What do I hope to make better in myself?'),
    },
    {
      n: 4,
      title: t('سأعود بقلب مختلف', 'I Will Return with a Different Heart'),
      message: t('قد تنتهي أيام السفر، لكن الخير الذي تعلمتِه تستطيعين أن تحمليه معك إلى بيتك وحياتك.',
        'The days of travel may end, but the good you have learned is something you can carry with you, into your home and your life.'),
      tip: t('اختاري عادة صغيرة طيبة تستمرين عليها بعد العودة.', 'Choose one small good habit to continue after returning home.'),
      question: t('ما أجمل شيء أريد أن آخذه معي من هذه الرحلة؟', 'What is the most beautiful thing I want to take with me from this journey?'),
    },
  ].map((d) => ({
    id: `day${d.n}`,
    stage: 'during',
    kind: 'day',
    day: d.n,
    title: d.title,
    en: d.title.en,
    message: d.message,
    tip: d.tip,
    fields: [
      { id: `day${d.n}.question`, label: d.question, size: 'm' },
      { id: `day${d.n}.best`, label: t('أجمل ما عشته اليوم...', 'The most beautiful thing I lived today...'), size: 'day' },
      { id: `day${d.n}.dua`, label: t('دعوة أريد أن أتذكرها...', 'A dua I want to remember...'), size: 'd4' },
      { id: `day${d.n}.grateful`, label: t('الحمد لله على...', 'Alhamdulillah for...'), size: 'list3', small: true },
    ],
  })),
  // ── J ──
  {
    id: 'memories',
    stage: 'during',
    kind: 'memories',
    title: t('أجمل ذكرى من مكة', 'My Favourite Makkah Memory'),
    en: 'My Makkah Memories',
    appTitle: t('ذكرياتي من مكة', 'My Makkah Memories'),
    fields: [
      { id: 'memories.story', label: t('أجمل ذكرى من مكة', 'My favourite memory from Makkah'), size: 'l' },
      { id: 'memories.relive', label: t('لو استطعت أن أعيش لحظة واحدة من جديد، فستكون...', 'If I could live one moment again, it would be...'), size: 'm' },
      { id: 'memories.notForget', label: t('أريد ألا أنسى...', 'I never want to forget...'), size: 'm' },
    ],
  },
  // ── K ──
  {
    id: 'learned',
    stage: 'after',
    title: t('ما الذي تعلمته في هذه الرحلة؟', 'What Did I Learn on This Journey?'),
    en: 'What I Learned',
    fields: [
      { id: 'learned.allah', label: t('تعلمت عن الله...', 'I learned about Allah...'), size: 'm' },
      { id: 'learned.self', label: t('تعلمت عن نفسي...', 'I learned about myself...'), size: 'm' },
      { id: 'learned.touched', label: t('أكثر شيء أثر في قلبي...', 'What touched my heart the most...'), size: 'm' },
      { id: 'learned.differently', label: t('شيء كنت أراه بطريقة وأصبحت أفهمه بطريقة مختلفة...', 'Something I used to see one way, and now understand differently...'), size: 'm' },
      { id: 'learned.more', label: t('شيء أريد أن أتعلمه أكثر...', 'Something I want to learn more about...'), size: 'm' },
    ],
  },
  // ── L ──
  {
    id: 'promise',
    stage: 'after',
    title: t('عهدي بعد العمرة', 'My Promise After Umrah'),
    en: 'My Promise After Umrah',
    intro: [
      t('لا أريد أن تبقى هذه الرحلة ذكرى جميلة فقط، بل أريد أن تحمل معي شيئًا من نورها إلى أيامي القادمة.',
        'I do not want this journey to remain only a beautiful memory. I want it to carry some of its light with me into the days ahead.'),
    ],
    fields: [
      { id: 'promise.three', label: t('ثلاث عبادات سأحاول المحافظة عليها', 'Three acts of worship I will try to keep up'), size: 'list3' },
      { id: 'promise.leave', label: t('عادة أريد أن أتركها', 'A habit I want to leave'), size: 's' },
      { id: 'promise.start', label: t('عادة جميلة أريد أن أبدأها', 'A beautiful habit I want to begin'), size: 's' },
      { id: 'promise.quran', label: t('كيف سأحافظ على صلتي بالقرآن بعد العودة؟', 'How will I stay connected to the Quran after I return?'), size: 'm' },
      { id: 'promise.ramadan', label: t('كيف سأستعد لرمضان؟', 'How will I prepare for Ramadan?'), size: 'm' },
    ],
    reminder: t('لا تشترطي على نفسك أن تتغير حياتك كلها في يوم واحد. ابدئي بخطوة صغيرة، واطلبي من الله العون والثبات.',
      'Do not demand of yourself that your whole life changes in a single day. Begin with one small step, and ask Allah for help and steadfastness.'),
  },
  // ── M ──
  {
    id: 'future',
    stage: 'after',
    kind: 'future',
    title: t('رسالة مني لنفسي بعد العمرة', 'A Letter to My Future Self'),
    en: 'A Letter to My Future Self',
    subtitle: t('افتحي هذه الصفحة بعد عودتك إلى البيت.', 'Open this page after you return home.'),
    fields: [
      { id: 'future.changed', label: t('ماذا تغير في قلبي بعد هذه الرحلة؟', 'What changed in my heart after this journey?'), size: 'm' },
      { id: 'future.dua', label: t('ما الدعوة التي ما زلت أذكرها؟', 'Which dua do I still remember?'), size: 's' },
      { id: 'future.keep', label: t('ما الشيء الذي أريد أن أحافظ عليه؟', 'What do I want to hold on to?'), size: 's' },
      { id: 'future.say', label: t('ماذا أقول لنفسي عندما أقرأ هذه الرسالة بعد أشهر؟', 'What do I say to myself when I read this letter months from now?'), size: 'm' },
      { id: 'future.letter', label: t('رسالتي', 'My letter'), size: 'xl', open: true },
    ],
  },
  // ── N ──
  {
    id: 'closing',
    stage: 'after',
    kind: 'closing',
    title: t('رسالة أخيرة من معلمتك', 'A Final Message from Your Teacher'),
    en: 'A Final Message',
    letter: {
      open: t('يا {name}،', 'Dear {name},'),
      body: [
        t('انتهت رحلتك إلى مكة، لكن رحلتك مع الله مستمرة.', 'Your journey to Makkah has ended, but your journey with Allah continues.'),
        t('لا تجعلي أجمل ما في عمرتك أنك رأيتِ الكعبة فقط، بل اجعلي من أجمل آثارها أنك عدتِ بقلب يريد أن يرضي الله أكثر.',
          'Do not let the most beautiful part of your Umrah be only that you saw the Kaaba. Let one of its most beautiful marks be that you came back with a heart that wants to please Allah even more.'),
        t('قد تتغير الأيام، وقد تنشغلين بالحياة، لكن أتمنى أن تبقى في قلبك ذكرى هذه الرحلة، وأن تعينك على الخير كلما تذكرتِها.',
          'Days may change, and life may keep you busy, but I hope the memory of this journey stays in your heart and helps you towards good every time you remember it.'),
        t('أسأل الله أن يتقبل عمرتك، ويغفر ذنبك، ويصلح قلبك، ويرزقك العودة إلى بيته الحرام مرات عديدة.',
          'I ask Allah to accept your Umrah, forgive your sins, mend your heart, and bless you with returning to His Sacred House many times.'),
      ],
      end: [
        t('من مكة إلى قلبك... عودي بقلب أجمل.', 'From Makkah to your heart... come back with a more beautiful heart.'),
        t('عمرة مقبولة بإذن الله.', 'May your Umrah be accepted, in sha’ Allah.'),
      ],
    },
  },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));
export const ALL_FIELDS = SECTIONS.flatMap((s) => (s.fields || []).map((f) => ({ ...f, section: s.id })));
export const DAY_IDS = ['day1', 'day2', 'day3', 'day4'];
export const LINES = L;

// Letter inside the envelope (Section 5) — exact wording.
export const ENVELOPE = {
  title: t('رسالة تُفتح قبل السفر', 'A letter to open before travelling'),
  lines: [
    'لا تنسي أن تدعي لنفسك بكل خير، وأن تسألي الله قلبًا سليمًا وحياة يرضاها.',
    'وإن تذكرتِ معلمتك، فلا تنسينا من صالح دعائك.',
    'عمرة مقبولة بإذن الله.',
  ],
  opening: 'إلى ضيفة بيت الله',
  en: {
    opening: 'To the guest of Allah’s House',
    lines: [
      'Do not forget to pray for every good for yourself, and to ask Allah for a sound heart and a life that pleases Him.',
      'And if you remember your teacher, please do not forget us in your sincere duas.',
      'May your Umrah be accepted, in sha’ Allah.',
    ],
  },
};
