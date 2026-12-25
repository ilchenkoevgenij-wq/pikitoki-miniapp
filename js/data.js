// Конфигурация и данные Pikitoki Mini App
window.PIKITOKI_CONFIG = {
  channelUsername: "channel_pikitoki",
  channelUrl: "https://max.ru/channel_pikitoki",
  maxChannelUrl: "https://max.ru/channel_pikitoki",
  subCheckApiUrl: "",
};

window.PIKITOKI_DATA = {
  // Каталог игр (главная плитка — 8 игр!)
  games: [
    {
      id: "tap",
      title: "Кто как говорит?",
      desc: "Нажималка · 30 карточек: ферма, дикие, птички, транспорт и зима",
      badge: "Хит",
      img: "media/animals/cow.jpg",
      bg: "#FFF0DC",
      wide: true,
    },
    {
      id: "flashlight",
      title: "Светим фонариком!",
      desc: "Води пальцем в темноте — найди всех зимних зверят",
      badge: "Вау",
      img: "media/winter/fox.jpg",
      bg: "#E6E8FF",
      wide: true,
    },
    {
      id: "quiz",
      title: "Угадай звук",
      desc: "Послушай и найди, кто это",
      badge: "Игра",
      img: "media/transport/tractor.jpg",
      bg: "#E8F4FF",
      wide: false,
    },
    {
      id: "babies",
      title: "Чей малыш?",
      desc: "Найди маму и малыша · 8 пар",
      badge: "8 пар",
      img: "media/babies/calf.jpg",
      bg: "#EAF9EE",
      wide: false,
    },
    {
      id: "shadow",
      title: "Угадай по тени",
      desc: "Чей это силуэт? 10 загадок",
      badge: "Новое",
      img: "media/shadows/tractor.png?v=3",
      bg: "#F6EFE7",
      wide: false,
    },
    {
      id: "memory",
      title: "Найди пару",
      desc: "Мемори 2×2 и 2×3",
      badge: "Новое",
      img: "media/animals/horse.jpg",
      bg: "#FFF2E6",
      wide: false,
    },
    {
      id: "opposites",
      title: "Противоположности",
      desc: "Большой–маленький, холодный–тёплый",
      badge: "Новое",
      img: "media/opposites/warm.jpg?v=3",
      bg: "#FFF7DB",
      wide: false,
    },
    {
      id: "nightlight",
      title: "Ночник-снежинки",
      desc: "Спокойная игра перед сном ✨",
      badge: "Сон",
      img: "media/winter/snowman.jpg",
      bg: "#E9ECFF",
      wide: false,
    },
  ],

  packs: [
    {
      id: "animals",
      title: "Ферма",
      emoji: "🐾",
      locked: false,
      items: [
        { id: "cow", name: "Корова", sound: "Му-у!", phrase: "Корова мычит: му-у!", img: "media/animals/cow.jpg", audio: "media/audio/cow.mp3", bg: "#FFF2DC" },
        { id: "horse", name: "Лошадка", sound: "И-го-го!", phrase: "Лошадка ржёт: и-го-го!", img: "media/animals/horse.jpg", audio: "media/audio/horse.mp3", bg: "#FFEAD5" },
        { id: "sheep", name: "Овечка", sound: "Бе-е!", phrase: "Овечка блеет: бе-е!", img: "media/animals/sheep.jpg", audio: "media/audio/sheep.mp3", bg: "#EAF7FF" },
        { id: "hen", name: "Курочка", sound: "Ко-ко-ко!", phrase: "Курочка кудахчет: ко-ко-ко!", img: "media/animals/hen.jpg", audio: "media/audio/hen.mp3", bg: "#FFF5D6" },
        { id: "mouse", name: "Мышка", sound: "Пи-пи!", phrase: "Мышка пищит: пи-пи-пи!", img: "media/animals/mouse.jpg", audio: "media/audio/mouse.mp3", bg: "#F3ECFF" },
        { id: "bee", name: "Пчёлка", sound: "Ж-ж-ж!", phrase: "Пчёлка жужжит: ж-ж-ж!", img: "media/animals/bee.jpg", audio: "media/audio/bee.mp3", bg: "#FFF9CC" },
      ],
    },
    {
      id: "wild",
      title: "Дикие",
      emoji: "🦁",
      locked: false,
      items: [
        { id: "bear", name: "Мишка", sound: "Р-р-р!", phrase: "Мишка рычит: р-р-р!", img: "media/wild/bear.jpg", audio: "media/audio/bear.mp3", bg: "#FFEEDF" },
        { id: "lioness", name: "Львица", sound: "Ар-р-р!", phrase: "Львица рычит: ар-р-р!", img: "media/wild/lioness.jpg", audio: "media/audio/lioness.mp3?v=2", bg: "#FFF4D6" },
        { id: "tiger", name: "Тигрёнок", sound: "Р-р-р!", phrase: "Тигрёнок рычит: р-р-р!", img: "media/wild/tiger.jpg", audio: "media/audio/tiger.mp3?v=2", bg: "#FFE8D6" },
        { id: "elephant", name: "Слон", sound: "Ту-у-у!", phrase: "Слон трубит: ту-у-у!", img: "media/wild/elephant.jpg", audio: "media/audio/elephant.mp3", bg: "#EAF3FF" },
        { id: "wolf", name: "Волк", sound: "У-у-у!", phrase: "Волк воет: у-у-у!", img: "media/wild/wolf.jpg", audio: "media/audio/wolf.mp3", bg: "#EFEFFF" },
        { id: "fox_w", name: "Лисичка", sound: "Тяф-тяф!", phrase: "Лисичка тявкает: тяф-тяф!", img: "media/wild/fox.jpg", audio: "media/audio/fox.mp3", bg: "#FFEDE0" },
        { id: "croc", name: "Крокодил", sound: "Клац-клац!", phrase: "Крокодил щёлкает: клац-клац!", img: "media/wild/croc.jpg", audio: "media/audio/croc.mp3", bg: "#E7F9EC" },
        { id: "hedge_w", name: "Ёжик", sound: "Фыр-фыр!", phrase: "Ёжик фыркает: фыр-фыр!", img: "media/wild/hedgehog.jpg", audio: "media/audio/hedgehog.mp3", bg: "#F4F1FF" },
      ],
    },
    {
      id: "cute",
      title: "Птички",
      emoji: "🐿️",
      locked: false,
      items: [
        { id: "squirrel", name: "Белочка", sound: "Цок-цок!", phrase: "Белочка цокает: цок-цок!", img: "media/cute/squirrel.jpg", audio: "media/audio/squirrel.mp3", bg: "#FFEDE0" },
        { id: "sparrow", name: "Воробушек", sound: "Чик-чирик!", phrase: "Воробушек чирикает: чик-чирик!", img: "media/cute/sparrow.jpg", audio: "media/audio/sparrow.mp3", bg: "#EAF6FF" },
        { id: "pigeon", name: "Голубь", sound: "Гуль-гуль!", phrase: "Голубь воркует: гуль-гуль!", img: "media/cute/pigeon.jpg", audio: "media/audio/pigeon.mp3", bg: "#EEF3FF" },
        { id: "hamster", name: "Хомячок", sound: "Хрум-хрум!", phrase: "Хомячок хрумкает: хрум-хрум!", img: "media/cute/hamster.jpg", audio: "media/audio/hamster.mp3", bg: "#FFF4DC" },
        { id: "fish", name: "Рыбка", sound: "Буль-буль!", phrase: "Рыбка пускает пузырьки: буль-буль!", img: "media/cute/fish.jpg", audio: "media/audio/fish.mp3", bg: "#E6F8FF" },
        { id: "chick", name: "Цыплёнок", sound: "Пи-пи-пи!", phrase: "Цыплёнок пищит: пи-пи-пи!", img: "media/cute/chick.jpg", audio: "media/audio/chick.mp3", bg: "#FFF9D6" },
      ],
    },
    {
      id: "transport",
      title: "Транспорт",
      emoji: "🚜",
      locked: true,
      items: [
        { id: "car", name: "Машинка", sound: "Би-би!", phrase: "Машинка сигналит: би-би!", img: "media/transport/car.jpg", audio: "media/audio/car.mp3", bg: "#E6F3FF" },
        { id: "train", name: "Паровозик", sound: "Чух-чух!", phrase: "Паровозик едет: чух-чух!", img: "media/transport/train.jpg", audio: "media/audio/train.mp3", bg: "#E9F8EE" },
        { id: "tractor", name: "Трактор", sound: "Трр-трр!", phrase: "Трактор тарахтит: трр-трр!", img: "media/transport/tractor.jpg", audio: "media/audio/tractor.mp3", bg: "#FFF3D9" },
        { id: "firetruck", name: "Пожарная", sound: "Уи-уи!", phrase: "Пожарная машина: уи-уи!", img: "media/transport/firetruck.jpg", audio: "media/audio/firetruck.mp3", bg: "#FFE8E8" },
        { id: "plane", name: "Самолётик", sound: "У-у-у!", phrase: "Самолётик летит: у-у-у!", img: "media/transport/plane.jpg", audio: "media/audio/plane.mp3", bg: "#E8F4FF" },
      ],
    },
    {
      id: "winter",
      title: "Зима",
      emoji: "❄️",
      locked: true,
      items: [
        { id: "fox", name: "Лисичка", sound: "Тяф-тяф!", phrase: "Лисичка тявкает: тяф-тяф!", img: "media/winter/fox.jpg", audio: "media/audio/fox.mp3", bg: "#FFEEDF" },
        { id: "hedgehog", name: "Ёжик", sound: "Фыр-фыр!", phrase: "Ёжик фыркает: фыр-фыр!", img: "media/winter/hedgehog.jpg", audio: "media/audio/hedgehog.mp3", bg: "#EAF4FF" },
        { id: "owl", name: "Совёнок", sound: "Уху-уху!", phrase: "Совёнок ухает: уху-уху!", img: "media/winter/owl.jpg", audio: "media/audio/owl.mp3?v=2", bg: "#ECEBFF" },
        { id: "polar_bear", name: "Белый мишка", sound: "Р-р-р!", phrase: "Белый мишка рычит: р-р-р!", img: "media/winter/polar_bear.jpg", audio: "media/audio/polar_bear.mp3", bg: "#E3F6FF" },
        { id: "snowman", name: "Снеговик", sound: "Хо-хо-хо!", phrase: "Снеговик смеётся: хо-хо-хо!", img: "media/winter/snowman.jpg", audio: "media/audio/snowman.mp3", bg: "#EEF7FF" },
      ],
    },
  ],

  // Игра «Чей малыш?»
  babyPacks: [
    {
      id: "babies_home",
      title: "Домашние",
      emoji: "🏡",
      locked: false,
      pairs: [
        { id: "cow", mama: "Корова", mamaGen: "Коровы", mamaImg: "media/animals/cow.jpg", baby: "Телёнок", babyImg: "media/babies/calf.jpg", phrase: "У коровы — телёнок!", audio: "media/audio/baby_cow.mp3", bg: "#FFF2DC" },
        { id: "horse", mama: "Лошадка", mamaGen: "Лошадки", mamaImg: "media/animals/horse.jpg", baby: "Жеребёнок", babyImg: "media/babies/foal.jpg", phrase: "У лошадки — жеребёнок!", audio: "media/audio/baby_horse.mp3", bg: "#FFEAD5" },
        { id: "sheep", mama: "Овечка", mamaGen: "Овечки", mamaImg: "media/animals/sheep.jpg", baby: "Ягнёнок", babyImg: "media/babies/lamb.jpg", phrase: "У овечки — ягнёнок!", audio: "media/audio/baby_sheep.mp3", bg: "#EAF7FF" },
        { id: "hen", mama: "Курочка", mamaGen: "Курочки", mamaImg: "media/animals/hen.jpg", baby: "Цыплёнок", babyImg: "media/babies/chick.jpg", phrase: "У курочки — цыплёнок!", audio: "media/audio/baby_hen.mp3", bg: "#FFF5D6" },
      ],
    },
    {
      id: "babies_wild",
      title: "Дикие",
      emoji: "🦁",
      locked: true,
      pairs: [
        { id: "bear", mama: "Медведица", mamaGen: "Медведицы", mamaImg: "media/wild/bear.jpg", baby: "Медвежонок", babyImg: "media/babies/bear_cub.jpg", phrase: "У медведицы — медвежонок!", audio: "media/audio/baby_bear.mp3", bg: "#FFEEDF" },
        { id: "wolf", mama: "Волчица", mamaGen: "Волчицы", mamaImg: "media/wild/wolf.jpg", baby: "Волчонок", babyImg: "media/babies/wolf_cub.jpg", phrase: "У волчицы — волчонок!", audio: "media/audio/baby_wolf.mp3", bg: "#EFEFFF" },
        { id: "lioness", mama: "Львица", mamaGen: "Львицы", mamaImg: "media/wild/lioness.jpg", baby: "Львёнок", babyImg: "media/babies/lion_cub.jpg", phrase: "У львицы — львёнок!", audio: "media/audio/baby_lioness.mp3", bg: "#FFF4D6" },
        { id: "elephant", mama: "Слониха", mamaGen: "Слонихи", mamaImg: "media/wild/elephant.jpg", baby: "Слонёнок", babyImg: "media/babies/elephant_baby.jpg", phrase: "У слонихи — слонёнок!", audio: "media/audio/baby_elephant.mp3", bg: "#EAF3FF" },
      ],
    },
  ],

  helpers: [
    { id: "fyrchik", name: "Ёжик Фырчик", task: "Убираем игрушки!", duration: "0:22", img: "media/helpers/fyrchik.png", audio: "media/helpers/01_fyrchik_toys.mp3", bg: "#FFF1E0" },
    { id: "plushka", name: "Енотик Плюшка", task: "Моем лапки!", duration: "0:25", img: "media/helpers/plushka.png", audio: "media/helpers/02_plushka_hands.mp3", bg: "#F4EBFF" },
    { id: "khrustik", name: "Зайчик Хрустик", task: "Чистим зубки!", duration: "0:24", img: "media/helpers/khrustik.png", audio: "media/helpers/03_khrustik_teeth.mp3", bg: "#E6F7FF" },
    { id: "toptop", name: "Динозаврик Топ-Топ", task: "Идём гулять!", duration: "0:24", img: "media/helpers/toptop.png", audio: "media/helpers/04_toptop_walk.mp3", bg: "#E9F9EE" },
  ],

  stories: [
    { id: "tishka", title: "Тишка и первый снег", meta: "5:35 · авторская сказка", emoji: "❄️", audio: "media/stories/tishka.mp3", url: "https://t.me/pikitokimusic/26" },
    { id: "kolobok", title: "Колобок с добрым концом", meta: "4:49 · без страшного финала", emoji: "🥯", audio: "media/stories/kolobok.mp3", url: "https://t.me/pikitokimusic/44" },
    { id: "rukavichka", title: "Рукавичка с добрым концом", meta: "4:52 · вместе теплее", emoji: "🧤", audio: "media/stories/rukavichka.mp3", url: "https://t.me/pikitokimusic/57" },
    { id: "zayushkina", title: "Заюшкина избушка", meta: "6:12 · доброе слово сильнее крика", emoji: "🏡", audio: "media/stories/zayushkina.mp3", url: "https://t.me/pikitokimusic/58" },
  ],

  pdfs: [
    { title: "Карточки «Как звучит транспорт?»", meta: "PDF · 6 страниц А4 · запуск речи", emoji: "🚜", url: "https://t.me/pikitokimusic/71" },
    { title: "Карточки «Кто как говорит?»", meta: "10 животных + стишки", emoji: "🐾", url: "https://t.me/pikitokimusic/33" },
    { title: "«Мир животных» — книга игр", meta: "PDF · 8 страниц А4", emoji: "📖", url: "https://t.me/pikitokimusic/45" },
    { title: "Зимние сенсорные игры", meta: "PDF · 8 игр дома", emoji: "⛄", url: "https://t.me/pikitokimusic/56" },
    { title: "15 карточек-болталок", meta: "PDF · чистоговорки для речи", emoji: "🗣️", url: "https://t.me/pikitokimusic/20" },
    { title: "Письмо Деду Морозу", meta: "PDF · 3 листа А4 (раскраска)", emoji: "🎅", url: "https://t.me/pikitokimusic/23" },
    { title: "Чек-лист готовности к горшку", meta: "PDF · памятка для родителей", emoji: "📋", url: "https://t.me/pikitokimusic/67" },
    { title: "Мультики и экраны до 5 лет", meta: "PDF · научная памятка A4", emoji: "📺", url: "https://t.me/pikitokimusic/69" },
  ],

  parentVideos: [
    {
      id: "potty",
      title: "Приучение к горшку: когда реально начинать?",
      duration: "2:05",
      summary: "5 признаков готовности, 3 частые ошибки и мягкий план старта без слёз по данным Pediatrics и AAP.",
      cover: "media/parents/potty.jpg",
      videoUrl: "https://t.me/pikitokimusic/66",
      pdfUrl: "https://t.me/pikitokimusic/67",
      pdfLabel: "Чек-лист PDF",
    },
    {
      id: "screens",
      title: "Мультики и экраны до 5 лет: что говорит наука",
      duration: "1:56",
      summary: "Почему дело не только в минутах у экрана, как выбрать безопасный темп мультиков и рекомендации ВОЗ / AAP.",
      cover: "media/parents/screens.jpg",
      videoUrl: "https://t.me/pikitokimusic/68",
      pdfUrl: "https://t.me/pikitokimusic/69",
      pdfLabel: "Памятка PDF",
    },
  ],

  streamings: [
    { name: "Яндекс Музыка", color: "#FFCC00", textColor: "#1F1F1F", url: "https://music.yandex.ru/artist/26414470" },
    { name: "VK Музыка", color: "#0077FF", textColor: "#FFFFFF", url: "https://vk.ru/artist/2327922649964104742" },
    { name: "Spotify", color: "#1DB954", textColor: "#FFFFFF", url: "https://open.spotify.com/artist/0rfcDxiAcAMvfEMWKQUmP1" },
    { name: "YouTube", color: "#FF0033", textColor: "#FFFFFF", url: "https://www.youtube.com/@Pikitokimusic" },
  ],

  sfx: {
    praises: ["media/audio/praise_1.mp3", "media/audio/praise_2.mp3", "media/audio/praise_3.mp3"],
    retry: "media/audio/retry.mp3",
    babyPrompt: "media/audio/baby_prompt.mp3",
  },
};
