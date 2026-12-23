const TERMS = {
  v: 1,
  en: [
    ['The short version', 'ALTHIVO is a tool for learning about AI and working with it. **Do not use it for anything illegal, harmful or dishonest.** AI makes mistakes. You decide what to do with its answers, and you are responsible for what you do.'],
    ['1. Who can use ALTHIVO', 'You must be allowed to use software like this where you live. If you are under 18, use ALTHIVO only with the permission of a parent or guardian. Accounts and codes are for people aged 13 and older. You must give your real age group.'],
    ['2. Educational purpose', '**ALTHIVO is made for education, creative work and everyday help.** It is not made for emergencies, medical care, legal work, weapons, critical systems, or any decision where a mistake could hurt someone.'],
    ['3. What you must never do', '**You must never use ALTHIVO to:**\n- break any law, or help someone else break one;\n- make, sell or get weapons, explosives, poisons or illegal drugs;\n- create, ask for or share sexual content about anyone under 18;\n- break into accounts, devices or networks, or make malware;\n- scam, threaten, stalk, harass or pretend to be someone else;\n- create spam, fake reviews, false news or forged documents;\n- copy or share work that belongs to others without the right to do so;\n- hurt yourself or anyone else.'],
    ['4. No jailbreaking', '**You must not try to remove, trick or go around the safety rules**, the age rules, the access codes or the limits of ALTHIVO or of any AI model in it. The app blocks some requests by itself and may pause chatting after repeated ones.'],
    ['5. AI gets things wrong', 'Answers can be false, out of date, unfair or incomplete, even when they sound sure. **Check anything important with a reliable source or a qualified person** before you rely on it. ALTHIVO is not a doctor, a lawyer, an accountant or a financial adviser.'],
    ['6. Trading', '**Nothing in ALTHIVO is financial advice.** Charts, patterns, notes and predictions can be wrong or late. Automatic trading in ALTHIVO uses practice money only. If you trade with real money anywhere, you do it yourself and at your own risk, and **you can lose everything you put in**.'],
    ['7. Teammates that act for you', 'Teammates can open websites, work in a folder you choose and prepare documents. They ask before risky steps, but they can still misunderstand you. **Watch what they do, keep backups, and never let them handle passwords, payments or secrets.** What they do on your behalf counts as done by you.'],
    ['8. Models and your computer', 'AI models are large files that work your computer hard. It may become hot, slow or loud, use a lot of battery and memory, and close other apps. **ALTHIVO shows how well each model suits your computer. If you download one that is too heavy, you accept what comes with it.** Keep your computer cool, plugged in and backed up.'],
    ['9. API keys and other services', 'If you connect an account or an API key, your messages go to that company and its terms apply. **It may charge you money.** You are responsible for your keys, for what they cost and for following that company’s rules. Never use a key that is not yours.'],
    ['10. Models made by others', 'Many models in ALTHIVO are made by other people and have their own licenses, listed in Settings under Licenses. Some of them limit what you may do. You agree to follow them.'],
    ['11. Your information', 'Chats, projects, memories and files stay on your computer. If you make an account, ALTHIVO stores your email, first name, age group, app language and version, your access codes, your devices’ names, how much you use each model, and messages you send to support. **Your birthday and your chats are not sent.** Chats are only shared to improve ALTHIVO if you are 18 or older and switch that on yourself.'],
    ['12. Access codes', 'A code works for the time and on the number of devices it was made for. Do not sell it, publish it or try to use it on more devices. Codes can be cancelled if these terms are broken.'],
    ['13. Fair use of support', 'Support is for real questions about ALTHIVO. Scams, sexual messages, threats or attempts to steal accounts end the chat and block support for a time. The app always shows the reason.'],
    ['14. Copying ALTHIVO', 'You may use ALTHIVO for free on your own devices. You may not sell it, copy it into another product, remove its notices or pretend that you made it. The full license comes with the source code.'],
    ['15. No promises', '**ALTHIVO comes as it is, without any guarantee.** It can have faults, stop working, change or be switched off at any time. Nobody promises that it is right, safe or suitable for what you want to do.'],
    ['16. Responsibility', '**As far as the law allows, the maker of ALTHIVO is not responsible for any loss or damage** that comes from using it or from not being able to use it. That includes lost data, lost money, damage to a device, and anything an AI model says or does. If you use ALTHIVO in a way that breaks these terms and that causes a claim, you are responsible for it. Rights that the law gives you and that cannot be given up stay yours.'],
    ['17. Ending', 'You can stop at any time by deleting ALTHIVO and your account. Your access can be ended if you break these terms.'],
    ['18. Changes', 'If these terms change in an important way, ALTHIVO shows them again and asks you to agree before you go on.']
  ],
  ar: [
    ['باختصار', 'ALTHIVO أداة لتعلّم الذكاء الاصطناعي والعمل معه. **لا تستخدمه في أي شيء غير قانوني أو ضار أو مخادع.** الذكاء الاصطناعي يخطئ. أنت من يقرر ما يفعله بإجاباته، وأنت مسؤول عما تفعله.'],
    ['1. من يمكنه استخدام ALTHIVO', 'يجب أن يكون مسموحًا لك باستخدام برامج كهذه حيث تعيش. إن كان عمرك أقل من 18 عامًا فاستخدم ALTHIVO بإذن أحد والديك أو ولي أمرك فقط. الحسابات والرموز لمن بلغ 13 عامًا أو أكثر. يجب أن تذكر فئتك العمرية الحقيقية.'],
    ['2. غرض تعليمي', '**صُنع ALTHIVO للتعليم والعمل الإبداعي والمساعدة اليومية.** لم يُصنع للطوارئ أو الرعاية الطبية أو العمل القانوني أو الأسلحة أو الأنظمة الحساسة، ولا لأي قرار قد يؤذي الخطأ فيه أحدًا.'],
    ['3. ما يُمنع منعًا تامًا', '**يُمنع استخدام ALTHIVO من أجل:**\n- مخالفة أي قانون أو مساعدة غيرك على مخالفته؛\n- صنع الأسلحة أو المتفجرات أو السموم أو المخدرات أو بيعها أو الحصول عليها؛\n- إنشاء محتوى جنسي عن أي شخص دون 18 عامًا أو طلبه أو مشاركته؛\n- اختراق الحسابات أو الأجهزة أو الشبكات أو صنع برامج ضارة؛\n- الاحتيال أو التهديد أو الملاحقة أو المضايقة أو انتحال شخصية غيرك؛\n- إنشاء رسائل مزعجة أو تقييمات مزيفة أو أخبار كاذبة أو وثائق مزورة؛\n- نسخ أعمال الآخرين أو مشاركتها دون حق؛\n- إيذاء نفسك أو أي شخص آخر.'],
    ['4. ممنوع كسر الحماية', '**لا تحاول إزالة قواعد الأمان أو خداعها أو الالتفاف عليها**، ولا قواعد العمر أو رموز الدخول أو حدود ALTHIVO أو أي نموذج فيه. يحجب التطبيق بعض الطلبات تلقائيًا، وقد يوقف المحادثة مؤقتًا عند تكرارها.'],
    ['5. الذكاء الاصطناعي يخطئ', 'قد تكون الإجابات خاطئة أو قديمة أو غير منصفة أو ناقصة حتى لو بدت واثقة. **تحقق من كل أمر مهم من مصدر موثوق أو شخص مختص** قبل الاعتماد عليه. ALTHIVO ليس طبيبًا ولا محاميًا ولا محاسبًا ولا مستشارًا ماليًا.'],
    ['6. التداول', '**لا شيء في ALTHIVO يُعدّ نصيحة مالية.** قد تكون الرسوم والأنماط والملاحظات والتوقعات خاطئة أو متأخرة. التداول التلقائي في ALTHIVO بأموال تدريبية فقط. إن تداولت بأموال حقيقية في أي مكان فأنت تفعل ذلك بنفسك وعلى مسؤوليتك، **وقد تخسر كل ما وضعته**.'],
    ['7. الزملاء الذين يعملون نيابة عنك', 'يمكن للزملاء فتح المواقع والعمل في مجلد تختاره وإعداد المستندات. يستأذنون قبل الخطوات الحساسة، لكنهم قد يسيئون فهمك. **راقب ما يفعلونه، واحتفظ بنسخ احتياطية، ولا تدعهم يتعاملون مع كلمات المرور أو المدفوعات أو الأسرار.** ما يفعلونه نيابة عنك يُحسب عليك.'],
    ['8. النماذج وحاسوبك', 'نماذج الذكاء الاصطناعي ملفات كبيرة ترهق الحاسوب. قد يسخن أو يبطؤ أو يعلو صوته، ويستهلك كثيرًا من البطارية والذاكرة، ويغلق تطبيقات أخرى. **يعرض ALTHIVO مدى ملاءمة كل نموذج لحاسوبك. إن نزّلت نموذجًا أثقل من اللازم فأنت تقبل ما يترتب على ذلك.** أبقِ حاسوبك باردًا وموصولًا بالشاحن، واحتفظ بنسخة احتياطية.'],
    ['9. مفاتيح API والخدمات الأخرى', 'إن ربطت حسابًا أو مفتاح API فإن رسائلك تذهب إلى تلك الشركة وتنطبق شروطها. **وقد تفرض عليك رسومًا.** أنت مسؤول عن مفاتيحك وتكلفتها وعن اتباع قواعد تلك الشركة. لا تستخدم مفتاحًا ليس لك.'],
    ['10. نماذج صنعها آخرون', 'كثير من النماذج في ALTHIVO من صنع آخرين ولها تراخيصها، وهي مذكورة في الإعدادات تحت التراخيص. بعضها يحد مما يمكنك فعله، وأنت توافق على الالتزام بها.'],
    ['11. معلوماتك', 'تبقى المحادثات والمشاريع والذكريات والملفات على حاسوبك. إن أنشأت حسابًا فسيحفظ ALTHIVO بريدك واسمك الأول وفئتك العمرية ولغة التطبيق وإصداره ورموز دخولك وأسماء أجهزتك ومقدار استخدامك لكل نموذج والرسائل التي ترسلها إلى الدعم. **لا يُرسل تاريخ ميلادك ولا محادثاتك.** لا تُشارك المحادثات لتحسين ALTHIVO إلا إذا كان عمرك 18 عامًا أو أكثر وشغّلت ذلك بنفسك.'],
    ['12. رموز الدخول', 'يعمل الرمز للمدة وعدد الأجهزة المحددين له. لا تبعه ولا تنشره ولا تحاول استخدامه على أجهزة أكثر. يمكن إلغاء الرموز عند مخالفة هذه الشروط.'],
    ['13. الاستخدام العادل للدعم', 'الدعم للأسئلة الحقيقية عن ALTHIVO. الاحتيال أو الرسائل الجنسية أو التهديد أو محاولات سرقة الحسابات تنهي المحادثة وتوقف الدعم لفترة. ويعرض التطبيق السبب دائمًا.'],
    ['14. نسخ ALTHIVO', 'يمكنك استخدام ALTHIVO مجانًا على أجهزتك. لا يجوز لك بيعه أو نسخه إلى منتج آخر أو إزالة إشعاراته أو الادعاء بأنك صنعته. الترخيص الكامل مرفق بالشيفرة المصدرية.'],
    ['15. بلا ضمانات', '**يُقدَّم ALTHIVO كما هو دون أي ضمان.** قد تكون فيه أخطاء، وقد يتوقف أو يتغير أو يُغلق في أي وقت. لا يعد أحد بأنه صحيح أو آمن أو مناسب لما تريد.'],
    ['16. المسؤولية', '**في حدود ما يسمح به القانون، لا يتحمل صانع ALTHIVO مسؤولية أي خسارة أو ضرر** ناتج عن استخدامه أو عن تعذر استخدامه. يشمل ذلك فقدان البيانات أو المال أو تلف الجهاز وأي شيء يقوله نموذج أو يفعله. إن خالفت هذه الشروط وتسبب ذلك في مطالبة فأنت المسؤول عنها. وتبقى لك حقوقك التي يمنحها القانون ولا يمكن التنازل عنها.'],
    ['17. الإنهاء', 'يمكنك التوقف في أي وقت بحذف ALTHIVO وحسابك. ويمكن إنهاء دخولك إن خالفت هذه الشروط.'],
    ['18. التغييرات', 'إن تغيرت هذه الشروط تغييرًا مهمًا فسيعرضها ALTHIVO مرة أخرى ويطلب موافقتك قبل المتابعة.']
  ],
  trade: {title: 'Practice auto-trading agreement', en: [
    ['Read this before you start', '**This is practice money. No real order is ever sent.** ALTHIVO follows real prices and pretends to buy and sell, so you can see how an idea would have done.'],
    ['Not financial advice', '**Nothing here is financial, investment, tax or legal advice**, and nothing here is an offer to buy or sell. The teammate acts on its own predictions, and predictions are often wrong.'],
    ['Practice is easier than reality', 'Practice results leave out slow orders, missing buyers, taxes and most fees. **Good practice results do not mean that you would earn real money.** Most people who trade often lose money.'],
    ['Your own decisions', 'If you copy an idea with real money somewhere else, **that is your decision and your loss.** Never trade money you need, borrowed money, or money that belongs to someone else.'],
    ['It can stop', 'Watching prices needs ALTHIVO to stay open, the computer to stay awake and the internet to work. Rounds can be missed, and prices can be late or wrong.'],
    ['Age', 'You must be 18 or older.']
  ], ar: [
    ['اقرأ هذا قبل أن تبدأ', '**هذه أموال تدريبية. لا يُرسل أي أمر حقيقي أبدًا.** يتابع ALTHIVO الأسعار الحقيقية ويتظاهر بالشراء والبيع لترى كيف كانت الفكرة ستنجح.'],
    ['ليست نصيحة مالية', '**لا شيء هنا نصيحة مالية أو استثمارية أو ضريبية أو قانونية**، ولا عرض للشراء أو البيع. يعمل الزميل وفق توقعاته، وكثيرًا ما تكون التوقعات خاطئة.'],
    ['التدريب أسهل من الواقع', 'لا تشمل نتائج التدريب بطء الأوامر وغياب المشترين والضرائب ومعظم الرسوم. **النتائج الجيدة في التدريب لا تعني أنك ستربح مالًا حقيقيًا.** معظم من يتداولون كثيرًا يخسرون.'],
    ['قراراتك لك', 'إن نفذت فكرة بأموال حقيقية في مكان آخر **فهذا قرارك وخسارتك.** لا تتداول بمال تحتاجه أو اقترضته أو يخص غيرك.'],
    ['قد يتوقف', 'تحتاج متابعة الأسعار إلى بقاء ALTHIVO مفتوحًا والحاسوب مستيقظًا والإنترنت يعمل. قد تفوت بعض الجولات وقد تتأخر الأسعار أو تخطئ.'],
    ['العمر', 'يجب أن يكون عمرك 18 عامًا أو أكثر.']
  ]},
  auto: {title: 'Auto work agreement', en: [
    ['What you are switching on', 'The teammates you choose get their own browsers and pointers. They open websites, read them, press buttons and make documents and files for the goal you give them.'],
    ['Nothing illegal', '**You will not use auto work for anything illegal, for spam, for scams, for breaking into anything, or against the rules of the websites that it opens.**'],
    ['You stay in charge', 'Teammates ask before they buy, send, post, delete or sign up. **Read each question before you allow it.** What they do counts as done by you. Press Stop at any time.'],
    ['Keep secrets out', 'Teammates never type passwords, card numbers or codes. If a website needs them, type them yourself. **Do not give a teammate anything secret.**'],
    ['Websites can lie', 'A web page can contain text that tries to trick an AI. Teammates are told to ignore it, but no protection is perfect. Check the result before you use it.'],
    ['Files', 'Teammates only work inside the folder you choose. Deleted and replaced files go to the Trash. Keep a backup of anything important.']
  ], ar: [
    ['ما الذي تشغّله', 'يحصل الزملاء الذين تختارهم على متصفحات ومؤشرات خاصة بهم. يفتحون المواقع ويقرؤونها ويضغطون الأزرار ويعدّون المستندات والملفات للهدف الذي تحدده.'],
    ['لا شيء غير قانوني', '**لن تستخدم العمل التلقائي في أي شيء غير قانوني أو في الرسائل المزعجة أو الاحتيال أو الاختراق أو بما يخالف قواعد المواقع التي يفتحها.**'],
    ['أنت المسؤول', 'يستأذن الزملاء قبل الشراء أو الإرسال أو النشر أو الحذف أو التسجيل. **اقرأ كل سؤال قبل أن تسمح به.** ما يفعلونه يُحسب عليك. اضغط إيقاف في أي وقت.'],
    ['أبعد الأسرار', 'لا يكتب الزملاء كلمات المرور أو أرقام البطاقات أو الرموز. إن طلبها موقع فاكتبها بنفسك. **لا تعطِ زميلًا أي سر.**'],
    ['المواقع قد تخدع', 'قد تحتوي صفحة على نص يحاول خداع الذكاء الاصطناعي. يُطلب من الزملاء تجاهله، لكن لا حماية كاملة. تحقق من النتيجة قبل استخدامها.'],
    ['الملفات', 'يعمل الزملاء داخل المجلد الذي تختاره فقط. تذهب الملفات المحذوفة والمستبدلة إلى سلة المهملات. احتفظ بنسخة احتياطية من كل ما هو مهم.']
  ]},
  jarvis: {title: 'Before you start Jarvis', en: [
    ['Jarvis is a beta', 'It works, and it is still new. **It can misunderstand you, get facts wrong or stop in the middle of a job.** Check anything important.'],
    ['It listens', 'While the microphone is on, Jarvis turns what it hears into text on this computer. The sound is not saved and not sent. **Turn the microphone off when others are talking who have not agreed.**'],
    ['It works on several things', 'Jarvis opens web pages, reads them, makes documents and looks at the files you give it, several at once. It asks before it sends, buys, posts or deletes anything.'],
    ['Its crew keeps working', 'A crew of small helpers can research, count, draw charts and check itself, round after round. **It keeps going until you press Stop.** Checking makes mistakes rarer, not impossible, and figures marked as estimates were not looked up. Never rely on them alone for money, health or legal decisions.'],
    ['It works your computer hard', 'Voice, pictures and several jobs together use a lot of memory and battery. **Your computer can become hot and slow.** Plug it in, and close panels that you do not need.'],
    ['Do not use it for', '**Anything illegal, dangerous or urgent.** Jarvis is not for emergencies, driving, medical decisions or watching over anyone.']
  ], ar: [
    ['Jarvis نسخة تجريبية', 'يعمل، لكنه ما زال جديدًا. **قد يسيء فهمك أو يخطئ في المعلومات أو يتوقف في منتصف المهمة.** تحقق من كل أمر مهم.'],
    ['إنه يستمع', 'عندما يكون الميكروفون مشغّلًا يحوّل Jarvis ما يسمعه إلى نص على هذا الحاسوب. لا يُحفظ الصوت ولا يُرسل. **أوقف الميكروفون عندما يتحدث حولك من لم يوافق.**'],
    ['يعمل على عدة أشياء', 'يفتح Jarvis صفحات الويب ويقرؤها ويعد المستندات وينظر في الملفات التي تعطيها له، عدة أشياء معًا. ويستأذن قبل أن يرسل أو يشتري أو ينشر أو يحذف.'],
    ['فريقه يواصل العمل', 'يستطيع فريق من المساعدين الصغار البحث والعد ورسم المخططات ومراجعة عمله جولة بعد جولة. **ويستمر حتى تضغط إيقاف.** المراجعة تقلل الأخطاء ولا تمنعها، والأرقام المذكور أنها تقديرات لم يُبحث عنها. لا تعتمد عليها وحدها في قرارات المال أو الصحة أو القانون.'],
    ['يرهق حاسوبك', 'يستهلك الصوت والصور وعدة مهام معًا كثيرًا من الذاكرة والبطارية. **قد يسخن حاسوبك ويبطؤ.** صِله بالشاحن وأغلق اللوحات التي لا تحتاجها.'],
    ['لا تستخدمه في', '**أي شيء غير قانوني أو خطير أو عاجل.** Jarvis ليس للطوارئ أو القيادة أو القرارات الطبية أو مراقبة أحد.']
  ]}
};
const Terms = {
  body(list) { const b = el('div', {className: 'legal tx'}); b.innerHTML = list.map(([h, x]) => `<h3>${esc(h)}</h3>${md(x)}`).join(''); return b },
  need: () => S.terms !== TERMS.v,
  sign({title, list, checks, yes, no, big}) {
    return new Promise(ok => {
      const body = Terms.body(list), go = el('button', {type: 'button', className: 'solid', textContent: yes, disabled: true}), hint = el('p', {className: 'hint', textContent: t('Scroll to the end to agree.')}), scroll = el('div', {className: 'scroll', tabIndex: 0}, body), marks = checks.map(c => { const i = el('input', {type: 'checkbox', onchange: () => test()}); return [i, el('label', {className: 'agree'}, i, el('span', {textContent: c}))] });
      let end = false; const test = () => { end ||= scroll.scrollTop + scroll.clientHeight > scroll.scrollHeight - 24; hint.textContent = !end ? t('Scroll to the end to agree.') : marks.some(([i]) => !i.checked) ? t('Tick every box to go on.') : ''; go.disabled = !end || marks.some(([i]) => !i.checked) }; scroll.onscroll = test;
      const box = el('div', {className: 'signing' + (big ? ' big' : '')}, el('header', {}, big && logoMark(), el('h2', {textContent: title}), el('p', {textContent: t('Please read this carefully. It is an agreement between you and ALTHIVO.')})), scroll, el('footer', {}, marks.map(m => m[1]), hint, el('div', {className: 'do'}, go, btn(no, () => end1(false), 'quiet'))));
      const wrap = big ? el('div', {className: 'cover', id: 'terms', role: 'dialog', aria: {label: title}}, box) : modal('terms', box), end1 = v => { if (big) wrap.remove(); else { wrap.onclose = null; wrap.close() } ok(v) }; if (big) document.body.append(wrap); else wrap.onclose = () => ok(false); go.onclick = () => end1(true); setTimeout(test, 60); scroll.focus({preventScroll: true});
    });
  },
  async first() {
    while (Terms.need()) {
      const yes = await Terms.sign({big: true, title: t('Terms of use'), list: TERMS[S.lang] || TERMS.en, checks: [t('I will not use ALTHIVO for anything illegal or harmful.'), t('I understand that AI makes mistakes and that nothing here is professional advice.'), t(age() < 18 ? 'A parent or guardian allows me to use ALTHIVO, and we agree to these terms.' : 'I am 18 or older, or a parent or guardian agreed, and I accept these terms.')], yes: t('I agree'), no: t('I do not agree')});
      if (yes) { S.terms = TERMS.v; S.termsAt = Date.now(); save() } else await new Promise(ok => { const w = el('div', {className: 'cover', id: 'terms'}, el('div', {className: 'gatebox'}, logoMark(), el('h1', {textContent: t('ALTHIVO needs your agreement')}), el('p', {textContent: t('You can only use ALTHIVO after you accept the terms. You can also close the app now, and nothing is kept.')}), el('div', {className: 'do'}, btn(t('Read the terms again'), () => { w.remove(); ok() })))); document.body.append(w) });
    }
  },
  async extra(kind) {
    if (S.signed?.[kind] === TERMS.v) return true; if (kind === 'trade' && ageKey() !== 'a18') { toast(t('Practice auto-trading is for people who are 18 or older.')); return false }
    const T = TERMS[kind], yes = await Terms.sign({title: t(T.title), list: T[S.lang] || T.en, checks: [t('I read this, I understand the risks, and I take responsibility.')], yes: t('I agree'), no: t('Cancel')}); if (yes) { (S.signed ||= {})[kind] = TERMS.v; save() } return yes;
  }
};
const confirmBox = ({title, text, points = [], yes, no = t('Cancel'), check, tone = ''}) => new Promise(ok => {
  let v = false; const go = btn(yes, () => { v = true; d.close() }), tick1 = check && el('input', {type: 'checkbox', onchange() { go.disabled = !tick1.checked }}); if (check) go.disabled = true;
  const d = modal('confirm', el('div', {className: 'warn ' + tone}, el('h2', {textContent: title}), text && el('p', {textContent: text}), !!points.length && el('ul', {}, points.map(p => el('li', {textContent: p}))), check && el('label', {className: 'agree'}, tick1, el('span', {textContent: check})), el('div', {className: 'do'}, go, btn(no, () => d.close(), 'quiet')))); d.addEventListener('close', () => ok(v));
});
