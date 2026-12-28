/* Дані інструмента: способи, символи, кольори, негода.
   Тут можна змінювати написи — код чіпати не потрібно. Поле id не змінюйте. */
window.DATA = {
  maxClumps: 12,

  // Три грядки = три квітки = три види способів
  beds: [
    {
      id: 'body', title: 'Тілом', flower: 'dandelion', flowerName: 'кульбаба',
      forms: ['кульбаба', 'кульбаби', 'кульбаб'],
      methods: [
        { id: 'candle', text: 'Свічка' },
        { id: 'stones', text: 'Камінці' },
        { id: 'shake', text: 'Струсити хвилю' },
        { id: 'hug', text: 'Обійняти себе' }
      ]
    },
    {
      id: 'words', title: 'Словами', flower: 'bell', flowerName: 'дзвіночок',
      forms: ['дзвіночок', 'дзвіночки', 'дзвіночків'],
      methods: [
        { id: 'feel', text: '«Я відчуваю… Я хочу…»' },
        { id: 'detour', text: 'Об’їзд «А\u00a0можна…?»' },
        { id: 'adult', text: 'Покликати дорослого' },
        { id: 'cope', text: '«Я впораюсь»' }
      ]
    },
    {
      id: 'mind', title: 'Уявою', flower: 'sunflower', flowerName: 'соняшник',
      forms: ['соняшник', 'соняшники', 'соняшників'],
      methods: [
        { id: 'place', text: 'Безпечне місце' },
        { id: 'cloud', text: 'Думка-хмаринка' },
        { id: 'hero', text: 'Улюблений герой' },
        { id: 'stars', text: '10 зірочок' }
      ]
    }
  ],

  // Негода = емоції
  weather: [
    { id: 'storm', name: 'Гроза', feel: 'злюся', when: 'коли злюся' },
    { id: 'rain', name: 'Злива', feel: 'сумно', when: 'коли сумно' },
    { id: 'wind', name: 'Вітрюган', feel: 'хвилююся', when: 'коли хвилююся' },
    { id: 'fog', name: 'Туман', feel: 'страшно', when: 'коли страшно' }
  ],

  // Символи клумб (дитина обирає сама)
  symbols: [
    { id: 'sun', name: 'сонечко' }, { id: 'star', name: 'зірка' },
    { id: 'heart', name: 'сердечко' }, { id: 'moon', name: 'місяць' },
    { id: 'leaf', name: 'листочок' }, { id: 'rainbow', name: 'веселка' },
    { id: 'butterfly', name: 'метелик' }, { id: 'cloud', name: 'хмаринка' },
    { id: 'bolt', name: 'блискавка' }, { id: 'snail', name: 'равлик' },
    { id: 'snow', name: 'сніжинка' }, { id: 'crown', name: 'корона' }
  ],

  // Кольори табличок
  colors: [
    { id: 'yellow', name: 'жовтий', hex: '#FFD43F' },
    { id: 'blue', name: 'блакитний', hex: '#42A5FF' },
    { id: 'green', name: 'зелений', hex: '#33D6A0' },
    { id: 'coral', name: 'кораловий', hex: '#FF7A5E' },
    { id: 'violet', name: 'фіолетовий', hex: '#8A6FE0' },
    { id: 'white', name: 'білий', hex: '#FFFDF7' }
  ]
};
