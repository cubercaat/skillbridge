// Uzbek and Russian versions of the demo sample content (used only in demo mode).
// Real user content is never machine-translated.
type L = 'uz' | 'ru';
type Pair = [string, string?];

export const demoJobT: Record<L, Record<string, Pair>> = {
  uz: {
    j1: ['Stomatologiya klinikasi uchun onlayn yozilish sayti', "Onlayn yozilish, shifokorlar profili va narxlar ro'yxati bo'lgan tez, ikki tilli (o'zbek/rus) sayt kerak. Xizmatlarni yangilash uchun admin panel. Mobilga mos, SEO asoslari bilan."],
    j2: ["Buyurtmalarni kuzatish uchun Telegram bot va admin panel", "Mijozlar buyurtma holatini ko'radi, bildirishnoma oladi va yordamga yozadi. Admin buyurtmalarni yangilaydi va xabar tarqatadi. Python yoki Node, bizning VPS'ga joylanadi."],
    j3: ["Fintech ilova uchun onboarding'ni qayta dizayn qilish", "Hozirgi onboarding'ni (6 ekran) tahlil qilib, foydalanuvchilar qayerda tushib qolishini aniqlang va Figma'da klikabel prototip bilan yangi oqimni topshiring."],
    j4: ["Kichik internet-do'konni penetratsion testdan o'tkazish", "Do'kon va admin panelni black-box usulida tekshirish. Topilmalar xavf darajasi bo'yicha saralangan va tuzatish yo'llari ko'rsatilgan hisobot. Yozma ruxsat va doira beriladi."],
    j5: ['Qahva brendi uchun 10 ta qisqa Reels montaji', "Xom videolar beriladi. Subtitr, musiqa va brend ranglari bilan 15–30 soniyalik vertikal videolar. Ikki marta tuzatish."],
    j6: ["SaaS yordam markazini ingliz tilidan o'zbekchaga tarjima qilish", "60 ta maqolada taxminan 18 000 so'z. Atamalar bir xil bo'lishi kerak, glossariy beriladi. Faqat o'zbek tili ona tili bo'lganlar."],
    j7: ["SQL bazamizdan Power BI'da savdo dashboardi", "Postgres'ga ulanib, ma'lumotlarni modellashtirish va 3 sahifali dashboard: daromad, mahsulotlar, hududlar. Avtomatik yangilanish."],
    j8: ['Toshkentdagi restoran uchun oylik SMM', "Oyiga 12 ta Instagram post va 8 ta stories rejalashtirish va joylash, izohlarga javob, oylik hisobot. Oyiga ikki marta joyida suratga olish."],
  },
  ru: {
    j1: ['Сайт с онлайн-записью для стоматологической клиники', 'Нужен быстрый двуязычный (узбекский/русский) сайт с онлайн-записью, профилями врачей и прайсом. Админ-панель для обновления услуг. Mobile-first, базовое SEO.'],
    j2: ['Telegram-бот для отслеживания заказов с админ-панелью', 'Клиенты проверяют статус заказа, получают уведомления и пишут в поддержку. Админ обновляет заказы и делает рассылки. Python или Node, деплой на наш VPS.'],
    j3: ['Редизайн онбординга финтех-приложения', 'Проанализировать текущий онбординг (6 экранов), найти точки отвала и сдать новый флоу в Figma с кликабельным прототипом и заметками для разработки.'],
    j4: ['Пентест небольшого интернет-магазина', 'Black-box тест витрины и админки. Отчёт с находками по уровню критичности и рекомендациями. Письменное разрешение и scope предоставим.'],
    j5: ['Монтаж 10 коротких Reels для кофейного бренда', 'Исходники предоставим. Вертикальные видео 15–30 с с субтитрами, музыкой и фирменными цветами. Две правки.'],
    j6: ['Перевод справочного центра SaaS с английского на узбекский', 'Около 18 000 слов в 60 статьях. Единая терминология, глоссарий прилагается. Только носители узбекского.'],
    j7: ['Дашборд продаж в Power BI из нашей SQL-базы', 'Подключиться к Postgres, смоделировать данные и собрать дашборд из 3 страниц: выручка, товары, регионы. Автообновление.'],
    j8: ['Ежемесячный SMM для ресторана в Ташкенте', 'Планировать и публиковать 12 постов и 8 сторис в Instagram в месяц, отвечать на комментарии, ежемесячный отчёт. Съёмки на месте дважды в месяц.'],
  },
};

export const demoDurationT: Record<L, Record<string, string>> = {
  uz: { '1–3 weeks': '1–3 hafta', '1–2 weeks': '1–2 hafta', '1 month': '1 oy', 'Less than a week': 'Bir haftadan kam', '2–4 weeks': '2–4 hafta', Ongoing: 'Doimiy' },
  ru: { '1–3 weeks': '1–3 недели', '1–2 weeks': '1–2 недели', '1 month': '1 месяц', 'Less than a week': 'Меньше недели', '2–4 weeks': '2–4 недели', Ongoing: 'Постоянно' },
};
export const demoPlaceT: Record<L, Record<string, string>> = {
  uz: { Uzbekistan: "O'zbekiston", Kazakhstan: "Qozog'iston", Germany: 'Germaniya', UAE: 'BAA', Turkey: 'Turkiya', Estonia: 'Estoniya', Philippines: 'Filippin', Canada: 'Kanada', Spain: 'Ispaniya', France: 'Fransiya', Ireland: 'Irlandiya', Tashkent: 'Toshkent' },
  ru: { Uzbekistan: 'Узбекистан', Kazakhstan: 'Казахстан', Germany: 'Германия', UAE: 'ОАЭ', Turkey: 'Турция', Estonia: 'Эстония', Philippines: 'Филиппины', Canada: 'Канада', Spain: 'Испания', France: 'Франция', Ireland: 'Ирландия', Tashkent: 'Ташкент' },
};

export const demoServiceT: Record<L, Record<string, string>> = {
  uz: { s1: "Admin panelli tezkor Next.js sayt yaratib beraman", s2: "Figma'da zamonaviy mobil ilova UI dizaynini chizaman", s3: "Instagram'ingizni bir oy davomida rejalashtirib yuritaman", s4: "Hujjatlarni ingliz, rus va o'zbek tillari orasida tarjima qilaman", s5: "Excel jadvallaringizni Power BI dashboardiga aylantiraman", s6: "n8n va AI bilan ish jarayonlaringizni avtomatlashtiraman" },
  ru: { s1: 'Сделаю быстрый сайт на Next.js с админ-панелью', s2: 'Нарисую современный UI мобильного приложения в Figma', s3: 'Спланирую и буду вести ваш Instagram месяц', s4: 'Переведу документы между английским, русским и узбекским', s5: 'Превращу ваши таблицы в дашборд Power BI', s6: 'Автоматизирую ваши процессы с помощью n8n и AI' },
};

export const demoTaskT: Record<L, Record<string, Pair>> = {
  uz: {
    k1: ["300 so'zli mahsulot sahifasini rus tiliga tarjima qilish", "Tabiiy rus tili, formatlash va mahsulot nomlari saqlansin. Google Doc havolasi yoki matn ko'rinishida topshiring."],
    k2: ["Kosmetika do'koni uchun 5 ta mahsulot tavsifi", "Har biri 60–80 so'z, samimiy ohang, tibbiy da'volarsiz. Mahsulot ma'lumotlari vazifa olingandan keyin beriladi."],
    k3: ["900 qatorli kontaktlar jadvalini tozalash", "Takrorlarni olib tashlang, telefonlarni +998 formatiga keltiring, to'liq ismni ikki ustunga ajrating."],
    k4: ['3 ta Instagram stories shabloni', "Canva yoki Figma'da tahrirlanadigan, brend ranglari beriladi, 1080×1920."],
    k5: ['2 daqiqalik intervyu klipini qirqish va subtitr qo\'yish', "Pauzalarni olib tashlang, inglizcha subtitrlarni videoga yozing, 1080p MP4 eksport qiling."],
  },
  ru: {
    k1: ['Перевести страницу товара (300 слов) на русский', 'Естественный русский, сохранить форматирование и названия товаров. Сдать ссылкой на Google Doc или текстом.'],
    k2: ['5 описаний товаров для магазина косметики', 'По 60–80 слов, дружелюбный тон, без медицинских обещаний. Карточки товаров — после принятия задачи.'],
    k3: ['Почистить таблицу контактов на 900 строк', 'Удалить дубли, привести телефоны к формату +998, разделить ФИО на две колонки.'],
    k4: ['3 шаблона сторис для Instagram', 'Редактируемые в Canva или Figma, фирменные цвета предоставим, 1080×1920.'],
    k5: ['Обрезать 2-минутное интервью и добавить субтитры', 'Убрать паузы, вшить английские субтитры, экспорт 1080p MP4.'],
  },
};

export const demoHeadlineT: Record<L, Record<string, string>> = {
  uz: { t1: 'Full-stack dasturchi · Next.js va Node', t2: 'Mahsulot dizayneri · UI/UX', t3: 'SMM va kontent strategi', t4: "Ma'lumotlar tahlilchisi · SQL va Power BI", t5: 'Tarjimon EN · RU · UZ', t6: 'Xavfsizlik muhandisi · Penetratsion test' },
  ru: { t1: 'Full-stack разработчик · Next.js и Node', t2: 'Продуктовый дизайнер · UI/UX', t3: 'SMM и контент-стратег', t4: 'Аналитик данных · SQL и Power BI', t5: 'Переводчик EN · RU · UZ', t6: 'Инженер по безопасности · Пентест' },
};
