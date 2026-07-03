import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Header
      'brand.name': 'Digital Food Menu',
      'nav.home': 'Home',
      'nav.about': 'About',
      'nav.calculator': 'Fridge',
      'theme.dark': 'Dark',
      'theme.light': 'Light',
      'lang.switch': 'Language',

      // Hero
      'hero.subtitle': "Discover the world's best recipes",
      'hero.cta': 'Explore Menu',
      'hero.badge': 'Featured Dish',

      // Search & Filters
      'search.placeholder': 'Search dishes... (type in English)',
      'search.ingredientPlaceholder': 'Search ingredients in your fridge...',
      'filter.category': 'Category',
      'filter.area': 'Cuisine',
      'filter.all': 'All',
      'sort.label': 'Sort',
      'sort.az': 'A → Z',
      'sort.za': 'Z → A',
      'sort.default': 'Default',

      // Ingredient search dropdown
      'ingredient.label': 'Ingredients',
      'ingredient.any': 'ANY',
      'ingredient.all': 'ALL',
      'ingredient.clear': 'Clear',
      'ingredient.hintAny': '→ showing dishes with at least one selected ingredient',
      'ingredient.hintAll': '→ showing dishes with ALL selected ingredients',
      'ingredient.loading': 'Loading ingredients…',
      'ingredient.notFound': 'No ingredients found',
      'ingredient.counter': '{{shown}} of {{total}} ingredients available',

      // Dish card
      'dish.viewRecipe': 'View Recipe',
      'dish.category': 'Category',
      'dish.area': 'Cuisine',

      // Dish detail
      'dish.ingredients': 'Ingredients',
      'dish.instructions': 'Instructions',
      'dish.tags': 'Tags',
      'dish.watchVideo': 'Watch Video',
      'dish.backToMenu': '← Back to Menu',
      'dish.source': 'Source',
      'dish.noVideo': 'No video available',

      // Video modal
      'video.title': 'Recipe Video',
      'video.close': 'Close',

      // About
      'about.title': 'About Us',
      'about.content': "Digital Food Menu is a premium restaurant showcase that brings the world's finest recipes to your screen. Explore thousands of dishes from every corner of the globe.",
      'about.mission': 'Our Mission',
      'about.missionText': 'To make culinary inspiration accessible to everyone, everywhere.',

      // Calculator page
      'calc.title': "What's in the Fridge?",
      'calc.subtitle': "Select ingredients you have — we'll show the best matching dishes",
      'calc.empty': 'Select ingredients above to find matching dishes',
      'calc.results': '{{count}} dishes found · sorted by best match',
      'calc.perfect': '🎯 Perfect match available!',
      'calc.match': 'Match',
      'calc.viewRecipe': 'View Recipe',

      // Catalog
      'catalog.loadMore': 'Load more',
      'catalog.loaded': '— {{count}} dishes loaded —',

      // Footer
      'footer.description': 'Premium digital restaurant showcase',
      'footer.social': 'Follow us',
      'footer.contact': 'Contact',
      'footer.aboutUs': 'About Us',

      // Loading / Error
      'loading': 'Loading...',
      'error.title': 'Something went wrong',
      'error.retry': 'Try again',
      'notFound.title': 'Dish not found',
      'notFound.back': 'Back to home',
      'noResults': 'No dishes found',
    },
  },

  ru: {
    translation: {
      // Header
      'brand.name': 'Digital Food Menu',
      'nav.home': 'Главная',
      'nav.about': 'О нас',
      'nav.calculator': 'Холодильник',
      'theme.dark': 'Тёмная',
      'theme.light': 'Светлая',
      'lang.switch': 'Язык',

      // Hero
      'hero.subtitle': 'Откройте лучшие рецепты мира',
      'hero.cta': 'Смотреть меню',
      'hero.badge': 'Блюдо дня',

      // Search & Filters
      'search.placeholder': 'Поиск блюд... (на английском)',
      'search.ingredientPlaceholder': 'Что есть в холодильнике? Введите ингредиент...',
      'filter.category': 'Категория',
      'filter.area': 'Кухня',
      'filter.all': 'Все',
      'sort.label': 'Сортировка',
      'sort.az': 'А → Я',
      'sort.za': 'Я → А',
      'sort.default': 'По умолчанию',

      // Ingredient search dropdown
      'ingredient.label': 'Ингредиенты',
      'ingredient.any': 'ЛЮБОЙ',
      'ingredient.all': 'ВСЕ',
      'ingredient.clear': 'Сбросить',
      'ingredient.hintAny': '→ блюда хотя бы с одним выбранным ингредиентом',
      'ingredient.hintAll': '→ блюда со всеми выбранными ингредиентами',
      'ingredient.loading': 'Загрузка ингредиентов…',
      'ingredient.notFound': 'Ингредиенты не найдены',
      'ingredient.counter': '{{shown}} из {{total}} ингредиентов',

      // Dish card
      'dish.viewRecipe': 'Смотреть рецепт',
      'dish.category': 'Категория',
      'dish.area': 'Кухня',

      // Dish detail
      'dish.ingredients': 'Ингредиенты',
      'dish.instructions': 'Рецепт',
      'dish.tags': 'Теги',
      'dish.watchVideo': 'Смотреть видео',
      'dish.backToMenu': '← Назад в меню',
      'dish.source': 'Источник',
      'dish.noVideo': 'Видео недоступно',

      // Video modal
      'video.title': 'Видео рецепта',
      'video.close': 'Закрыть',

      // About
      'about.title': 'О нас',
      'about.content': 'Digital Food Menu — премиальная цифровая витрина ресторана. Исследуйте тысячи блюд из каждого уголка планеты.',
      'about.mission': 'Наша миссия',
      'about.missionText': 'Сделать кулинарное вдохновение доступным для каждого.',

      // Calculator page
      'calc.title': 'Что в холодильнике?',
      'calc.subtitle': 'Выберите ингредиенты — покажем подходящие блюда',
      'calc.empty': 'Выберите ингредиенты выше, чтобы найти блюда',
      'calc.results': '{{count}} блюд найдено · сортировка по совпадениям',
      'calc.perfect': '🎯 Есть полное совпадение!',
      'calc.match': 'Совпадение',
      'calc.viewRecipe': 'Смотреть рецепт',

      // Catalog
      'catalog.loadMore': 'Загрузить ещё',
      'catalog.loaded': '— {{count}} блюд загружено —',

      // Footer
      'footer.description': 'Премиальная цифровая витрина ресторана',
      'footer.social': 'Мы в соцсетях',
      'footer.contact': 'Контакты',
      'footer.aboutUs': 'О нас',

      // Loading / Error
      'loading': 'Загрузка...',
      'error.title': 'Что-то пошло не так',
      'error.retry': 'Попробовать снова',
      'notFound.title': 'Блюдо не найдено',
      'notFound.back': 'На главную',
      'noResults': 'Блюда не найдены',
    },
  },

  // KR = Кыргызский (Кыргызча)
  kr: {
    translation: {
      // Header
      'brand.name': 'Digital Food Menu',
      'nav.home': 'Башкы бет',
      'nav.about': 'Биз жөнүндө',
      'nav.calculator': 'Муздаткыч',
      'theme.dark': 'Күңүрт',
      'theme.light': 'Жарык',
      'lang.switch': 'Тил',

      // Hero
      'hero.subtitle': 'Дүйнөнүн эң мыкты рецепттерин ачыңыз',
      'hero.cta': 'Менюну көрүү',
      'hero.badge': 'Күндүн тамагы',

      // Search & Filters
      'search.placeholder': 'Тамак издөө... (англисче жазыңыз)',
      'search.ingredientPlaceholder': 'Муздаткычта эмне бар? Ингредиентти киргизиңиз...',
      'filter.category': 'Категория',
      'filter.area': 'Ашпозчулук',
      'filter.all': 'Баары',
      'sort.label': 'Сорттоо',
      'sort.az': 'A → Z',
      'sort.za': 'Z → A',
      'sort.default': 'Демейки',

      // Ingredient search dropdown
      'ingredient.label': 'Ингредиенттер',
      'ingredient.any': 'КААЛАГАН',
      'ingredient.all': 'БААРЫ',
      'ingredient.clear': 'Тазалоо',
      'ingredient.hintAny': '→ жок дегенде бир ингредиент бар тамактар',
      'ingredient.hintAll': '→ бардык ингредиенттер бар тамактар',
      'ingredient.loading': 'Ингредиенттер жүктөлүүдө…',
      'ingredient.notFound': 'Ингредиент табылган жок',
      'ingredient.counter': '{{total}} ингредиенттен {{shown}} көрсөтүлдү',

      // Dish card
      'dish.viewRecipe': 'Рецептти көрүү',
      'dish.category': 'Категория',
      'dish.area': 'Ашпозчулук',

      // Dish detail
      'dish.ingredients': 'Ингредиенттер',
      'dish.instructions': 'Рецепт',
      'dish.tags': 'Тэгдер',
      'dish.watchVideo': 'Видео көрүү',
      'dish.backToMenu': '← Менюга кайтуу',
      'dish.source': 'Булак',
      'dish.noVideo': 'Видео жок',

      // Video modal
      'video.title': 'Рецепт видеосу',
      'video.close': 'Жабуу',

      // About
      'about.title': 'Биз жөнүндө',
      'about.content': 'Digital Food Menu — дүйнөнүн эң мыкты рецепттерин сунуштаган премиум тамак-аш витринасы.',
      'about.mission': 'Биздин максат',
      'about.missionText': 'Ашпоздук шыктануусун баарына жеткирүү.',

      // Calculator page
      'calc.title': 'Муздаткычта эмне бар?',
      'calc.subtitle': 'Ингредиенттерди тандаңыз — туура тамактарды көрсөтөбүз',
      'calc.empty': 'Тамак табуу үчүн жогорудан ингредиент тандаңыз',
      'calc.results': '{{count}} тамак табылды · дал келүүсү боюнча',
      'calc.perfect': '🎯 Толук дал келүү бар!',
      'calc.match': 'Дал келүү',
      'calc.viewRecipe': 'Рецептти көрүү',

      // Catalog
      'catalog.loadMore': 'Дагы жүктөө',
      'catalog.loaded': '— {{count}} тамак жүктөлдү —',

      // Footer
      'footer.description': 'Премиум санариптик ресторан витринасы',
      'footer.social': 'Бизди байкаңыз',
      'footer.contact': 'Байланыш',
      'footer.aboutUs': 'Биз жөнүндө',

      // Loading / Error
      'loading': 'Жүктөлүүдө...',
      'error.title': 'Ката кетти',
      'error.retry': 'Кайра аракет кылуу',
      'notFound.title': 'Тамак табылган жок',
      'notFound.back': 'Башкы бетке',
      'noResults': 'Тамак табылган жок',
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('lang') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
