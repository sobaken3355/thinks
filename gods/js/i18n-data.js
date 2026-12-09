/* Полная i18n-начинка: RU база, EN, PL. Ключи плоские.
   Применяет статический HTML через data-i18n и селекторы,
   локализует заголовки/плейсхолдеры, запускает перерисовку. */
(function () {
  const RU = {
    "nav.home": "Главная", "nav.timeline": "Древо", "nav.tree": "Ветви", "nav.faiths": "Религии",
    "nav.sects": "Секты", "nav.lore": "Мифы", "nav.myths": "Боги", "nav.catalog": "Каталог",
    "nav.map": "Карта", "nav.holidays": "Праздники", "nav.glossary": "Глоссарий",
    "nav.stat": "Статистика", "nav.scale": "Масштаб", "nav.about": "О сайте",
    "nav.menu": "Открыть меню",
    "home.kicker": "сайт-атлас · 2026",
    "home.title": "Религии, толки<br><em>и мифологии</em>",
    "home.lede": "Не приложение и не таблица: страницы сверху. На компьютере — широкое древо и сравнение. На телефоне — то же меню, карточки в столбик, свайп по векам. Веры, секты и оккультные движения — на одном дереве, без любимчиков. Мифы — отдельной вкладкой: космогония, цикл, что стало с культом.",
    "home.cta1": "Хронодрево", "home.cta2": "Мифологии",
    "home.tile.timeline.t": "Древо", "home.tile.timeline.p": "Время слева направо до 2026. Нажмите карточку — описание, основатель, отличие от родителя.",
    "home.tile.tree.t": "Ветви", "home.tile.tree.p": "Католики и старообрядцы, сунна и салафиты, дигамбары, гелуг, викка, новые религии Азии — сучья с подписью «чем не то».",
    "home.tile.faiths.t": "Религии", "home.tile.faiths.p": "Стволы без мелких школ: христианство, ислам, буддизм, синто, телема — самостоятельные веры рядом, без акцента на одну.",
    "home.tile.sects.t": "Секты", "home.tile.sects.p": "Толки отдельно от вер: амиши, ЮСМАЛОС, Виссарион, салафиты, хабад, раэлиты — живые и исчезнувшие, «чем не сосед».",
    "home.tile.lore.t": "Мифы", "home.tile.lore.p": "Не карточки богов, а целые миры: как возник космос, главный цикл, смерть и что стало с культом.",
    "home.tile.myths.t": "Боги", "home.tile.myths.p": "Имена и сюжеты: Олимп, асы, Нил, славяне, ориша, ками, Веды. Сферы — один громовик в разных мифах.",
    "home.tile.scale.t": "Масштаб", "home.tile.scale.p": "Почему в интернете «4 000–10 000 религий» и «47 000 деноминаций», а на древе — сотни имен и полки «тысяч».",
    "home.tile.map.t": "Карта", "home.tile.map.p": "Ползунок по эпохам от 1000 г. до н. э. до 2026, линза «Религии / Ветви», фильтры и живое проигрывание.",
    "home.tile.holidays.t": "Праздники", "home.tile.holidays.p": "Календарь всех традиций по месяцам: Рамадан и Пасха, Дивали и Ханука, саббы и Обон. Лунные даты плавают — так и написано.",
    "home.tile.glossary.t": "Глоссарий", "home.tile.glossary.p": "Секта, полка, дхарма, каббала, НРД — что значит слово и куда по нему нажать на сайте.",
    "home.tile.stat.t": "Статистика", "home.tile.stat.p": "Весь атлас в цифрах: веры, боги, мифы, праздники, страны. Нажмите полосу — получите список.",
    "home.note.h": "Как смотреть с телефона и с компьютера",
    "home.note.p": "Сверху — обычное меню сайта (на телефоне кнопка «меню»). «Религии» и «Секты» — разные страницы. «Мифы» — космогонии; «Боги» — лица. На древе ось доходит до 2026. «Масштаб» — как энциклопедии считают тысячи. Фильтр «Стволы / Ветви / Толки» сужает густое дерево. Клик по имени — суть, отличие, происхождение, соседние расколы.",
    "home.stats.1": "христиане", "home.stats.2": "мусульмане", "home.stats.3": "вне религий",
    "home.stats.4": "индуисты", "home.stats.5": "религий в сводах", "home.stats.6": "христ. деноминаций",
    "map.title": "Карта мира", "map.kicker": "страница · география", "map.crumb": "Главная · Карта",
    "map.lede": "Цвет страны — состав эпохи. Отматывайте от 1000 г. до н. э. до 2026, включайте ветви (православие, суннизм, ибадизм…), фильтруйте регион, клик по стране — доли и заметка. Эпохи до 2026 — атласная оценка, не перепись.",
    "map.search": "Страна: Польша, Japan…", "map.reset": "Сброс", "map.reset.title": "Сбросить фильтры",
    "map.share": "Доля, %", "map.count": "Верующие, млн", "map.count.hint": "Миллионы верующих — только для 2026 г.",
    "map.lens.groups": "Религии (8)", "map.lens.branches": "Ветви",
    "map.region.all": "Все регионы", "map.lg.no": "меньше", "map.lg.yes": "больше", "map.top": "Топ стран",
    "map.era.hint": "ползунок времени",
    "hol.title": "Праздники", "hol.kicker": "страница · календарь", "hol.crumb": "Главная · Праздники",
    "hol.lede": "Веры, народы и язычество в одном календаре: по месяцам, с фильтром по традиции. Не «кто правильнее», а когда и что празднуют.",
    "hol.search": "Поиск: Пасха, Рамадан, Йоль…", "hol.empty": "Ничего не найдено. Попробуйте другое слово или снимите фильтр.",
    "hol.rel.all": "Все традиции",
    "hol.rel.christian": "Христианство", "hol.rel.islam": "Ислам", "hol.rel.judaism": "Иудаизм",
    "hol.rel.hindu": "Индуизм", "hol.rel.buddhism": "Буддизм", "hol.rel.sikh": "Сикхизм",
    "hol.rel.bahai": "Бахаи", "hol.rel.eastern": "Восточные", "hol.rel.pagan": "Язычество",
    "hol.rel.folk": "Народные", "hol.rel.other": "Прочие",
    "gloss.title": "Глоссарий", "gloss.kicker": "страница · слова", "gloss.crumb": "Главная · Глоссарий",
    "gloss.lede": "Слова сайта и богословия — коротко и без кавычек: что значит, чем не сосед и куда по нему нажать.",
    "gloss.search": "Найти слово: толк, карма, мазхаб…",
    "gloss.empty": "Ничего не найдено.",
    "stat.title": "Статистика", "stat.kicker": "страница · цифры", "stat.crumb": "Главная · Статистика",
    "stat.lede": "Весь свод в цифрах: религии, полосы, боги, мифологии, праздники, глоссарий и карта. Выберите разрез, нажмите полосу — под таблицей раскроется список.",
    "stat.detail": "Детализация", "stat.gods": "Боги по типам", "stat.faiths": "Религии по типу",
    "stat.myth": "Мифологии по эпохам и семьям", "stat.hol": "Праздники по религиям", "stat.map": "Крупнейшие страны на карте",
    "stat.note": "Свод считается по данным сайта, не по мировому учёту. «Боги» — записи каталога; «мифологии» — раскрытые традиции; чипы — статьи глоссария.",
    "stat.c.relig": "религий и толков", "stat.c.types": "полос ветвей", "stat.c.gods": "богов", "stat.c.pan": "пантеонов",
    "stat.c.myths": "мифологий", "stat.c.hol": "праздников", "stat.c.gloss": "терминов", "stat.c.map": "стран на карте",
    "stat.c.micro": "микрогосударств", "stat.c.year": "текущая эпоха", "stat.pc": "шт.", "stat.total": "Всего",
    "stat.byPeriod": "по эпохам", "stat.byFamily": "по семьям",
    "about.title": "Это сайт, не «все религии мира»", "about.kicker": "честность схемы",
    "scale.title": "Не 400 карточек и не 10 000 богов", "scale.kicker": "как считают тысячи",
    "months.0": "Январь", "months.1": "Февраль", "months.2": "Март", "months.3": "Апрель",
    "months.4": "Май", "months.5": "Июнь", "months.6": "Июль", "months.7": "Август",
    "months.8": "Сентябрь", "months.9": "Октябрь", "months.10": "Ноябрь", "months.11": "Декабрь",
    "mshort.0": "янв", "mshort.1": "фев", "mshort.2": "мар", "mshort.3": "апр", "mshort.4": "май", "mshort.5": "июн",
    "mshort.6": "июл", "mshort.7": "авг", "mshort.8": "сен", "mshort.9": "окт", "mshort.10": "ноя", "mshort.11": "дек",
    "foot.note": "Даты — вехи. «Все религии, которые были» буквально не помещаются: тысячи безымянных культов. Сикхизм не секта индуизма; ислам не дочь иудаизма.",
    "foot.about": "Сайт-атлас религий, толков, оккультных движений и мифологий. Открывается и на широком экране, и на телефоне.",
  };

  const EN = {
    "nav.home": "Home", "nav.timeline": "Tree", "nav.tree": "Branches", "nav.faiths": "Religions",
    "nav.sects": "Sects", "nav.lore": "Myths", "nav.myths": "Gods", "nav.catalog": "Catalog",
    "nav.map": "Map", "nav.holidays": "Holidays", "nav.glossary": "Glossary",
    "nav.stat": "Stats", "nav.scale": "Scale", "nav.about": "About",
    "nav.menu": "Open menu",
    "home.kicker": "atlas · 2026",
    "home.title": "Religions, sects<br><em>and mythologies</em>",
    "home.lede": "Not an app and not a table: pages at the top. Desktop — a wide tree and comparison. Phone — the same menu, stacked cards, swipe through centuries. Faiths, sects and occult movements on one tree, without favorites. Myths in a separate tab: cosmogony, cycle, what happened to the cult.",
    "home.cta1": "Chrono-tree", "home.cta2": "Mythologies",
    "home.tile.timeline.t": "Tree", "home.tile.timeline.p": "Time from left to right up to 2026. Tap a card for description, founder and difference from the parent.",
    "home.tile.tree.t": "Branches", "home.tile.tree.p": "Catholics and Old Believers, Sunni and Salafis, Digambaras, Gelug, Wicca, new Asian religions — branches with a note on how they differ.",
    "home.tile.faiths.t": "Religions", "home.tile.faiths.p": "Trunks without minor schools: Christianity, Islam, Buddhism, Shinto, Thelema — independent faiths side by side, without focusing on one.",
    "home.tile.sects.t": "Sects", "home.tile.sects.p": "Sects apart from faiths: Amish, Vissarion, Salafis, Chabad, Raelians — living and extinct, with a neighbor's note.",
    "home.tile.lore.t": "Myths", "home.tile.lore.p": "Not god cards but whole worlds: how the cosmos began, the main cycle, death and what became of the cult.",
    "home.tile.myths.t": "Gods", "home.tile.myths.p": "Names and stories: Olympus, Æsir, Nile, Slavs, orishas, kami, Vedas. Domains — one thunderer in different myths.",
    "home.tile.scale.t": "Scale", "home.tile.scale.p": "Why the internet says «4,000–10,000 religions» and «47,000 denominations», while the tree has hundreds of names and shelves of «thousands».",
    "home.tile.map.t": "Map", "home.tile.map.p": "Time slider from 1000 BCE to 2026, a «Religions / Branches» lens, filters and live playback.",
    "home.tile.holidays.t": "Holidays", "home.tile.holidays.p": "Calendar of all traditions by month: Ramadan and Easter, Diwali and Hanukkah, sabbats and Obon. Lunar dates float — we say so.",
    "home.tile.glossary.t": "Glossary", "home.tile.glossary.p": "Sect, shelf, dharma, Kabbalah, NRM — what the word means and where to tap it on the site.",
    "home.tile.stat.t": "Stats", "home.tile.stat.p": "The whole atlas in numbers: faiths, gods, myths, holidays, countries. Tap a bar to get the list.",
    "home.note.h": "How to browse on phone and desktop",
    "home.note.p": "The top menu is the site (a «menu» button on phone). «Religions» and «Sects» are different pages. «Myths» is cosmogony; «Gods» is faces. The tree axis reaches 2026. «Scale» explains how encyclopedias count thousands. The «Trunks / Branches / Sects» filter narrows the dense tree. Click a name for essence, difference, origin and neighboring splits.",
    "home.stats.1": "Christians", "home.stats.2": "Muslims", "home.stats.3": "unaffiliated",
    "home.stats.4": "Hindus", "home.stats.5": "religions in surveys", "home.stats.6": "Christian denominations",
    "map.title": "World map", "map.kicker": "page · geography", "map.crumb": "Home · Map",
    "map.lede": "Country color shows the composition of the era. Scrub from 1000 BCE to 2026, switch to branches (Orthodoxy, Sunni, Ibadi...), filter by region, click a country for shares and a note. Eras before 2026 are atlas estimates, not a census.",
    "map.search": "Country: Poland, Japan…", "map.reset": "Reset", "map.reset.title": "Reset filters",
    "map.share": "Share, %", "map.count": "Believers, mln", "map.count.hint": "Millions of believers — only for 2026.",
    "map.lens.groups": "Religions (8)", "map.lens.branches": "Branches",
    "map.region.all": "All regions", "map.lg.no": "less", "map.lg.yes": "more", "map.top": "Top countries",
    "map.era.hint": "time slider",
    "hol.title": "Holidays", "hol.kicker": "page · calendar", "hol.crumb": "Home · Holidays",
    "hol.lede": "Faiths, peoples and paganism in one calendar: by month, filtered by tradition. Not «who is right», but when and what is celebrated.",
    "hol.search": "Search: Easter, Ramadan, Yule…", "hol.empty": "Nothing found. Try another word or clear the filter.",
    "hol.rel.all": "All traditions",
    "hol.rel.christian": "Christianity", "hol.rel.islam": "Islam", "hol.rel.judaism": "Judaism",
    "hol.rel.hindu": "Hinduism", "hol.rel.buddhism": "Buddhism", "hol.rel.sikh": "Sikhism",
    "hol.rel.bahai": "Bahá'í", "hol.rel.eastern": "Eastern", "hol.rel.pagan": "Paganism",
    "hol.rel.folk": "Folk", "hol.rel.other": "Other",
    "gloss.title": "Glossary", "gloss.kicker": "page · words", "gloss.crumb": "Home · Glossary",
    "gloss.lede": "Site and theological words — short and without euphemisms: what it means, what it is not, and where to tap.",
    "gloss.search": "Find a word: sect, karma, madhhab…",
    "gloss.empty": "Nothing found.",
    "stat.title": "Stats", "stat.kicker": "page · numbers", "stat.crumb": "Home · Stats",
    "stat.lede": "The whole atlas in numbers: religions, lanes, gods, mythologies, holidays, glossary and map. Choose a view, tap a bar — the list opens below.",
    "stat.detail": "Drill-down", "stat.gods": "Gods by type", "stat.faiths": "Religions by kind",
    "stat.myth": "Mythologies by era and family", "stat.hol": "Holidays by religion", "stat.map": "Largest countries on the map",
    "stat.note": "Counts are computed from site data, not a world census. «Gods» are catalog entries; «mythologies» are full articles; chips are glossary terms.",
    "stat.c.relig": "religions and sects", "stat.c.types": "lanes", "stat.c.gods": "gods", "stat.c.pan": "pantheons",
    "stat.c.myths": "mythologies", "stat.c.hol": "holidays", "stat.c.gloss": "terms", "stat.c.map": "countries on map",
    "stat.c.micro": "microstates", "stat.c.year": "current era", "stat.pc": "pcs", "stat.total": "Total",
    "stat.byPeriod": "by era", "stat.byFamily": "by family",
    "about.title": "This is a site, not «all world religions»", "about.kicker": "honest schema",
    "scale.title": "Not 400 cards and not 10,000 gods", "scale.kicker": "how thousands are counted",
    "months.0": "January", "months.1": "February", "months.2": "March", "months.3": "April",
    "months.4": "May", "months.5": "June", "months.6": "July", "months.7": "August",
    "months.8": "September", "months.9": "October", "months.10": "November", "months.11": "December",
    "mshort.0": "Jan", "mshort.1": "Feb", "mshort.2": "Mar", "mshort.3": "Apr", "mshort.4": "May", "mshort.5": "Jun",
    "mshort.6": "Jul", "mshort.7": "Aug", "mshort.8": "Sep", "mshort.9": "Oct", "mshort.10": "Nov", "mshort.11": "Dec",
    "foot.note": "Dates are milestones. «All religions that ever existed» literally do not fit: thousands of nameless cults. Sikhism is not a Hindu sect; Islam is not a daughter of Judaism.",
    "foot.about": "An atlas of religions, sects, occult movements and mythologies. Works on wide screens and phones.",
  };

  const PL = {
    "nav.home": "Start", "nav.timeline": "Drzewo", "nav.tree": "Gałęzie", "nav.faiths": "Religie",
    "nav.sects": "Sekty", "nav.lore": "Mity", "nav.myths": "Bogowie", "nav.catalog": "Katalog",
    "nav.map": "Mapa", "nav.holidays": "Święta", "nav.glossary": "Glosariusz",
    "nav.stat": "Statystyka", "nav.scale": "Skala", "nav.about": "O stronie",
    "nav.menu": "Otwórz menu",
    "home.kicker": "atlas · 2026",
    "home.title": "Religie, odłamy<br><em>i mitologie</em>",
    "home.lede": "Nie aplikacja i nie tabela: strony u góry. Na komputerze — szerokie drzewo i porównanie. Na telefonie — to samo menu, karty w słupku, przewijanie wieków. Wiary, sekty i ruchy okultystyczne na jednym drzewie, bez faworytów. Mity — osobna karta: kosmogonia, cykl, co stało się z kultem.",
    "home.cta1": "Drzewo chronologiczne", "home.cta2": "Mitologie",
    "home.tile.timeline.t": "Drzewo", "home.tile.timeline.p": "Czas od lewej do prawej do 2026. Kliknij kartę — opis, założyciel, różnica od rodzica.",
    "home.tile.tree.t": "Gałęzie", "home.tile.tree.p": "Katolicy i starowiercy, sunnici i salafici, digambarowie, gelug, wicca, nowe religie Azji — gałęzie z podpisem «czym nie jest».",
    "home.tile.faiths.t": "Religie", "home.tile.faiths.p": "Pnie bez drobnych szkół: chrześcijaństwo, islam, buddyzm, shinto, thelema — samodzielne wiary obok siebie, bez faworyzowania jednej.",
    "home.tile.sects.t": "Sekty", "home.tile.sects.p": "Odłamy osobno od wiar: amisze, Vissarion, salafici, chabad, raelici — żywe i wymarłe, «czym nie jest sąsiad».",
    "home.tile.lore.t": "Mity", "home.tile.lore.p": "Nie karty bogów, lecz całe światy: jak powstał kosmos, główny cykl, śmierć i co stało się z kultem.",
    "home.tile.myths.t": "Bogowie", "home.tile.myths.p": "Imiona i opowieści: Olimp, Azowie, Nil, Słowianie, orisze, kami, Wedy. Sfery — jeden gromowładny w różnych mitach.",
    "home.tile.scale.t": "Skala", "home.tile.scale.p": "Dlaczego internet mówi o «4 000–10 000 religii» i «47 000 denominacji», a na drzewie są setki imion i półki «tysięcy».",
    "home.tile.map.t": "Mapa", "home.tile.map.p": "Suwak epok od 1000 p.n.e. do 2026, obiektyw «Religie / Gałęzie», filtry i odtwarzanie.",
    "home.tile.holidays.t": "Święta", "home.tile.holidays.p": "Kalendarz wszystkich tradycji według miesięcy: Ramadan i Wielkanoc, Diwali i Chanuka, sabaty i Obon. Daty księżycowe płyną — tak piszemy.",
    "home.tile.glossary.t": "Glosariusz", "home.tile.glossary.p": "Sekta, półka, dharma, kabała, NRR — co znaczy słowo i gdzie kliknąć.",
    "home.tile.stat.t": "Statystyka", "home.tile.stat.p": "Cały atlas w liczbach: wiary, bogowie, mity, święta, kraje. Kliknij pasek — zobaczysz listę.",
    "home.note.h": "Jak oglądać na telefonie i komputerze",
    "home.note.p": "U góry zwykłe menu (na telefonie przycisk «menu»). «Religie» i «Sekty» to różne strony. «Mity» to kosmogonie; «Bogowie» to twarze. Oś drzewa sięga 2026. «Skala» pokazuje, jak encyklopedie liczą tysiące. Filtr «Pnie / Gałęzie / Odłamy» zwęża gęste drzewo. Kliknij imię — istota, różnica, pochodzenie, sąsiednie rozłamy.",
    "home.stats.1": "chrześcijanie", "home.stats.2": "muzułmanie", "home.stats.3": "bez religii",
    "home.stats.4": "hinduiści", "home.stats.5": "religii w zestawieniach", "home.stats.6": "denominacji chrześcijańskich",
    "map.title": "Mapa świata", "map.kicker": "strona · geografia", "map.crumb": "Start · Mapa",
    "map.lede": "Kolor kraju pokazuje skład epoki. Przewijaj od 1000 p.n.e. do 2026, włącz gałęzie (prawosławie, sunnizm, ibadyzm…), filtruj region, kliknij kraj — udziały i notatka. Epoki przed 2026 to szacunek atlasu, nie spis.",
    "map.search": "Kraj: Polska, Japan…", "map.reset": "Reset", "map.reset.title": "Resetuj filtry",
    "map.share": "Udział, %", "map.count": "Wierni, mln", "map.count.hint": "Miliony wiernych — tylko dla 2026.",
    "map.lens.groups": "Religie (8)", "map.lens.branches": "Gałęzie",
    "map.region.all": "Wszystkie regiony", "map.lg.no": "mniej", "map.lg.yes": "więcej", "map.top": "Top krajów",
    "map.era.hint": "suwak czasu",
    "hol.title": "Święta", "hol.kicker": "strona · kalendarz", "hol.crumb": "Start · Święta",
    "hol.lede": "Wiary, ludy i pogaństwo w jednym kalendarzu: według miesięcy, z filtrem tradycji. Nie «kto ma rację», lecz kiedy i co się świętuje.",
    "hol.search": "Szukaj: Wielkanoc, Ramadan, Jule…", "hol.empty": "Nic nie znaleziono. Spróbuj innego słowa lub zdejmij filtr.",
    "hol.rel.all": "Wszystkie tradycje",
    "hol.rel.christian": "Chrześcijaństwo", "hol.rel.islam": "Islam", "hol.rel.judaism": "Judaizm",
    "hol.rel.hindu": "Hinduizm", "hol.rel.buddhism": "Buddyzm", "hol.rel.sikh": "Sikhizm",
    "hol.rel.bahai": "Bahaizm", "hol.rel.eastern": "Wschodnie", "hol.rel.pagan": "Pogaństwo",
    "hol.rel.folk": "Ludowe", "hol.rel.other": "Inne",
    "gloss.title": "Glosariusz", "gloss.kicker": "strona · słowa", "gloss.crumb": "Start · Glosariusz",
    "gloss.lede": "Słowa strony i teologii — krótko i bez eufemizmów: co znaczą, czym nie są i gdzie kliknąć.",
    "gloss.search": "Znajdź słowo: odłam, karma, mazhab…",
    "gloss.empty": "Nic nie znaleziono.",
    "stat.title": "Statystyka", "stat.kicker": "strona · liczby", "stat.crumb": "Start · Statystyka",
    "stat.lede": "Cały atlas w liczbach: religie, pasy, bogowie, mitologie, święta, glosariusz i mapa. Wybierz przekrój, kliknij pasek — lista otworzy się poniżej.",
    "stat.detail": "Szczegóły", "stat.gods": "Bogowie według typów", "stat.faiths": "Religie według rodzaju",
    "stat.myth": "Mitologie według epok i rodzin", "stat.hol": "Święta według religii", "stat.map": "Największe kraje na mapie",
    "stat.note": "Liczby liczone z danych strony, nie ze światowego spisu. «Bogowie» to wpisy katalogu; «mitologie» to pełne artykuły; żetony to hasła glosariusza.",
    "stat.c.relig": "religii i odłamów", "stat.c.types": "pasów", "stat.c.gods": "bogów", "stat.c.pan": "panteonów",
    "stat.c.myths": "mitologii", "stat.c.hol": "świąt", "stat.c.gloss": "haseł", "stat.c.map": "krajów na mapie",
    "stat.c.micro": "mikropaństw", "stat.c.year": "aktualna epoka", "stat.pc": "szt.", "stat.total": "Razem",
    "stat.byPeriod": "według epok", "stat.byFamily": "według rodzin",
    "about.title": "To strona, nie «wszystkie religie świata»", "about.kicker": "uczciwy schemat",
    "scale.title": "Nie 400 kart i nie 10 000 bogów", "scale.kicker": "jak liczą tysiące",
    "months.0": "Styczeń", "months.1": "Luty", "months.2": "Marzec", "months.3": "Kwiecień",
    "months.4": "Maj", "months.5": "Czerwiec", "months.6": "Lipiec", "months.7": "Sierpień",
    "months.8": "Wrzesień", "months.9": "Październik", "months.10": "Listopad", "months.11": "Grudzień",
    "mshort.0": "sty", "mshort.1": "lut", "mshort.2": "mar", "mshort.3": "kwi", "mshort.4": "maj", "mshort.5": "cze",
    "mshort.6": "lip", "mshort.7": "sie", "mshort.8": "wrz", "mshort.9": "paź", "mshort.10": "lis", "mshort.11": "gru",
    "foot.note": "Daty to kamienie milowe. «Wszystkie religie, które istniały» dosłownie się nie mieszczą: tysiące bezimiennych kultów. Sikhizm nie jest sektą hinduizmu; islam nie jest córką judaizmu.",
    "foot.about": "Atlas religii, odłamów, ruchów okultystycznych i mitologii. Otwiera się na szerokim ekranie i telefonie.",
  };

  I18N.ru = RU; I18N.en = EN; I18N.pl = PL;
  const EXTRA = {
    ru: {
      "map.rel.all": "Все", "map.estimate": "Оценка", "map.approx": "доля по региону/стране, округлено",
      "map.era.disclaimer": "Эпохальный профиль — приближение: доминантная группа, доли округлены. «Верующие, млн» доступны только для 2026.",
      "map.dominant": "Доминирующая группа", "map.maxbranch": "Макс. ветвь", "stat.unit.m": "млн",
      "rel.ch": "Христианство", "rel.ms": "Ислам", "rel.un": "Вне религий", "rel.hn": "Индуизм",
      "rel.bd": "Буддизм", "rel.fl": "Народные / этно", "rel.jd": "Иудаизм", "rel.ot": "Прочие",
      "branch.orth": "Православие", "branch.cath": "Католицизм", "branch.pro": "Протестантизм",
      "branch.orient": "Раннее христианство", "branch.sun": "Суннизм", "branch.shi": "Шиизм",
      "branch.ibad": "Ибадизм", "branch.jud": "Иудаизм", "branch.hin": "Индуизм", "branch.bud": "Буддизм",
      "branch.zor": "Зороастризм", "branch.folk": "Этнорелигии", "branch.pagan": "Язычество",
      "branch.unaff": "Вне религий", "branch.other": "Прочие",
      "region.eu": "Европа", "region.as": "Азия", "region.af": "Африка",
      "region.na": "Северная Америка", "region.sa": "Южная Америка", "region.oc": "Океания",
      "era.e-1000": "1000 до н. э.", "era.e0": "1 г.", "era.e500": "500 г.", "era.e1000": "1000 г.",
      "era.e1300": "1300 г.", "era.e1500": "1500 г.", "era.e1700": "1700 г.", "era.e1900": "1900 г.",
      "era.e1950": "1950 г.", "era.e2026": "2026 г.",
      "era.e-1000.note": "Железный век: политеизм, культы предков, первые храмовые города. Авраамические традиции ещё малы, буддизма нет.",
      "era.e0.note": "Рим, Парфия, Хань. Буддизм уже в Азии; иудаизм под Римом; христианство — секта внутри иудаизма.",
      "era.e500.note": "Конец Рима на Западе: христианство — государственное, готы — ариане. Гупты в Индии, буддизм на подъёме.",
      "era.e1000.note": "Ислам от Иберии до Средней Азии. Раскол 1054 близко: Рим и Константинополь уже расходятся. Скандинавия и Русь — на переходе.",
      "era.e1300.note": "Монгольская эпоха: исламское влияние растёт, реконкиста в Иберии, Тевтонский орден в Прибалтике. Крещению Руси — 300 лет.",
      "era.e1500.note": "Реконкиста окончена (1492), открытие Америки, Сафавиды сделали шиизм государством в Иране, Реформация стучится в дверь (1517).",
      "era.e1700.note": "Колонии: католицизм в Латинской Америке, протестантизм в Северной. Османы держат Балканы, Россия — империя православия.",
      "era.e1900.note": "Миссионерский век: Африка и Азия в контексте империй. «Вне религий» только зарождается в Европе.",
      "era.e1950.note": "После войн и холокоста — новый порядок: деколонизация, секуляризация Европы, рост «вне религий».",
      "era.e2026.note": "Сегодня: оценки Pew, доли внутри ветвей округлены. Мелкие группы — по обзорам, не по переписи.",
    },
    en: {
      "map.rel.all": "All", "map.estimate": "Estimate", "map.approx": "regional/country profile, rounded",
      "map.era.disclaimer": "Era profile is an approximation: dominant group, shares rounded. «Believers, mln» are available for 2026 only.",
      "map.dominant": "Dominant group", "map.maxbranch": "Largest branch", "stat.unit.m": "mln",
      "rel.ch": "Christianity", "rel.ms": "Islam", "rel.un": "Unaffiliated", "rel.hn": "Hinduism",
      "rel.bd": "Buddhism", "rel.fl": "Folk / ethnic", "rel.jd": "Judaism", "rel.ot": "Other",
      "branch.orth": "Orthodoxy", "branch.cath": "Catholicism", "branch.pro": "Protestantism",
      "branch.orient": "Early Christianity", "branch.sun": "Sunni", "branch.shi": "Shia",
      "branch.ibad": "Ibadi", "branch.jud": "Judaism", "branch.hin": "Hinduism", "branch.bud": "Buddhism",
      "branch.zor": "Zoroastrianism", "branch.folk": "Ethnic religions", "branch.pagan": "Paganism",
      "branch.unaff": "Unaffiliated", "branch.other": "Other",
      "region.eu": "Europe", "region.as": "Asia", "region.af": "Africa",
      "region.na": "North America", "region.sa": "South America", "region.oc": "Oceania",
      "era.e-1000": "1000 BCE", "era.e0": "1 CE", "era.e500": "500 CE", "era.e1000": "1000 CE",
      "era.e1300": "1300", "era.e1500": "1500", "era.e1700": "1700", "era.e1900": "1900",
      "era.e1950": "1950", "era.e2026": "2026",
      "era.e-1000.note": "Iron Age: polytheism, ancestor cults, first temple cities. Abrahamic traditions still small; no Buddhism yet.",
      "era.e0.note": "Rome, Parthia, Han. Buddhism already in Asia; Judaism under Rome; Christianity a sect within Judaism.",
      "era.e500.note": "Western Rome has fallen: Christianity is imperial, Goths are Arian. Guptas in India, Buddhism rising.",
      "era.e1000.note": "Islam from Iberia to Central Asia. The 1054 split is near: Rome and Constantinople already diverge. Scandinavia and Rus are converting.",
      "era.e1300.note": "Mongol era: Islamic influence grows, Reconquista in Iberia, Teutonic Knights in the Baltics. Rus has been Christian for 300 years.",
      "era.e1500.note": "Reconquista completed (1492), the Americas reached, Safavids make Shia Islam Iran's state religion; Reformation is at the door (1517).",
      "era.e1700.note": "Colonies: Catholicism in Latin America, Protestantism in the North. Ottomans hold the Balkans; Russia is the Orthodox empire.",
      "era.e1900.note": "Missionary age: Africa and Asia inside empires. The «unaffiliated» are only appearing in Europe.",
      "era.e1950.note": "After wars and the Holocaust: decolonization, secularization of Europe, growth of the unaffiliated.",
      "era.e2026.note": "Today: Pew-style estimates, branch shares rounded. Small groups from surveys, not censuses.",
    },
    pl: {
      "map.rel.all": "Wszystkie", "map.estimate": "Szacunek", "map.approx": "profil regionu/kraju, zaokrąglony",
      "map.era.disclaimer": "Profil epoki to przybliżenie: grupa dominująca, udziały zaokrąglone. «Wierni, mln» tylko dla 2026.",
      "map.dominant": "Grupa dominująca", "map.maxbranch": "Największa gałąź", "stat.unit.m": "mln",
      "rel.ch": "Chrześcijaństwo", "rel.ms": "Islam", "rel.un": "Bez religii", "rel.hn": "Hinduizm",
      "rel.bd": "Buddyzm", "rel.fl": "Ludowe / etniczne", "rel.jd": "Judaizm", "rel.ot": "Inne",
      "branch.orth": "Prawosławie", "branch.cath": "Katolicyzm", "branch.pro": "Protestantyzm",
      "branch.orient": "Wczesne chrześcijaństwo", "branch.sun": "Sunnizm", "branch.shi": "Szyizm",
      "branch.ibad": "Ibadyzm", "branch.jud": "Judaizm", "branch.hin": "Hinduizm", "branch.bud": "Buddyzm",
      "branch.zor": "Zaratusztrianizm", "branch.folk": "Religie etniczne", "branch.pagan": "Pogaństwo",
      "branch.unaff": "Bez religii", "branch.other": "Inne",
      "region.eu": "Europa", "region.as": "Azja", "region.af": "Afryka",
      "region.na": "Ameryka Północna", "region.sa": "Ameryka Południowa", "region.oc": "Oceania",
      "era.e-1000": "1000 p.n.e.", "era.e0": "1 n.e.", "era.e500": "500 n.e.", "era.e1000": "1000 n.e.",
      "era.e1300": "1300", "era.e1500": "1500", "era.e1700": "1700", "era.e1900": "1900",
      "era.e1950": "1950", "era.e2026": "2026",
      "era.e-1000.note": "Epoka żelaza: politeizm, kulty przodków, pierwsze miasta świątynne. Tradycje abrahamowe są jeszcze małe, buddyzmu nie ma.",
      "era.e0.note": "Rzym, Partia, Han. Buddyzm już w Azji; judaizm pod Rzymem; chrześcijaństwo to sekta wewnątrz judaizmu.",
      "era.e500.note": "Upadek Rzymu na Zachodzie: chrześcijaństwo państwowe, Goci ariańscy. Guptowie w Indiach, buddyzm rośnie.",
      "era.e1000.note": "Islam od Iberii po Azję Centralną. Blisko rozłamu 1054: Rzym i Konstantynopol już się rozchodzą. Skandynawia i Ruś w okresie przejścia.",
      "era.e1300.note": "Era mongolska: rośnie wpływ islamu, rekonkwista w Iberii, zakon krzyżacki w krajach bałtyckich. Rusi chrzest ma 300 lat.",
      "era.e1500.note": "Koniec rekonkwisty (1492), odkrycie Ameryki, Safawidzi czynią szyizm religią Iranu, reformacja puka do drzwi (1517).",
      "era.e1700.note": "Kolonie: katolicyzm w Ameryce Łacińskiej, protestantyzm w Północnej. Osmanowie trzymają Bałkany, Rosja jest imperium prawosławia.",
      "era.e1900.note": "Wiek misji: Afryka i Azja w kontekście imperiów. «Bez religii» dopiero się rodzi w Europie.",
      "era.e1950.note": "Po wojnach i Holokauście: dekolonizacja, sekularyzacja Europy, wzrost «bez religii».",
      "era.e2026.note": "Dziś: szacunki w stylu Pew, udziały gałęzi zaokrąglone. Małe grupy ze spisów i badań.",
    },
  };
  Object.keys(EXTRA).forEach((l) => Object.assign(I18N[l], EXTRA[l]));
  const EXTRA2 = {
    ru: {
      "stat.kind.religion": "религии", "stat.kind.root": "корневые", "stat.kind.reconstructed": "реконструкции",
      "stat.kind.school": "школы", "stat.kind.cult": "культы",
      "stat.v.gods": "Боги по типам", "stat.v.mythEra": "Мифологии по эпохам", "stat.v.mythFamily": "Мифологии по семьям",
      "stat.v.faiths": "Религии по типу", "stat.v.gloss": "Термины по группам", "stat.v.lane": "Религии по полосе",
    },
    en: {
      "stat.kind.religion": "religions", "stat.kind.root": "roots", "stat.kind.reconstructed": "reconstructions",
      "stat.kind.school": "schools", "stat.kind.cult": "cults",
      "stat.v.gods": "Gods by type", "stat.v.mythEra": "Mythologies by era", "stat.v.mythFamily": "Mythologies by family",
      "stat.v.faiths": "Religions by kind", "stat.v.gloss": "Terms by group", "stat.v.lane": "Religions by lane",
    },
    pl: {
      "stat.kind.religion": "religie", "stat.kind.root": "korzenie", "stat.kind.reconstructed": "rekonstrukcje",
      "stat.kind.school": "szkoły", "stat.kind.cult": "kulty",
      "stat.v.gods": "Bogowie według typów", "stat.v.mythEra": "Mitologie według epok", "stat.v.mythFamily": "Mitologie według rodzin",
      "stat.v.faiths": "Religie według rodzaju", "stat.v.gloss": "Hasła według grup", "stat.v.lane": "Religie według pasa",
    },
  };
  Object.keys(EXTRA2).forEach((l) => Object.assign(I18N[l], EXTRA2[l]));
  const EXTRA3 = {
    ru: {
      "stat.c.relig.sub": "религий и толков в сводах", "stat.c.types.sub": "полос ветвей и направлений",
      "stat.c.gods.sub": "богов в каталоге", "stat.c.pan.sub": "пантеонов",
      "stat.c.myths.sub": "мифологий и традиций", "stat.c.hol.sub": "праздников в календаре",
      "stat.c.gloss.sub": "терминов в глоссарии", "stat.c.map.sub": "стран и территорий на карте",
      "stat.c.micro.sub": "микрогосударств-точек", "stat.c.year.sub": "текущая эпоха на карте",
    },
    en: {
      "stat.c.relig.sub": "religions and currents in the atlas", "stat.c.types.sub": "lanes of branches and movements",
      "stat.c.gods.sub": "gods in the catalog", "stat.c.pan.sub": "pantheons",
      "stat.c.myths.sub": "mythologies and traditions", "stat.c.hol.sub": "holidays in the calendar",
      "stat.c.gloss.sub": "glossary terms", "stat.c.map.sub": "countries and territories on the map",
      "stat.c.micro.sub": "microstate markers", "stat.c.year.sub": "current map era",
    },
    pl: {
      "stat.c.relig.sub": "religii i odłamów w atlasie", "stat.c.types.sub": "pasów gałęzi i ruchów",
      "stat.c.gods.sub": "bogów w katalogu", "stat.c.pan.sub": "panteonów",
      "stat.c.myths.sub": "mitologii i tradycji", "stat.c.hol.sub": "świąt w kalendarzu",
      "stat.c.gloss.sub": "haseł w glosariuszu", "stat.c.map.sub": "krajów i terytoriów na mapie",
      "stat.c.micro.sub": "punktów-mikropaństw", "stat.c.year.sub": "aktualna epoka mapy",
    },
  };
  Object.keys(EXTRA3).forEach((l) => Object.assign(I18N[l], EXTRA3[l]));




  /* Селекторы → ключи: точечно локализуем статический каркас */
  const BIND = [
    [".site-nav a[data-nav='home']", "nav.home"], [".site-nav a[data-nav='timeline']", "nav.timeline"],
    [".site-nav a[data-nav='tree']", "nav.tree"], [".site-nav a[data-nav='faiths']", "nav.faiths"],
    [".site-nav a[data-nav='sects']", "nav.sects"], [".site-nav a[data-nav='lore']", "nav.lore"],
    [".site-nav a[data-nav='myths']", "nav.myths"], [".site-nav a[data-nav='catalog']", "nav.catalog"],
    [".site-nav a[data-nav='map']", "nav.map"], [".site-nav a[data-nav='holidays']", "nav.holidays"],
    [".site-nav a[data-nav='glossary']", "nav.glossary"], [".site-nav a[data-nav='stat']", "nav.stat"],
    [".site-nav a[data-nav='scale']", "nav.scale"], [".site-nav a[data-nav='about']", "nav.about"],
    [".site-footer nav a[href='#/drevo']", "nav.timeline"], [".site-footer nav a[href='#/vetvi']", "nav.tree"],
    [".site-footer nav a[href='#/religii']", "nav.faiths"], [".site-footer nav a[href='#/sekty']", "nav.sects"],
    [".site-footer nav a[href='#/mify']", "nav.lore"], [".site-footer nav a[href='#/panteony']", "nav.myths"],
    [".site-footer nav a[href='#/katalog']", "nav.catalog"], [".site-footer nav a[href='#/karta']", "nav.map"],
    [".site-footer nav a[href='#/prazdniki']", "nav.holidays"], [".site-footer nav a[href='#/glossariy']", "nav.glossary"],
    [".site-footer nav a[href='#/stat']", "nav.stat"], [".site-footer nav a[href='#/masshtab']", "nav.scale"],
    [".site-footer nav a[href='#/o-sajte']", "nav.about"],
    [".site-footer .foot-note", "foot.note"],
    ["#page-home .home-hero .kicker", "home.kicker"],
    ["#page-home .home-hero .btn-gold", "home.cta1"],
    ["#page-home .home-hero .btn-ghost", "home.cta2"],
    ["#page-home .home-note h3", "home.note.h"],
    ["#page-home .home-note p", "home.note.p"],
    ["#page-home .home-stats .stat:nth-child(1) span", "home.stats.1"],
    ["#page-home .home-stats .stat:nth-child(2) span", "home.stats.2"],
    ["#page-home .home-stats .stat:nth-child(3) span", "home.stats.3"],
    ["#page-home .home-stats .stat:nth-child(4) span", "home.stats.4"],
    ["#page-home .home-stats .stat:nth-child(5) span", "home.stats.5"],
    ["#page-home .home-stats .stat:nth-child(6) span", "home.stats.6"],
    ["#page-map h1", "map.title"], ["#page-map .page-hero .kicker", "map.kicker"], ["#page-map .page-hero .lede", "map.lede"],
    ["#map-reset", "map.reset"],
    ["#page-holidays h1", "hol.title"], ["#page-holidays .page-hero .kicker", "hol.kicker"], ["#page-holidays .page-hero .lede", "hol.lede"],
    ["#page-glossary h1", "gloss.title"], ["#page-glossary .page-hero .kicker", "gloss.kicker"], ["#page-glossary .page-hero .lede", "gloss.lede"],
    ["#page-stat h1", "stat.title"], ["#page-stat .page-hero .kicker", "stat.kicker"], ["#page-stat .page-hero .lede", "stat.lede"],
    ["#page-stat .st-block:nth-of-type(1) h2", "stat.detail"],
    ["#page-stat .st-block:nth-of-type(2) h2", "stat.gods"],
    ["#page-stat .st-block:nth-of-type(3) h2", "stat.faiths"],
    ["#page-stat .st-block:nth-of-type(4) h2", "stat.myth"],
    ["#page-stat .st-block:nth-of-type(5) h2", "stat.hol"],
    ["#page-stat .st-block:nth-of-type(6) h2", "stat.map"],
    ["#page-stat .page-note", "stat.note"],
    ["#page-about h1", "about.title"], ["#page-about .page-hero .kicker", "about.kicker"],
    ["#page-scale h1", "scale.title"], ["#page-scale .page-hero .kicker", "scale.kicker"],
  ];
  const TILE = { timeline: "timeline", tree: "tree", faiths: "faiths", sects: "sects", lore: "lore", myths: "myths", scale: "scale", map: "map", holidays: "holidays", glossary: "glossary", stat: "stat" };
  const HREF = { timeline: "#/drevo", tree: "#/vetvi", faiths: "#/religii", sects: "#/sekty", lore: "#/mify", myths: "#/panteony", scale: "#/masshtab", map: "#/karta", holidays: "#/prazdniki", glossary: "#/glossariy", stat: "#/stat" };

  function setHTML(sel, html) { const el = document.querySelector(sel); if (el) el.innerHTML = html; }
  function setText(sel, txt) { const el = document.querySelector(sel); if (el) el.textContent = txt; }

  window.applyStatic = function () {
    BIND.forEach(([sel, key]) => setText(sel, t(key)));
    setText("#page-home .home-hero h1", ""); setHTML("#page-home .home-hero h1", t("home.title"));
    const lede = document.querySelector("#page-home .home-hero .lede"); if (lede) lede.textContent = t("home.lede");
    const foot = document.querySelector(".site-footer .foot-grid > div > p"); if (foot) foot.textContent = t("foot.about");
    document.querySelectorAll(".logo").forEach((logo) => {
      logo.innerHTML = LANG === "en" ? "Tree of <em>Faiths</em>" : LANG === "pl" ? "Drzewo <em>Wiar</em>" : "Древо <em>вер</em>";
    });
    Object.keys(TILE).forEach((k) => {
      const tile = document.querySelector(".home-tile[href='" + HREF[k] + "']");
      if (!tile) return;
      const h = tile.querySelector("h2"), p = tile.querySelector("p"), sm = tile.querySelector("small");
      if (sm) sm.textContent = LANG === "ru" ? "страница" : LANG === "en" ? "page" : "strona";
      if (h) h.textContent = t("home.tile." + TILE[k] + ".t");
      if (p) p.textContent = t("home.tile." + TILE[k] + ".p");
    });
    const navToggle = document.getElementById("nav-toggle"); if (navToggle) navToggle.setAttribute("aria-label", t("nav.menu"));
    const reset = document.getElementById("map-reset"); if (reset) reset.title = t("map.reset.title");
    const search = document.getElementById("map-search"); if (search) search.placeholder = t("map.search");
    const hs = document.getElementById("hol-search"); if (hs) hs.placeholder = t("hol.search");
    const gs = document.getElementById("gloss-search"); if (gs) gs.placeholder = t("gloss.search");
    document.querySelectorAll(".crumb").forEach((c) => {
      const page = c.closest("section");
      if (!page) return;
      const id = page.id;
      const key = id === "page-map" ? "map.crumb" : id === "page-holidays" ? "hol.crumb" : id === "page-glossary" ? "gloss.crumb" : id === "page-stat" ? "stat.crumb" : null;
      if (key) c.textContent = t(key);
    });
    const hint = document.querySelector(".era-hint"); if (hint) hint.textContent = t("map.era.hint");
    document.querySelectorAll("[data-lang-btn]").forEach((b) => b.classList.toggle("on", b.dataset.langBtn === LANG));
    document.documentElement.lang = LANG;
  };

  window.applyDynamicI18n = function (v) {
    const suffix = LANG === "en" ? "Tree of Faiths" : LANG === "pl" ? "Drzewo Wiar" : "Древо вер";
    const L = (ru, en, pl) => (LANG === "en" ? en : LANG === "pl" ? pl : ru);
    const titles = {
      home: L("Древо вер — религии, толки и боги", "Tree of Faiths — religions, sects and gods", "Drzewo Wiar — religie, odłamy i bogowie"),
      timeline: L("Хронодрево", "Chrono-tree", "Drzewo chronologiczne"),
      tree: L("Ветви и секты", "Branches and sects", "Gałęzie i sekty"),
      catalog: L("Каталог", "Catalog", "Katalog"),
      myths: L("Боги и пантеоны", "Gods and pantheons", "Bogowie i panteony"),
      lore: L("Мифологии", "Mythologies", "Mitologie"),
      faiths: L("Религии", "Religions", "Religie"),
      sects: L("Секты и толки", "Sects and denominations", "Sekty i odłamy"),
      map: t("map.title"), holidays: t("hol.title"), glossary: t("gloss.title"), stat: t("stat.title"),
      about: t("about.title"), scale: t("scale.title"),
    };
    if (v === "lore" && /^#\/mify\/.+/.test(location.hash)) { window.applyStatic(); return; }
    if (titles[v]) document.title = v === "home" ? titles[v] : titles[v] + " — " + suffix;
    const HEROES = {
      timeline: [L("Древо", "Tree", "Drzewo"), L("страница · время", "page · time", "strona · czas"), L("Хронодрево", "Chrono-tree", "Drzewo chronologiczne"), L("Слева — древность, справа — 2026. На телефоне свайпайте холст. Нажмите имя — описание и отличие от соседних толков.", "Antiquity on the left, 2026 on the right. Swipe on phone. Tap a name for its description and difference from neighbors.", "Po lewej starożytność, po prawej 2026. Na telefonie przesuń płótno. Kliknij imię — opis i różnica od sąsiadów.")],
      tree: [L("Ветви и секты", "Branches and sects", "Gałęzie i sekty"), L("страница · расколы", "page · schisms", "strona · rozłamy"), L("Ветви и секты", "Branches and sects", "Gałęzie i sekty"), L("Ствол и сучья: церкви, школы, новые движения, оккультные ордена — в одном ряду. Под именем — чем толк не похож на соседний.", "Trunk and branches: churches, schools, new movements and occult orders in one row. Each name says how it differs.", "Pień i gałęzie: kościoły, szkoły, nowe ruchy, zakony okultystyczne w jednym rzędzie. Pod imieniem — czym odłam różni się od sąsiada.")],
      catalog: [L("Каталог", "Catalog", "Katalog"), L("страница · карточки", "page · cards", "strona · karty"), L("Каталог традиций", "Catalog of traditions", "Katalog tradycji"), L("Все видимые толки по дате. «Чем отличается» на лицевой стороне. Отдельно: религии и секты.", "All visible currents by date, with the difference on the front. Religions and sects are separate.", "Wszystkie widoczne odłamy według daty. «Czym się różni» z przodu. Osobno: religie i sekty.")],
      myths: [L("Боги", "Gods", "Bogowie"), L("страница · лица", "page · faces", "strona · twarze"), L("Боги и священные фигуры", "Gods and sacred figures", "Bogowie i święte postacie"), L("Имена и сюжеты. Целые мифологии (как возник мир, главный цикл) — во вкладке «Мифы». Сферы — один громовик в разных традициях.", "Names and stories. Whole mythologies are under «Myths». Domains show one thunderer across traditions.", "Imiona i opowieści. Całe mitologie są w zakładce «Mity». Sfery pokazują jednego gromowładnego w różnych tradycjach.")],
      lore: [L("Мифы", "Myths", "Mity"), L("страница · мифологии", "page · mythologies", "strona · mitologie"), L("Мифологии", "Mythologies", "Mitologie"), L("Греки, асы, Нил, Веды, орфики, айну, вудун, бон, гностики — не список богов, а устройство мира. Карточка открывает статью.", "Greeks, Æsir, the Nile, Vedas, Orphics, Ainu, Vodou, Bön, Gnostics — not a list of gods but how the world works. Tap a card to read.", "Grecy, Azowie, Nil, Wedy, orficy, Ainu, vodou, bön, gnostycy — nie lista bogów, lecz urządzenie świata. Karta otwiera artykuł.")],
      faiths: [L("Религии", "Religions", "Religie"), L("страница · веры", "page · faiths", "strona · wiary"), L("Религии", "Religions", "Religie"), L("Стволы и самостоятельные веры — без мелких толков. Секты смотрите отдельной страницей.", "Trunks and independent faiths, without minor sects. Sects have their own page.", "Pnie i samodzielne wiary — bez drobnych odłamów. Sekty mają osobną stronę.")],
      sects: [L("Секты", "Sects", "Sekty"), L("страница · толки", "page · currents", "strona · odłamy"), L("Секты и толки", "Sects and currents", "Sekty i odłamy"), L("Живые и исчезнувшие: фарисеи, табориты, адживики, тайпин, пляска духов. Фильтр сверху. «Секта» — толк, не ругательство.", "Living and extinct: Pharisees, Taborites, Ajivikas, Taiping, Ghost Dance. «Sect» is a current, not an insult.", "Żywe i wymarłe: faryzeusze, taboryci, adźiwikowie, taipingowie, Taniec Duchów. «Sekta» to odłam, nie obelga.")],
    };
    const h = HEROES[v];
    if (h && location.hash !== "#/satanizm") {
      setText("#crumb-here", h[0]); setText("#page-kicker", h[1]); setText("#page-title", h[2]); setText("#page-lede", h[3]);
    }
    window.applyStatic();
  };

  document.querySelectorAll("[data-lang-btn]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.langBtn)));
  if (LANG !== "ru") setTimeout(() => { applyStatic(); if (typeof go === "function") go(location.hash || "#/"); }, 0);
  else applyStatic();
})();
