/*
 * ============================================================
 *  НАСТРОЙКИ САЙТА — всё редактируется в этом одном файле
 * ============================================================
 */
window.SITE_CONFIG = {
  tutorName: 'Исмаил Кахраманов',

  // Адрес сайта после покупки домена (например: 'https://isakahram.ru', без слэша в конце).
  // Пока домена нет — оставьте пустым ''.
  siteUrl: '',

  // Номер счётчика Яндекс Метрики (число, например 98765432, или null — выключено).
  // Клики по Telegram / телефону / ВК / Профи.ру и отправки формы уходят в цели автоматически.
  ymCounterId: null,

  contacts: {
    phoneDisplay: '+7 (952) 161-99-31',
    phoneHref: 'tel:+79521619931',
    telegramUser: 'isatutor',
    telegramUrl: 'https://t.me/isatutor',
    vkUser: 'isakahram',
    vkUrl: 'https://vk.com/isakahram',
    profiProfileUrl: 'https://profi.ru/profile/KahramanovIK',
    profiOrderUrl:
      'https://profi.ru/repetitor/?seamless=1&tabName=ORDER&chosenProfileId=KahramanovIK',
  },

  /*
   * ВИДЖЕТ ПРОФИ.РУ
   * ------------------------------------------------------------
   * В личном кабинете Профи.ру код виджета выглядит так:
   *   <div class="profi-widget" data-id="ВАШ_КОД" data-type="210x190"></div>
   *   <script src="https://profi.ru/jqs/widget/widget.js"></script>
   *
   * Скопируйте значение data-id (32 символа) и вставьте в кавычки ниже.
   * Оба виджета на сайте (210x190 и 300x100) подключатся автоматически.
   *
   * Либо вставьте ПОЛНЫЙ HTML-код каждого виджета в поля snippets ниже —
   * тогда data-id можно оставить пустым.
   *
   * Пока код не вставлен, на месте виджетов показывается аккуратная карточка
   * с актуальным рейтингом 5,0 (38 отзывов) и кнопкой перехода на Профи.ру.
   */
  profi: {
    widgetId: '',
    snippets: {
      size210x190: '',
      size300x100: '',
    },
    rating: '5,0',
    reviewsCount: 38,
  },
};
