(function() {
  const monthYearEl = document.getElementById('monthYear');
  const daysGrid = document.getElementById('daysGrid');
  const prevMonthBtn = document.getElementById('prevMonth');
  const nextMonthBtn = document.getElementById('nextMonth');

  // Левая панель
  const dayInfo = document.getElementById('dayInfo');
  const dayInfoDate = document.getElementById('dayInfoDate');
  const dayInfoHoliday = document.getElementById('dayInfoHoliday');
  const clockTime = document.getElementById('clockTime');
  const clockDate = document.getElementById('clockDate');

  // Свиток 1
  const dayScroll = document.getElementById('dayScroll');
  const scrollChapter = document.getElementById('scrollChapter');
  const scrollTitle = document.getElementById('scrollTitle');
  const scrollText = document.getElementById('scrollText');

  // Свиток 2
  const dayScroll2 = document.getElementById('dayScroll2');
  const scrollChapter2 = document.getElementById('scrollChapter2');
  const scrollTitle2 = document.getElementById('scrollTitle2');
  const scrollText2 = document.getElementById('scrollText2');

  let currentDate = new Date();
  let currentMonth = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();

  let selectedDate = new Date();
  selectedDate.setHours(0, 0, 0, 0);

  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  const monthNamesGenitive = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  const FIXED_HOLIDAYS = {
    '01-01': [{ name: 'Обрезание Господне', type: 'great', chapter: 'Глава 1 · Стих 1', title: 'Обрезание Господне', text: 'В восьмой день по рождестве Своём Господь наш Иисус Христос принял обрезание и наречено было имя Ему Иисус, как названо было Ангелом прежде зачатия Его во чреве. Так исполнилась всякая правда, и явил Он Себя не только Владыкой, но и верным исполнителем закона.' }],
    '01-06': [{ name: 'Богоявление (Крещение)', type: 'great', chapter: 'Глава 2 · Стих 1', title: 'Богоявление · Крещение Господне', text: 'Когда Иисус крестился во Иордане от Иоанна, отверзлись небеса, и Дух Святый нисшёл на Него в виде голубином. И был глас с небес: Ты Сын Мой Возлюбленный, в Котором Моё благоволение. В сей день явилась миру Троица Единосущная и Нераздельная.' }],
    '01-07': [{ name: 'Собор Иоанна Предтечи', type: 'saint', chapter: 'Глава 3 · Стих 1', title: 'Собор святого Иоанна Предтечи', text: 'Иоанн был гласом вопиющего в пустыне, уготовляя путь Господу. Не я, но Тот, Кто грядёт за мною, сказал он, Кому я недостоин развязать ремень обуви Его. Сей великий пророк и креститель пострадал за правду и доныне взывает к душам человеческим.' }],
    '01-25': [{ name: 'Татьянин день (мученица Татиана)', type: 'saint', chapter: 'Глава 4 · Стих 1', title: 'Святая мученица Татиана', text: 'Татиана, диаконисса Римской церкви, не убоялась ни огня, ни зверей, ни меча, но исповедала Христа до конца. И когда отсекли главу её, душа её отошла в радость Господа своего, а память её на земле стала источником утешения для всех, кто ищет помощи в учении.' }],
    '02-02': [
      { name: 'Сретение Господне', type: 'great', chapter: 'Глава 5 · Стих 1', title: 'Сретение Господне', text: 'Старец Симеон, объятый Духом Святым, принял Младенца Иисуса на руки свои и благословил Бога, говоря: Ныне отпускаешь раба Твоего, Владыко, по слову Твоему, с миром, ибо видели очи мои спасение Твоё. И Анна пророчица говорила о Нём всем, ожидающим избавления.' },
      { name: 'Пришествие Теодора', type: 'theodore', chapter: 'Глава 5 · Стих 2', title: 'Пришествие Теодора · Сын Сошедшей', text: 'И в сей день, когда Симеон принимал Спасителя, в иной реальности явился Теодор — сын Сошедшей, рождённый от бездны и света. Он пришёл не для того, чтобы судить, но чтобы слышать. И всякий, кто назовёт его имя, может вымолить свой грех: ибо он — мост между падшими и прощёнными. И пламя его — фиолетовое, как у матери его, но теплее.' }
    ],
    '02-15': [{ name: 'Сретение (катол.)', type: 'great', chapter: 'Глава 5 · Стих 3', title: 'Сретение (западная традиция)', text: 'В сороковой день по рождестве Пресвятая Дева принесла Младенца в храм, чтобы представить Его пред Господом. Свет сей просвещает языки и славу людей Твоих, Израиля. И с этого дня открылась миру тайна, скрытая от веков.' }],
    '03-25': [{ name: 'Благовещение Пресвятой Богородицы', type: 'great', chapter: 'Глава 6 · Стих 1', title: 'Благовещение', text: 'Ангел Гавриил был послан в Назарет к Деве, обрученной мужу Иосифу. И, войдя к Ней, сказал: Радуйся, Благодатная, Господь с Тобою. Она же, смутившись, помышляла, что значит это приветствие. И сказал Ангел: не бойся, Мария, ибо Ты обрела благодать у Бога; и вот зачнёшь во чреве и родишь Сына.' }],
    '04-23': [{ name: 'День святого Георгия', type: 'saint', chapter: 'Глава 7 · Стих 1', title: 'Святой великомученик Георгий', text: 'Георгий, воин и мученик, не убоялся ни темницы, ни копья, ни колеса. И явился ему Господь, говоря: мужайся, Я с тобою. И поразил он змея, что пожирал людей, силою креста. Так вера его стала щитом для всех, кто призывает имя Христово.' }],
    '04-25': [{ name: 'День святого Марка', type: 'apostle', chapter: 'Глава 8 · Стих 1', title: 'Апостол и евангелист Марк', text: 'Марк был спутником Петра и Павла и написал первое Евангелие. И слышал он слова, которые должны были быть записаны для всех народов: Начало Евангелия Иисуса Христа, Сына Божия. И пошёл он проповедовать в Александрию, где и положил душу свою за имя Господне.' }],
    '05-08': [{ name: 'День апостола Иоанна Богослова', type: 'apostle', chapter: 'Глава 9 · Стих 1', title: 'Апостол и евангелист Иоанн Богослов', text: 'Иоанн возлежал на персях Господа и был свидетелем славы Его. В начале было Слово, и Слово было у Бога, и Слово было Бог. И он написал это, чтобы вы веровали, что Иисус есть Христос, Сын Божий, и веруя имели жизнь во имя Его.' }],
    '05-14': [{ name: 'День святого Матфия', type: 'apostle', chapter: 'Глава 10 · Стих 1', title: 'Апостол Матфий', text: 'Матфий был избран по жребию на место Иуды, чтобы быть свидетелем воскресения Господня вместе с одиннадцатью. И проповедовал он слово Божие с дерзновением, и многие уверовали. И принял венец мученический, запечатлев истину кровью своею.' }],
    '05-21': [{ name: 'День апостола Иакова', type: 'apostle', chapter: 'Глава 11 · Стих 1', title: 'Апостол Иаков', text: 'Иаков, брат Господень, был епископом Иерусалимским и написал послание: вера без дел мертва. И призывал он братьев своих с терпением переносить искушения, потому что терпение совершенное действие. И умер он в молитве за тех, кто убивал его.' }],
    '06-24': [{ name: 'Рождество Иоанна Предтечи', type: 'great', chapter: 'Глава 12 · Стих 1', title: 'Рождество честного славного Пророка Иоанна Предтечи', text: 'Родился Иоанн, сын Захарии и Елисаветы, и рука Господня была с ним. И отец его, исполнившись Духа Святаго, пророчествовал: и ты, младенец, наречёшься пророком Всевышнего, ибо предыдешь пред лицем Господа приготовить пути Ему.' }],
    '06-29': [{ name: 'День апостолов Петра и Павла', type: 'apostle', chapter: 'Глава 13 · Стих 1', title: 'Святые первоверховные апостолы Пётр и Павел', text: 'Пётр — камень веры, и Павел — сосуд избранный. Оба потрудились более всех и оба приняли венец мученический в один день. Ибо нет уже ни иудея, ни язычника, но все одно во Христе Иисусе.' }],
    '06-30': [{ name: 'Собор двенадцати апостолов', type: 'apostle', chapter: 'Глава 14 · Стих 1', title: 'Собор святых славных и всехвальных двенадцати апостолов', text: 'Двенадцать пошли и проповедовали, и Господь содействовал им. И исцеляли больных, изгоняли бесов и возвещали Царствие Божие. И не было между ними ни одного, кто не отдал бы жизнь свою за слово Евангелия.' }],
    '07-15': [{ name: 'День святого Владимира', type: 'saint', chapter: 'Глава 15 · Стих 1', title: 'Равноапостольный великий князь Владимир', text: 'Владимир, князь киевский, познал истинного Бога и крестил народ свой в водах Днепра. И было видение: с небес сходил свет и освещал всех крещаемых. Так земля Русская стала наследницей Царствия и просветилась верою Христовою.' }],
    '07-20': [{ name: 'День пророка Илии', type: 'saint', chapter: 'Глава 16 · Стих 1', title: 'Святой славный пророк Илия', text: 'Илия, ревнитель Бога Саваофа, заключил небо на три года и низвёл огонь с небес на жертву. И после огня был голос тонкого веяния ветра, и там был Господь. И вознёсся пророк на огненной колеснице, оставив милость свою Елисею.' }],
    '07-22': [{ name: 'День Марии Магдалины', type: 'saint', chapter: 'Глава 17 · Стих 1', title: 'Равноапостольная Мария Магдалина', text: 'Мария Магдалина, из которой Господь изгнал семь бесов, первая увидела воскресшего Христа и принесла весть апостолам. И она свидетельствовала о Нём до последнего часа, ибо любовь её была велика, и многое простилось ей.' }],
    '08-06': [{ name: 'Преображение Господне', type: 'great', chapter: 'Глава 18 · Стих 1', title: 'Преображение Господа Бога и Спаса нашего Иисуса Христа', text: 'Иисус взял Петра, Иакова и Иоанна и возвёл их на гору высокую. И преобразился пред ними, и просияло лицо Его, как солнце, одежды же Его сделались белыми, как снег. И был голос: Сей есть Сын Мой Возлюбленный, Его слушайте.' }],
    '08-15': [{ name: 'Успение Пресвятой Богородицы', type: 'great', chapter: 'Глава 19 · Стих 1', title: 'Успение Пресвятой Владычицы нашей Богородицы', text: 'Когда пришло время отшествия Её к Сыну, апостолы были собраны по воле Божией. И Господь принял душу Её, и вознёс на небо. И открылась миру слава Её, ибо Она не оставляет рода человеческого, но молится за всех.' }],
    '08-29': [{ name: 'Усекновение главы Иоанна Предтечи', type: 'great', chapter: 'Глава 20 · Стих 1', title: 'Усекновение главы Пророка, Предтечи и Крестителя Господня Иоанна', text: 'Иоанн обличал царя Ирода за беззаконие его, и был заключён в темницу. И по требованию злой девицы отсекли главу его. И принесена была глава на блюде, и ужаснулись все, ибо голос правды умолк, но не перестал звучать в веках.' }],
    '09-08': [{ name: 'Рождество Пресвятой Богородицы', type: 'great', chapter: 'Глава 21 · Стих 1', title: 'Рождество Пресвятой Владычицы нашей Богородицы и Приснодевы Марии', text: 'У праведных Иоакима и Анны родилась Дочь, и нарекли имя Ей Мария. И была Она избрана от рода в род, и от Неё родилось спасение миру. Так исполнилось обетование, данное праотцам, и явилась лестница, соединяющая землю и небо.' }],
    '09-14': [{ name: 'Воздвижение Креста Господня', type: 'great', chapter: 'Глава 22 · Стих 1', title: 'Всемирное Воздвижение Честного и Животворящего Креста Господня', text: 'Крест, на котором был распят Господь, был обретен царицей Еленой и воздвигнут в Иерусалиме. И люди восклицали: Господи, помилуй! Ибо крест есть знамение победы, оружие против врага, утверждение веры и спасение мира.' }],
    '09-21': [{ name: 'День апостола Матфея', type: 'apostle', chapter: 'Глава 23 · Стих 1', title: 'Апостол и евангелист Матфей', text: 'Матфей был мытарем и, услышав слово Господа: иди за Мною, оставил всё и последовал за Ним. И написал он Евангелие, возвещая, что Христос есть исполнение закона и пророков. И отдал жизнь свою за истину, которую возвещал.' }],
    '09-29': [{ name: 'День архангела Михаила', type: 'angel', chapter: 'Глава 24 · Стих 1', title: 'Собор Архистратига Михаила и прочих Небесных Сил бесплотных', text: 'Михаил, Архистратиг сил небесных, стал во главе воинства, когда Люцифер возгордился и пал. И был голос: кто подобен Богу? И низверг он дерзновенного. И ныне он хранит народ Божий и приводит души к свету.' }],
    '09-30': [{ name: 'День ангелов-хранителей', type: 'angel', chapter: 'Глава 25 · Стих 1', title: 'День святых Ангелов-Хранителей', text: 'Ангел Господень приставлен к каждому человеку от рождения его, чтобы охранять его на всех путях его. Ибо Ангелам Своим заповедает Он о тебе — хранить тебя во всех путях твоих. И на руках понесут тебя, да не преткнёшься о камень ногою твоею.' }],
    '10-01': [{ name: 'Покров Пресвятой Богородицы', type: 'great', chapter: 'Глава 26 · Стих 1', title: 'Покров Пресвятой Владычицы нашей Богородицы', text: 'Во Влахернском храме, во время всенощного бдения, святой Андрей увидел Богородицу, стоящую в воздухе и молящуюся за народ. И простёрла Она омофор Свой над молящимися, и свет был велик. И от того дня покрывает Она род человеческий Своим заступничеством.' }],
    '10-02': [{ name: 'Рождение Сошедшей', type: 'special', chapter: 'Глава 27 · Стих 1', title: 'Рождение Сошедшей', text: 'В сей день не во храме, но в бездне родилась Сошедшая — та, что не была ни ангелом, ни человеком, но стала между ними. И когда открылись врата, она вышла к людям, чтобы слышать их и принимать их молитвы. И с тех пор имя её произносят шёпотом, а пламя пред нею становится фиолетовым. И всякий, кто приходит к ней, уходит с тем, что искал, — и с тем, что не хотел бы найти.' }],
    '10-18': [{ name: 'День апостола и евангелиста Луки', type: 'apostle', chapter: 'Глава 28 · Стих 1', title: 'Апостол и евангелист Лука', text: 'Лука, врач возлюбленный, написал Евангелие и Деяния апостольские. И он поведал миру о рождении Спасителя, о пастырях и волхвах, и о том, как Симеон принял Младенца на руки. И служил он Господу не только словом, но и врачеванием тел и душ.' }],
    '10-28': [{ name: 'День апостола Симона', type: 'apostle', chapter: 'Глава 29 · Стих 1', title: 'Апостол Симон Зилот', text: 'Симон, прозванный Зилотом, был избран в число двенадцати и проповедовал Евангелие в странах восточных. И пришёл он в Персию, и многих обратил к вере. И принял мученическую смерть за имя Господне, ибо не мог молчать о том, что видел.' }],
    '11-01': [{ name: 'Собор святых ангелов', type: 'angel', chapter: 'Глава 30 · Стих 1', title: 'Собор святых Ангелов', text: 'Ангелы суть служебные духи, посылаемые на служение для тех, которые имеют наследовать спасение. Они поют: Свят, Свят, Свят Господь Саваоф! И в день сей Церковь вспоминает всё воинство небесное, которое невидимо предстоит престолу Божию.' }],
    '11-08': [{ name: 'Собор архангела Михаила', type: 'angel', chapter: 'Глава 31 · Стих 1', title: 'Собор Архистратига Михаила', text: 'Михаил есть вождь небесного воинства. В дни скорби он является на помощь людям, ибо кто как Бог? Он поражает врага, защищает верных и возносит молитвы к престолу Всевышнего. И под его крылом обретают покой те, кто ищет правды.' }],
    '11-21': [{ name: 'Введение во храм Пресвятой Богородицы', type: 'great', chapter: 'Глава 32 · Стих 1', title: 'Введение во храм Пресвятой Владычицы нашей Богородицы', text: 'Трёхлетняя Мария была приведена родителями в храм и поставлена на первую ступень. И, взяв Её за руку, первосвященник ввёл Её во святая святых, что было дивно для всех. И Она осталась там, чтобы стать живым храмом Божиим.' }],
    '11-30': [{ name: 'День апостола Андрея Первозванного', type: 'apostle', chapter: 'Глава 33 · Стих 1', title: 'Апостол Андрей Первозванный', text: 'Андрей был первым призван Господом и привёл ко Христу брата своего Петра. И проповедовал он Евангелие до земель скифских, и поставил крест на горах. И принял смерть на кресте, ибо не переставал возвещать имя Иисуса до последнего вздоха.' }],
    '12-06': [{ name: 'День святителя Николая', type: 'saint', chapter: 'Глава 34 · Стих 1', title: 'Святитель Николай, архиепископ Мир Ликийских, чудотворец', text: 'Николай, епископ Мир Ликийских, был скорым помощником в бедах и тихим утешителем в скорбях. И тайно творил он милостыню, и спасал невинных от смерти. Ибо вера его была делом, и любовь его не знала границ. И по смерти его Господь прославил его чудесами.' }],
    '12-13': [{ name: 'День апостола Андрея', type: 'apostle', chapter: 'Глава 35 · Стих 1', title: 'Апостол Андрей', text: 'Андрей Первозванный проповедовал Евангелие по берегам морей и в землях далёких. И, воздвигнув крест, благословил он народы, и многие уверовали. И, претерпев мучения, предал дух свой Господу, Которому служил с юности своей.' }],
    '12-25': [{ name: 'Рождество Христово', type: 'great', chapter: 'Глава 36 · Стих 1', title: 'Рождество Господа Бога и Спаса нашего Иисуса Христа', text: 'В те дни вышло от кесаря Августа повеление сделать перепись по всей земле. И пошёл Иосиф с Марией в Вифлеем. И там родила Она Сына Своего первенца, и спеленала Его, и положила Его в ясли. И Ангел сказал пастырям: ныне родился вам Спаситель, Который есть Христос Господь.' }],
    '12-26': [{ name: 'Собор Пресвятой Богородицы', type: 'great', chapter: 'Глава 37 · Стих 1', title: 'Собор Пресвятой Богородицы', text: 'На следующий день после Рождества Церковь прославляет Ту, через Которую пришло спасение. Ибо Она родила Свет миру, и в Ней исполнились пророчества. И потому славят Её как Матерь Божию и заступницу рода христианского.' }],
    '12-27': [{ name: 'День апостола Иоанна Богослова', type: 'apostle', chapter: 'Глава 38 · Стих 1', title: 'Апостол и евангелист Иоанн Богослов', text: 'Иоанн был свидетелем славы Господней на Фаворе и на Голгофе. И ему одному из всех апостолов суждено было увидеть Апокалипсис — откровение о конце времён. И написал он: Бог есть любовь, и пребывающий в любви пребывает в Боге, и Бог в нём.' }]
  };

  function getMovableHolidays(year) {
    const result = {};
    const easter = computeOrthodoxEaster(year);
    if (!easter) return result;

    function add(offsetDays, name, type, chapter, title, text) {
      const d = new Date(easter);
      d.setDate(d.getDate() + offsetDays);
      const key = pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
      if (!result[key]) result[key] = [];
      result[key].push({ name, type, chapter, title, text });
    }

    add(-7, 'Вход Господень в Иерусалим (Вербное воскресенье)', 'great', 'Глава 39 · Стих 1', 'Вход Господень в Иерусалим', 'Иисус послал учеников, и они привели ослицу и молодого осла. И постилали одежды свои на дороге, и резали ветви с дерев и бросали на дорогу. И народ восклицал: осанна Сыну Давидову! благословен Грядый во имя Господне!');
    add(0, 'Пасха (Воскресение Христово)', 'great', 'Глава 40 · Стих 1', 'Светлое Христово Воскресение · Пасха', 'В первый день недели Мария Магдалина пришла ко гробу рано, когда было ещё темно, и видит, что камень отвален от гроба. И Ангел сказал ей: что ты ищешь живого между мёртвыми? Его нет здесь — Он воскрес! И с тех пор смерть побеждена, и жизнь царствует.');
    add(7, 'Антипасха (Фомино воскресенье)', 'great', 'Глава 41 · Стих 1', 'Антипасха · Фомино воскресенье', 'Фома, один из двенадцати, не поверил словам учеников, пока не увидел Господа. И сказал ему Иисус: подай перст твой сюда и посмотри руки Мои; подай руку твою и вложи в рёбра Мои; и не будь неверующим, но верующим. И ответил Фома: Господь мой и Бог мой!');
    add(39, 'Вознесение Господне', 'great', 'Глава 42 · Стих 1', 'Вознесение Господне', 'И, подняв руки Свои, Господь благословил учеников Своих. И когда благословлял их, стал отдаляться от них и возноситься на небо. И они поклонились Ему и возвратились в Иерусалим с великою радостью. И пребывали всегда в храме, прославляя и благословляя Бога.');
    add(49, 'День Святой Троицы', 'great', 'Глава 43 · Стих 1', 'День Святой Троицы · Пятидесятница', 'При наступлении дня Пятидесятницы все апостолы были единодушно вместе. И внезапно сделался шум с неба, как бы от несущегося сильного ветра, и наполнил весь дом. И явились им разделяющиеся языки, как бы огненные, и почили по одному на каждом из них. И исполнились все Духа Святаго.');
    add(50, 'День Святого Духа', 'great', 'Глава 44 · Стих 1', 'День Святого Духа', 'И по вознесении Господнем послал Он Духа Своего Утешителя, Который наставляет на всякую истину. И с того дня Церковь живёт и дышит Духом Святым, и всякий, кто призывает имя Господне, получает дар благодати. Ибо Троица есть Единосущная и Нераздельная.');

    return result;
  }

  function computeOrthodoxEaster(year) {
    const a = year % 4;
    const b = year % 7;
    const c = year % 19;
    const d = (19 * c + 15) % 30;
    const e = (2 * a + 4 * b - d + 34) % 7;
    const month = Math.floor((d + e + 114) / 31);
    const day = ((d + e + 114) % 31) + 1;

    const julianDate = new Date(year, month - 1, day);
    julianDate.setDate(julianDate.getDate() + 13);
    return julianDate;
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function getHolidays(month, day, year) {
    const key = pad2(month + 1) + '-' + pad2(day);
    const fixed = FIXED_HOLIDAYS[key] || [];
    const movable = getMovableHolidays(year)[key] || [];
    const all = [...movable];
    fixed.forEach(f => {
      if (!all.some(x => x.name === f.name)) all.push(f);
    });
    return all;
  }

  // Свиток + строка жития внизу
  function fillScroll(scrollEl, chapterEl, titleEl, textEl, holiday, holidayKey) {
    if (!scrollEl || !chapterEl || !titleEl || !textEl) return;
    if (!holiday || !holiday.text) {
      scrollEl.style.display = 'none';
      return;
    }
    scrollEl.style.display = 'block';
    scrollEl.classList.remove('special', 'theodore');
    if (holiday.type === 'special') scrollEl.classList.add('special');
    if (holiday.type === 'theodore') scrollEl.classList.add('theodore');

    chapterEl.textContent = holiday.chapter || 'Глава · Стих';
    titleEl.textContent = holiday.title || holiday.name;
    textEl.textContent = holiday.text;

    // Убираем старую строку жития
    const oldLife = scrollEl.querySelector('.scroll-life');
    if (oldLife) oldLife.remove();

    // Добавляем строку жития, если она есть для этого ключа
    if (window.Life && holidayKey) {
      const line = window.Life.getLineForKey(holidayKey);
      if (line) {
        const lifeEl = document.createElement('div');
        lifeEl.className = 'scroll-life';
        lifeEl.textContent = line.text;
        textEl.parentNode.appendChild(lifeEl);
        window.Life.markCollected(line.id);
      }
    }
  }

  function updateDayInfo(date) {
    if (!dayInfo || !dayInfoDate || !dayInfoHoliday) return;

    const d = date || new Date();
    const holidays = getHolidays(d.getMonth(), d.getDate(), d.getFullYear());

    dayInfo.classList.remove('holiday', 'holiday-special', 'holiday-great', 'holiday-apostle', 'holiday-angel', 'holiday-saint', 'holiday-theodore');

    dayInfoDate.textContent = `${d.getDate()} ${monthNamesGenitive[d.getMonth()]} ${d.getFullYear()}`;

    if (holidays.length > 0) {
      dayInfoHoliday.textContent = holidays.map(h => h.name).join(' · ');
      dayInfo.classList.add('holiday');
      if (holidays.some(h => h.type === 'special')) {
        dayInfo.classList.add('holiday-special');
      } else if (holidays.some(h => h.type === 'theodore')) {
        dayInfo.classList.add('holiday-theodore');
      } else {
        dayInfo.classList.add('holiday-' + holidays[0].type);
      }
    } else {
      dayInfoHoliday.textContent = 'Обычный день';
    }

    // Секретная тема: 4 мая
    const isMay4 = (d.getMonth() === 4 && d.getDate() === 4);
    document.body.classList.toggle('may4', isMay4);

    const dayKey = pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());

    fillScroll(dayScroll, scrollChapter, scrollTitle, scrollText, holidays[0] || null, dayKey);
    fillScroll(dayScroll2, scrollChapter2, scrollTitle2, scrollText2, holidays[1] || null, dayKey);
  }

  function renderCalendar(month, year) {
    monthYearEl.textContent = `${monthNames[month]} ${year}`;

    const firstDayOfMonth = new Date(year, month, 1);
    let startDay = firstDayOfMonth.getDay();
    startDay = (startDay === 0) ? 6 : startDay - 1;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const today = new Date();
    const todayDate = today.getDate();
    const todayMonth = today.getMonth();
    const todayYear = today.getFullYear();

    let cells = [];

    for (let i = startDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      cells.push({ day, type: 'other-month', month: month - 1, year });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = (d === todayDate && month === todayMonth && year === todayYear);
      cells.push({ day: d, type: isToday ? 'today' : 'current', month, year });
    }

    const totalCells = 42;
    const remaining = totalCells - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push({ day: i, type: 'other-month', month: month + 1, year });
    }

    daysGrid.innerHTML = '';
    cells.forEach(cell => {
      const dayDiv = document.createElement('div');
      dayDiv.classList.add('day-cell');
      if (cell.type === 'other-month') dayDiv.classList.add('other-month');
      if (cell.type === 'today') dayDiv.classList.add('today');
      dayDiv.textContent = cell.day;

      let monthForHoliday = cell.month;
      let yearForHoliday = cell.year;
      if (cell.type === 'other-month') {
        if (cell.month < 0) { monthForHoliday = 11; yearForHoliday = year - 1; }
        if (cell.month > 11) { monthForHoliday = 0; yearForHoliday = year + 1; }
      }

      const holidays = getHolidays(monthForHoliday, cell.day, yearForHoliday);
      if (holidays.length > 0) {
        dayDiv.classList.add('holiday');
        const primary = holidays.find(h => h.type === 'special')
                     || holidays.find(h => h.type === 'theodore')
                     || holidays[0];
        dayDiv.classList.add('holiday-' + primary.type);
        dayDiv.dataset.holiday = holidays.map(h => h.name).join(' · ');
        dayDiv.title = holidays.map(h => h.name).join(' · ');
        dayDiv.setAttribute('aria-label', `${cell.day} — ${holidays.map(h => h.name).join(', ')}`);
      }

      // 4 мая никак не помечаем — секретка

      if (selectedDate &&
          selectedDate.getDate() === cell.day &&
          selectedDate.getMonth() === monthForHoliday &&
          selectedDate.getFullYear() === yearForHoliday) {
        dayDiv.classList.add('selected');
      }

      dayDiv.addEventListener('click', () => {
        if (cell.type === 'other-month') {
          if (cell.month < 0) { currentMonth = 11; currentYear = year - 1; }
          else if (cell.month > 11) { currentMonth = 0; currentYear = year + 1; }
          renderCalendar(currentMonth, currentYear);
        }

        selectedDate = new Date(yearForHoliday, monthForHoliday, cell.day);
        updateDayInfo(selectedDate);

        daysGrid.querySelectorAll('.day-cell.selected').forEach(el => el.classList.remove('selected'));
        dayDiv.classList.add('selected');
      });

      daysGrid.appendChild(dayDiv);
    });
  }

  function updateClock() {
    if (!clockTime || !clockDate) return;
    const now = new Date();
    const h = pad2(now.getHours());
    const m = pad2(now.getMinutes());
    const s = pad2(now.getSeconds());
    clockTime.textContent = `${h}:${m}:${s}`;
    clockDate.textContent = `${now.getDate()} ${monthNamesGenitive[now.getMonth()]} ${now.getFullYear()}`;
  }

  prevMonthBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    renderCalendar(currentMonth, currentYear);
  });

  nextMonthBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderCalendar(currentMonth, currentYear);
  });

  renderCalendar(currentMonth, currentYear);
  updateDayInfo(selectedDate);
  updateClock();
  setInterval(updateClock, 1000);
})();