-- Reference data (safe for production)
insert into categories (slug,name_en,name_uz,name_ru,icon,sort) values
 ('web-development','Web Development','Veb-dasturlash','Веб-разработка','globe',1),
 ('programming','Programming','Dasturlash','Программирование','code',2),
 ('cybersecurity','Cybersecurity','Kiberxavfsizlik','Кибербезопасность','shield',3),
 ('ui-ux-design','UI/UX Design','UI/UX dizayn','UI/UX дизайн','layout',4),
 ('graphic-design','Graphic Design','Grafik dizayn','Графический дизайн','pen-tool',5),
 ('video-editing','Video Editing','Video montaj','Видеомонтаж','clapperboard',6),
 ('translation','Translation','Tarjima','Перевод','languages',7),
 ('writing','Writing','Matn yozish','Копирайтинг','pen-line',8),
 ('digital-marketing','Digital Marketing','Raqamli marketing','Digital-маркетинг','megaphone',9),
 ('seo','SEO','SEO','SEO','search',10),
 ('ai-automation','AI & Automation','AI va avtomatlashtirish','AI и автоматизация','sparkles',11),
 ('data-analysis','Data Analysis','Ma''lumotlar tahlili','Анализ данных','bar-chart-3',12),
 ('education','Education','Ta''lim','Обучение','graduation-cap',13),
 ('business','Business','Biznes','Бизнес','briefcase',14),
 ('virtual-assistance','Virtual Assistance','Virtual yordamchi','Виртуальный ассистент','headset',15),
 ('other','Other Skills','Boshqa ko''nikmalar','Другие навыки','plus',16)
on conflict (slug) do nothing;

insert into skills (name, category_id)
select s, c.id from (values
 ('React','web-development'),('Next.js','web-development'),('Node.js','web-development'),('WordPress','web-development'),
 ('Python','programming'),('TypeScript','programming'),('Go','programming'),
 ('Penetration Testing','cybersecurity'),('Network Security','cybersecurity'),
 ('Figma','ui-ux-design'),('Prototyping','ui-ux-design'),('Branding','graphic-design'),('Illustrator','graphic-design'),
 ('Premiere Pro','video-editing'),('After Effects','video-editing'),
 ('English–Uzbek','translation'),('Russian–English','translation'),
 ('Copywriting','writing'),('Technical Writing','writing'),
 ('Meta Ads','digital-marketing'),('SMM','digital-marketing'),('Technical SEO','seo'),
 ('LLM Integration','ai-automation'),('Telegram Bots','ai-automation'),('n8n','ai-automation'),
 ('SQL','data-analysis'),('Power BI','data-analysis')
) v(s, slug) join categories c on c.slug = v.slug
on conflict (name) do nothing;

-- To make yourself an admin after registering:
-- update users set role = 'admin' where email = 'you@example.com';
