PANTHEONS.push(
  { id: "occult_p", religion: "occult_west", name: "Западный оккультизм", blurb: "Маски богов как инструменты; иногда — теизм." },
  { id: "thelema_p", religion: "thelema", name: "Телема", blurb: "Нут, Хадит, Ра-Хор-Хут, Бабалон." },
  { id: "satan_p", religion: "laveyan", name: "Сатанизм (символ)", blurb: "Сатана как образ, не отец лжи из катехизиса." },
  { id: "setian_p", religion: "temple_set", name: "Храм Сета", blurb: "Сет как принцип отделённого сознания." },
  { id: "muerte_p", religion: "santa_muerte", name: "Санта-Муэрте", blurb: "Народная святая Смерть." }
);

const OCCULT_GODS = [
  { id: "lucifer_o", name: "Люцифер", aka: ["Носитель света"], religion: "luciferian", kind: "figure", domain: "wisdom", parents: [], cognates: ["prometheus", "satan_j"], origin: "Имя из Исайи («сын зари»), ставшее личностью в христианском воображении и потом знаменем гнозиса.", story: "В люциферианстве — восстание как свет, не как злоба. Не путать автоматически с Сатаной Лавея и с Иблисом.", about: "Символ знания и своеволия. У теистов — личность; у атеистов — маска.", symbol: "★" },
  { id: "satan_theistic", name: "Сатана (теистический)", aka: ["дьявол", "противник"], religion: "theistic_satan", kind: "god", domain: "trickster", parents: [], cognates: ["satan_j", "satan_lav", "iblis"], origin: "Христианский и фольклорный дьявол, принятый как бог, а не как враг.", story: "Вторая ветвь сатанизма молится ему. Нет единого канона: кто как слышит.", about: "Не символ Лавея и не маска TST. Личность.", symbol: "⛧" },
  { id: "satan_lav", name: "Сатана (лавеевский)", aka: ["противник"], religion: "laveyan", kind: "figure", domain: "trickster", parents: [], cognates: ["satan_j", "lucifer_o", "satan_theistic"], origin: "Не бог Церкви Сатаны: символ плоти, гордости и отказа быть рабом.", story: "«Сатанинская библия» — контр-проповедь. Ритуал — психодрама, не договор с бесом.", about: "Первая ветвь. Кто молится ему как существу — уже вторая ветвь.", symbol: "⛧" },
  { id: "satan_tst", name: "Сатана (TST)", aka: ["Мильтон", "бунтарь"], religion: "satanic_temple", kind: "figure", domain: "trickster", parents: [], cognates: ["satan_lav", "lucifer_o"], origin: "Литературный оппонент тирана из «Потерянного рая», не бог и не Лавей.", story: "Третья ветвь: суды, памятники, телесная автономия. Имя как флаг светскости.", about: "Не молитва. Гражданский миф.", symbol: "🐐" },
  { id: "baphomet", name: "Бафомет", aka: [], religion: "laveyan", kind: "figure", domain: "magic", parents: [], cognates: [], origin: "Имя из дела тамплиеров; рисунок Леви XIX в. — козлочеловек, visio герметики.", story: "Лавей и TST взяли его как герб. Для католиков — пугало; для оккультистов — coincidentia oppositorum.", about: "Идол новостей, не средневековый бог с каноном.", symbol: "🐐" },
  { id: "set_occult", name: "Сет (храмовый)", aka: [], religion: "temple_set", kind: "god", domain: "hidden", parents: [], cognates: ["set"], origin: "Египетский Сет, прочитанный Акино как принцип Isolate Intelligence.", story: "Не зло пустыни для фиванцев: дар отделённости Я. Книга Coming Forth by Night — основание храма 1975.", about: "Не Лавей и не «дьявол». Узкий философский культ.", symbol: "𓃩" },
  { id: "nuit_t", name: "Нут (телема)", aka: [], religion: "thelema", kind: "goddess", domain: "sky", parents: [], cognates: ["nut"], origin: "Египетская Нут в Книге Закона: бесконечное пространство, «каждая женщина — Нут».", story: "Первая глава Liber AL — её речь. Любовь под звёздами.", about: "Не музейный Египет: богиня эона Кроули.", symbol: "🌌" },
  { id: "hadit_t", name: "Хадит", aka: [], religion: "thelema", kind: "god", domain: "hidden", parents: [], cognates: [], origin: "Точка, крылатый диск, сердце каждой звезды. Вторая глава Книги Закона.", story: "«Я — пламя, горящее в сердце каждого человека». Пара Нут.", about: "Центр, не периферия неба.", symbol: "•" },
  { id: "babalon", name: "Бабалон", aka: ["Блудница", "Багряная жена"], religion: "thelema", kind: "goddess", domain: "love", parents: [], cognates: ["inanna", "kali"], origin: "Имя из Апокалипсиса, перевёрнутое Кроули: святая, не ругань.", story: "Чаша крови святых, город, жена Хаоса. Джек Парсонс звал её в пустыне.", about: "Эрос как посвящение. Не «разврат ради разврата» в серьёзных линиях.", symbol: "🍷" },
  { id: "eris_d", name: "Эрис", aka: ["Дискордия"], religion: "discordian", kind: "goddess", domain: "trickster", parents: [], cognates: ["loki"], origin: "Греческая богиня раздора; яблоко «прекраснейшей». Principia сделала её патронессой.", story: "Священный хаос. Иногда шутка, иногда метод.", about: "Не Зевс порядка — богиня, которую лучше не звать, если хочешь тишины.", symbol: "🍎" },
  { id: "santa_m_g", name: "Санта-Муэрте", aka: ["Святая Смерть", "Нинья Бланка"], religion: "santa_muerte", kind: "goddess", domain: "death", parents: [], cognates: ["mictecacihuatl", "mary"], origin: "Народный культ Мексики рубежа XX–XXI вв. Коса, плащ, свечи.", story: "К ней идут те, кому Дева не отвечает: бедные, геи, заключённые, нарков. Церковь против — алтари растут.", about: "Смерть как святая, не как сатана. К 2026 — живой культ.", symbol: "💀" },
];

for (const g of OCCULT_GODS) {
  if (!GODS.some((x) => x.id === g.id)) GODS.push(g);
}

if (typeof archPush === "function") {
  archPush("trickster", ["satan_lav", "lucifer_o", "eris_d"]);
  archPush("dying", ["santa_m_g"]);
  archPush("wisdom", ["lucifer_o"]);
}