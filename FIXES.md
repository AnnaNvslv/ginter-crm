# FIXES.md — Ginter CRM

## 2026-12-26 — «Upiti»: cena stakala po receptu (zaštita podataka)
- Nova kartica «Upiti» (`js/inquiries.js`, tabela `lens_inquiries`): kontakt, recept, beleška, «Označi kao odgovoreno», dugme za odgovor (Viber/WhatsApp/Telegram/e-mail/poziv), trajno brisanje
- Telegram više ne dobija lične podatke: `lens-inquiry` i `reserve-frame` šalju samo obaveštenje i link `crm.html#upiti` / `#rezervacije`
- pg_cron «privacy-cleanup» svake noći briše upite i rezervacije starije od 12 meseci

## 2026-12-16 — brisanje rezervacija sa sajta
- Rezervacije: «✕» u redu liste i «Obriši rezervaciju» u kartici (uz potvrdu). Meko brisanje — `frame_reservations.deleted_at`, red ostaje u bazi; okvir i porudžbina se ne menjaju
- Analitika «Prodaja sa sajta» ne broji obrisane rezervacije
- Verzije: reservations.js / analytics-site.js / catalog.css ?v=20261216

## 2026-12-04 — Katalog → «Aktivnost sinhronizacije», upozorenje ako lager nije stigao
- Tabela `lager_sync_log` (RLS staff_only): edge funkcija `lager-sync` (v2) upisuje svaki pokušaj — ok (artikala, na stanju, razlike) ili greška (token, JSON, premalo artikala, baza)
- Katalog ima podkartice «Okviri» / «Aktivnost sinhronizacije» (`js/lager-log.js`): stanje + poslednjih 90 zapisa
- Upozorenje: crvena traka ispod gornjeg menija + «!» na kartici Katalog, ako posle 14:45 poslednjeg radnog dana (pon–pet) nema uspešne sinhronizacije ili je poslednji pokušaj završen greškom. Proverava se pri otvaranju CRM-a i na svakih 30 min
- Skripta u salonu: zadatak Windows «Ginter lager sajt», svaki dan 14:00, `C:\GinterSync\ginter-lager.ps1`

## 2026-12-03 — lager iz programa za knjigovodstvo, porudžbine prodatih okvira, tehnički opisi
- Nove tabele `lager` (šifra, količina, cena, naziv iz roba.dbf) i `lager_ack` (RLS staff_only). Puni ih edge funkcija `lager-sync` — skripta `ginter-lager.ps1` na računaru u salonu svaki dan u 14:00 SAMO ČITA `D:\2026\BAZE\roba.dbf` i šalje stanje; razlike stižu u Telegram
- Katalog: panel «Razlike sa lagerom» (`js/lager.js`): «Prodat» / «Vrati na sajt» po okviru, «Ostavi kako jeste» (sakriva razliku dok se lager za šifru ne promeni), «Otvori okvir» za šifre kojih nema u programu. Ništa se ne menja automatski
- Prodat + objavljen okvir ostaje na sajtu kao «nema na stanju — moguće poručiti» (RLS `public_read` sada pušta i prodate objavljene); oznaka u listi «Prodat · na sajtu za poručivanje». Ako ne treba na sajtu — isključiti «objavljen»
- Rezervacije: `frame_reservations.kind` = rezervacija / porudzbina; porudžbine imaju oznaku «Porudžbina — nema na stanju»
- Automatski opis: novi tehnički uvod (materijal, veličina, preporuke kod jače dioptrije) — isti tekstovi kao opisi upisani 2026-12-03
- Verzije: catalog.js / catalog-desc.js / lager.js / reservations.js / catalog.css ?v=20261203

## 2026-12-01 — katalog: komplet (traka, stoperi), antivandal, gumirana plastika
- Forma okvira: «U kompletu: podesiva elastična traka» (`frames.has_strap`), «U kompletu: stoperi za drške» (`frames.has_stoppers`), «Antivandal» (`frames.is_antivandal`); oznaka «antivandal» na kartici u listi
- Materijal: dodata «gumirana plastika»
- Automatski opis (4 jezika): rečenice za gumiranu plastiku, antivandal (preporuka deci, tinejdžerima, za sport), traku i stopere
- Verzije: catalog.js / catalog-desc.js ?v=20261201

## 2026-11-09 — uvoz stare knjige (KNJIGA.xlsx) i povezani pacijenti
- Uvezeno iz Excel knjige 2019–2023: 1238 novih pacijenata, 192 lista dodato postojećim; 2658 recepata, 1908 porudžbina (sve plaćene, bez dugova). Sve označeno: `notes` počinje sa `[IMPORT KNJIGA]`, `created_by = 'import_knjiga'`. Nazivi sočiva svedeni na šifarnik (`lens_catalog`), šifre okvira i br. porudžbine dopunjeni nulom do 4 cifre. Rezervna kopija pre uvoza: šema `imp` (`imp.bk_*`), dnevnik uvoza `imp.log`
- Kartica pacijenta: oznaka «Import knjiga»; žuto upozorenje «Moguće da pacijent ima još jednu karticu» (isti telefon + isto ime) sa dugmadima Otvori / Spoji kartice / Nije isti pacijent; red «Ista porodica / isti telefon» + ručno «+ Poveži»
- Nova tabela `patient_links` (kind: family / not_duplicate, RLS staff_only) i RPC `merge_patients(src, dst)` — prebacuje recepte, porudžbine i rezervacije, briše (soft) drugu karticu
- Red «Ista porodica» se prikazuje samo kad ima povezanih; «+ Poveži» premešteno u zaglavlje kartice
- Bug: u kartici porudžbine kontaktnih sočiva povezani recept se nije prikazivao — sada se prikazuje (OD/OS, PD, BC/DIA) ili «Recept nije povezan»
- Verzije: patients.js ?v=20261109b, orders.js / crm.css ?v=20261109

## 2026-11-06 — katalog: istaknuti okviri, Novo, redosled na sajtu
- Forma okvira: «★ Istaknuto — prikaži prvo» (`frames.is_featured`) i «Novo» (`frames.new_until`; novi okvir — uključeno, 30 dana; pored se vidi do kog datuma)
- Dugme «⇅ Uredi redosled na sajtu» → `rpc('arrange_frames')`: istaknuti → novi → ostali (brendovi naizmenično) → do 5.000 RSD → ucenjeni. Isto se radi automatski posle čuvanja okvira i svake noći u 03:15 (pg_cron)
- Filter statusa: + «★ Istaknuti», «Novo»; novi izbor «Kao na sajtu» prikazuje listu redom kao na sajtu
- Oznake na kartici: «★ Istaknuto» (crno-zlatna), «Novo»
- Verzije: catalog.js / catalog.css ?v=20261106

## 2026-11-05 — katalog: razlog sniženja na 4 jezika, nove boje
- `frames.discount_reason_hu / _en / _ru` (SELECT za anon na te kolone). U formi okvira — 3 polja ispod «Razlog ucenjenja»; snimanje traži sva 3 prevoda kad je okvir ucenjen. Postojeći «ogrebotina (klipon)» preveden.
- Predlozi boja: dodate pudra, krem, žuta, narandžasta, tirkizna, teget, bakarna, kristalna, zlatno-crna, srebrno-crna (sajt ih prevodi)
- Verzije: catalog.js / catalog-desc.js ?v=20261105

## 2026-11-05 — limit od 1000 redova: lista pacijenata i dugovi
- `fetchAllRows()` premešten iz `analytics.js` u `utils.js` (zajednički)
- Lista pacijenata (`loadPatients`) čita sve redove u stranama po 1000 — bilo je 898 pacijenata, posle 1000 bi novi nestajali sa liste
- Dugovi (`loadDebtsData`): porudžbine na rate i uplate takođe kroz `fetchAllRows`
- Verzije: utils/patients/orders/analytics ?v=20261105

## 2026-10-28 — Rezervacije: vraćanje okvira na sajt
- Если статус брони меняют с «Kupljena» на любой другой (и других купленных броней этой оправы нет), оправа снова получает is_sold=false и возвращается на сайт. Раньше оставалась «проданной» и пропадала из каталога
- Оправа 0184 (Guess GU50221) возвращена на сайт вручную

## 2026-07-12
Первая версия CRM.
- Вход по имени (Ervin / Bojana / Anna), общий пароль 222 (таблица `users`, план в открытом виде — TODO: захешировать)
- Пациенты: ФИО, возраст, телефон, ТКТ, дата обращения, заметки
- Рецепты: назначение (для дали/близи/компьютера/постоянного ношения/прогрессивные/бифокальные), OD/OS sph/cyl/ax, add/degr/pd, галочка "рецепт клиента"
- Заказы: переключатель Очки / Контактные линзы
  - Очки: оправа (назначение, цена, галочка "оправа клиента") + линзы (назначение, название, цена, скидка %, кол-во) — автосумма
  - Контактные линзы: название, BC, диоптрии, срок замены, цена, кол-во — автосумма
  - Привязка к рецепту, предоплата, доплата (расч.), рассрочка с историей платежей (installments)
- Стек: vanilla JS, Supabase (project `flxewreibnkyfoccfjtg`), GitHub Pages

## 2026-07-13
Интерфейс переведён на сербский (латиница). Существенный редизайн по фидбэку:
- `patients`: имя разделено на `first_name` / `last_name` (было единое поле `name`)
- Рецепты: назначение и все поля (sph/cyl/ax/add/degr/pd) — свободный текст без валидации (можно `+2,5`, `-0.5` и т.п.), колонки в БД переведены в `text`
- Вкладка Рецепты теперь первая (была Info); порядок: Recepti → Porudžbine → Info
- Заказы полностью переработаны:
  - Окна (Okviri) и стёкла (Stakla) вынесены в отдельные таблицы `order_frames` / `order_lenses` — можно добавить несколько окон и несколько стёкол в один заказ (кнопки "+ Dodaj okvir" / "+ Dodaj stakla")
  - У каждого окна: назначение (пресет), šifra okvira (4 цифры), цена, галочка "klijentov"
  - У каждого стекла: назначение (пресет), название (широкое поле), цена/шт, скидка %, количество
  - Терминология: Stakla = линзы для очков, Sočiva = контактные линзы (раздел заказа с типом "Kontaktna sočiva" не меняется)
  - Живой предпросчёт суммы в форме заказа
  - В списке заказов при рассрочке — видно "Ostalo za uplatu" и кнопка "+ Dodaj uplatu" прямо в карточке (без открытия формы редактирования)
- Колонки `orders.frame_*`, `orders.lens_*`, `orders.purpose` удалены (перенесено в `order_frames`/`order_lenses`)

## 2026-07-15
Крупная переработка навигации под рост базы (6 лет пациентов):
- Верхняя навигация с 4 разделами: **Klijenti / Porudžbine / Pregledi / Dugovanja** (новый файл `js/nav.js`, функция `switchSection()`)
- **Klijenti**: список пациентов теперь сгруппирован по первой букве фамилии (`last_name`) с буквенным индексом слева для быстрого перехода (`scrollToLetter()`), у каждой буквы — счётчик пациентов. Строка списка: аватар-инициалы, имя, телефон, дата последней посете справа, бейдж "dug" если есть непогашенная рассрочка
- **Porudžbine** (новый раздел) — таблица всех заказов по всем пациентам: дата, пациент, тип, номер, сумма, статус. Поиск по имени пациента (через предварительный поиск patient_id) и по дате, пагинация по 50 (`js/orders.js`: `loadOrdersSection`, `renderOrdersSectionTable`)
- **Pregledi** (новый раздел) — аналогичная таблица по всем рецептам: дата, пациент, назначение, OD/OS sph/cyl/ax, PD. Поиск по имени/дате, пагинация по 50 (`js/prescriptions.js`: `loadExamsSection`, `renderExamsSectionTable`)
- **Dugovanja** (новый раздел) — таблица должников: заказы с `has_installment=true`, где `remaining = total_amount - prepayment - Σ(installments.amount) > 0`. Столбцы: номер заказа, пациент, дата заказа, сумма, оплачено, остаток, дата последней уплаты (`js/orders.js`: `loadDebtsData`, `renderDebtsTable`). Счётчик должников — бейдж на табе
- Клик по строке в Porudžbine/Pregledi/Dugovanja → переход к карточке пациента с нужной вкладкой (`goToPatient()` в `js/nav.js`)
- Recepti в карточке пациента переведены в табличный вид (OD/OS × Sph/Cyl/Ax/Add/Degr/PD) вместо текстовых строк
- Okviri/Stakla в карточке заказа тоже переведены в табличный вид

## 2026-07-20 (часть 1 — без изменений схемы БД)
- Recept: PD переставлен перед Add (было Add/Degr/PD → стало PD/Add/Degr)
- Форма заказа: поле "Avans" переименовано в "Akontacija"; в блок с суммой добавлена живая строка "Ostalo za uplatu" (Ukupno − Akontacija), пересчитывается на лету
- Карточка окна/стёкол/akontacije: цена окна, цена/скидка стекла, akontacija — были предзаполнены нулём, из-за чего плейсхолдер не был виден и легко было промахнуться; теперь поля пустые с плейсхолдером, пока не введено значение
- Карточка заказа в списке заказов пациента: строки окон и стёкол теперь подписаны "Okvir — <namena>" / "Stakla — <namena>" вместо голой namena — понятно, что относится к оправе, а что к стеклу; надпись "Avans" в итогах заказа → "Akontacija"

Запушено: `crm.html`, `js/orders.js`.

## 2026-07-21 (часть 2 — без изменений схемы БД)
- Recept: Namena теперь выпадающий список (5 фиксированных значений: za daljinu, za blizinu, za računar, progresivno, kontaktna sočiva) вместо свободного текста
- Forma porudžbine: после "Sačuvaj" popup теперь всегда закрывается и переключает пациента на вкладку Porudžbine (раньше при рассрочке popup оставался открытым для ввода уплат — теперь для этого используется кнопка "+ Dodaj uplatu" прямо в карточке заказа)

Запушено: `crm.html`, `js/orders.js`.

## 2026-07-21 (часть 3 — SQL прогнан, все отложенные пункты реализованы)
SQL выполнен: `prescriptions` получила `bc`, `dia`, `checked_by`, `comment`, `created_by`; `orders` получила `payment_method`, `created_by`, `izrada_price`; `installments` получила `created_by`; создана таблица `order_prescriptions` (многие-ко-многим заказ↔рецепт), старые связи из `orders.prescription_id` перенесены в неё.

- **Recept**: при namena = kontaktna sočiva появляются поля BC и DIA (скрыты для остальных namena, `toggleRxClFields()`); новое поле "Pregled izvršio/la" (Ervin/Anna/Bojana/lični); новое поле "Komentar"; карточка рецепта показывает BC/DIA (если это kontaktna sočiva), Pregled izvršio/la, komentar, и внизу справа мелким текстом "Uneo/la: <ime> · <datum>"
- **Porudžbina — мультиселект recepata**: вместо одиночного select теперь список чекбоксов по всем рецептам пациента; у каждого — namena, дата и строка с диоптриями (`OD sph/cyl/ax · OS sph/cyl/ax · PD`, плюс BC/DIA для kontaktna sočiva) — видно сразу, не открывая рецепт. Можно выбрать несколько (например, za dalj + za bliz в один заказ). Связи хранятся в `order_prescriptions`, при сохранении заказа старые связи для этого заказа удаляются и пишутся заново
- **Porudžbina — Izrada**: новое поле в блоке Okviri/Stakla (только для naoc̍are), учитывается в Ukupno и в живом пересчёте Ostalo za uplatu
- **Porudžbina — Način plaćanja**: выпадающий список Gotovinom/Kartica/Ček/Virman рядом с Akontacija, отображается в карточке заказа
- **Карточка заказа**: сверху показывает связанные recepti (namena через запятую), строка "Izrada" в итогах если введена, "Način plaćanja" в блоке суммы, внизу справа "Uneo/la: <ime> · <datum>"
- **История uplata**: у каждой installment теперь видно, кто её внёс (created_by), как в списке в форме заказа, так и через быстрое добавление уплаты прямо из карточки

Запушено: `crm.html`, `js/prescriptions.js`, `js/orders.js`, `css/crm.css`.

## 2026-07-21 (часть 4 — рецепты выпадающим списком вместо чекбоксов, группировка карточки заказа)
- Форма заказа: привязка рецептов переделана с чекбокс-листа на выпадающие списки по одному на строку (как окна/стёкла) + кнопка "+ Dodaj recept" для добавления ещё одной строки; в каждом варианте списка видны диоптрии
- Карточка заказа (вкладка Porudžbine у пациента): вместо плоского списка "Recepti: ..." + отдельных таблиц окон/стёкол — теперь группировка по namena: для каждой namena свой блок с рецептом (диоптрии) сверху, окном(-ами) и стёклами снизу. Группировка идёт по совпадению текстового значения namena окна/стекла и namena привязанного рецепта — если у окна/стекла и рецепта разные списки назначений (например Soc̍iva-заказ или "za računar" vs "za kompjuter"), они попадут в отдельные блоки; пока не унифицировано
- Итоговый блок суммы в карточке заказа: если заказ НЕ на рате — "Doplata" теперь обычной строкой, а "Iznos" (полная стоимость) стал крупным/выделенным; если на рате — как раньше "Ostalo za uplatu" крупно выделено красным

Запушено: `crm.html`, `js/orders.js`, `js/prescriptions.js`.

## 2026-08-01 (часть 1 — без изменений схемы БД)
- **Список пациентов**: отображение имени изменено на "Фамилия Имя" (было "Имя Фамилия") — теперь совпадает с сортировкой по фамилии, легче искать глазами. Затронуло и заголовок карточки пациента (`fullName()` в `js/patients.js`)
- **Модалки (Pacijent / Recept / Porudžbina)**:
  - При открытии popup курсор теперь сразу ставится в первое поле формы — не нужно кликать мышкой (`openModal()` в `js/utils.js`)
  - Enter в текстовом поле/select больше не сохраняет и не закрывает форму — переводит фокус на следующее поле. На последнем поле Enter фокусирует кнопку "Sačuvaj" (повторный Enter уже сохраняет). Textarea и кнопки ведут себя как обычно (перенос строки / клик) — новая функция `initEnterNavigation()` в `js/utils.js`, работает и для динамически добавляемых полей (окна/стёкла/рецепты/рассрочка в форме заказа)

Запушено: `js/patients.js`, `js/utils.js`.

## 2026-08-01 (часть 2 — без изменений схемы БД)
- **Datum se prenosi kroz lanac Pacijent → Recept → Porudžbina**: ako se odmah nakon kreiranja NOVOG pacijenta unosi recept i porudžbina (bez zatvaranja kartice), datum porudžbine se automatski postavlja na datum posete koji je unet za pacijenta (umesto na današnji datum) — korisno kad se unosi puno starih pacijenata odjednom, ne treba svaki put ponovo kucati datum. Čim se otvori pacijent koji već postoji i doda mu se recept/porudžbina posebno (ne odmah nakon kreiranja), datum je uvek današnji. Mehanizam: promenljiva `pendingQuickAddDate` u `js/patients.js`, postavlja se samo pri kreiranju novog pacijenta, prosleđuje se kroz `savePrescriptionForm()` → `openAddOrderModal(dateOverride)`, i briše se čim se iskoristi ili ako se lanac prekine (Otkaži na receptu, odustajanje od porudžbine)
  - ⚠️ Datum RECEPTA se još uvek ne može ručno menjati (nema polja u formi) — recept i dalje pokazuje `created_at` (vreme unosa). Da bi i recept nasledio datum pacijenta (i da bi se mogao ručno zadati za stare preglede), potrebna je nova kolona — vidi SQL ispod
- **Porudžbina — okvir/stakla prate namenu recepta**: kad se doda ili promeni recept u polju "Povezati recept(e)", odmah se dodaje (ili prebacuje na novu namenu) po jedan red okvira i jedan red stakala sa istom namenom — ne treba ručno klikati "+ Dodaj okvir"/"+ Dodaj stakla" i birati namenu. Ako više recepata i dalje koristi staru namenu, taj okvir/stakla se ne diraju (`js/orders.js`: `ensureFrameAndLensForPurpose()`, `updatePrescriptionRow()`)

Запушено: `js/patients.js`, `js/prescriptions.js`, `js/orders.js`, `crm.html`.

## 2026-08-01 (часть 3 — bugfix + SQL прогнан + автоподсказки за stakla)
**Bugfix**: заказ с контактными линзами не сохранялся — поле BC (`orders.cl_bc`) имело тип `numeric`, а вносилось через запятую ("8,6"), что невалидно за numeric. Исправлено миграцией `ALTER TABLE orders ALTER COLUMN cl_bc TYPE text` (как и `prescriptions.bc`, который уже был text).

**SQL прогнан**: `orders.discount_percent` (numeric, default 0), `prescriptions.rx_date` (date, default CURRENT_DATE), `order_lenses.lens_index` (text), `order_lenses.lens_coating` (text).

- **Naziv stakla — automatski predlozi**: pri kliku/kucanju u polje "naziv stakla" u formi porudžbine nudi se `<datalist>` sa svim nazivima koji su ikad uneti (kod bilo kog pacijenta, bilo kog zaposlenog) — ne treba ponovo kucati isti naziv. Isto i za nova polja **Indeks** (npr. 1.5/1.6/1.67/1.74) i **Premaž** (npr. AR/UV/blue) — kolone `order_lenses.lens_index` / `lens_coating`, učitavaju se u `loadLensAutocompleteData()` (`js/orders.js`), pune `<datalist>` elemente definisane u `crm.html` (`lens-name-list`, `lens-index-list`, `lens-coating-list`)
- **Red stakla u formi porudžbine redizajniran**: naziv stakla je sada u svom širokom redu (gore, pored namene), indeks/premaz u sredini, cena/popust/kol. na dnu — umesto jednog zbijenog reda sa 6 uskih polja (`renderLensRows()` u `js/orders.js`)
- Prikaz stakala u karčici porudžbine (`renderOrderCard` → `lensDescriptor()`) sada uključuje indeks i premaž pored naziva, ako su uneti

Запушено (JS/HTML): `crm.html`, `js/orders.js`.

## 2026-08-01 (часть 4 — čist katalog predloga umesto istorije, SQL progan)
Anna je primetila da je istorija `order_lenses` puna neujednačenih unosa (mnogo varijacija istog naziva/indeksa) i tražila da se to počisti.

**SQL progan**: nova tabela `lens_catalog` (`id uuid`, `kind text` — 'name'/'index'/'coating', `value text`, `unique(kind, value)`) — bez RLS, kao i ostale tabele u ovom projektu.

- **Predlozi sada dolaze iz `lens_catalog`, a ne iz istorije porudžbina** — katalog kreće prazan, tako da se sav stari neujednačen unos odmah gubi iz predloga (`loadLensAutocompleteData()` sada čita `lens_catalog` umesto `order_lenses`)
- **Katalog se sam puni ubuduće**: pri svakom čuvanju porudžbine, `updateLensCatalog()` upisuje naziv/indeks/premaž svakog stakla u katalog (`upsert` sa `ignoreDuplicates`, po `unique(kind, value)`) — tako se predlozi grade postepeno iz stvarno korišćenih vrednosti od danas pa nadalje, bez ručnog održavanja
- Ako se kasnije primeti pogrešna/duplirana vrednost u predlozima, briše se jednom SQL komandom iz `lens_catalog` (npr. `delete from lens_catalog where kind='name' and value='...'`)

Запушено: `js/orders.js`.

⏳ **Ostaje da se uradi** (SQL kolone postoje, JS/HTML deo još nije napisan):
- Polje "Datum recepta" u formi recepta — koristi `prescriptions.rx_date`, nasleđuje `pendingQuickAddDate` u lancu Pacijent→Recept→Porudžbina, inače današnji datum

## 2026-08-08 (skidka na porudžbinu — bez izmena šeme, kolona već postojala)
- **Forma porudžbine**: novo polje "Popust (%)" (`order-form-discount`) između Kontaktna sočiva/Okviri bloka i total-box-a; upisuje se u `orders.discount_percent`
- Popust se primenjuje na ukupan iznos (i za naočare i za kontaktna sočiva) preko `applyDiscount(subtotal, percent)` — zaokruženo, isto ponašanje u živom pretpregledu forme (`updateOrderFormTotal()`) i pri čuvanju (`saveOrderForm()`, upisuje se u `total_amount`)
- **Karčica porudžbine** (`renderOrderCard`): ako je `discount_percent > 0`, iznad "Ukupno" prikazuje se "Cena pre popusta" i "Popust N%" red; "Ukupno" i "Ostalo za uplatu" već računaju sa popustom
- Popust se čuva samo na nivou cele porudžbine (ne po stavci) — postojeći "popust %" na pojedinačnim stvarima (`order_lenses.discount`) ostaje nezavisan i primenjuje se pre ovog

Запушено: `crm.html`, `js/orders.js`.

## 2026-08-08 (recept — lanac "Dodaj još recept")
- **Modal Recepta**: novo dugme "+ Dodaj još recept" pored "Otkaži"/"Sačuvaj" — klikom se trenutni recept odmah snima (insert), forma se prazni i ostaje otvorena za unos sledećeg recepta. Iznad forme se pojavljuje napomena "Već dodato u ovoj porudžbini: N". Dugme je vidljivo samo pri unosu NOVOG recepta — sakriveno pri izmeni postojećeg (`js/prescriptions.js`: `saveAndAddAnotherPrescription()`, `updateRxChainUI()`, `rxChain` niz)
- Kad se lanac završi normalnim "Sačuvaj" (poslednji recept), **svi** recepti iz lanca (uključujući poslednji) se odjednom povezuju na novu porudžbinu — forma porudžbine se otvara sa svim njima u "Povezati recept(e)", i za svaku njihovu namenu se odmah dodaje po jedan red okvira i stakala (`savePrescriptionForm()`)
- Datum porudžbine i dalje prati postojeći mehanizam `pendingQuickAddDate` (prva uneta poseta pacijenta) — lanac recepata ga ne dira, briše se tek kad se otvori forma porudžbine
- Zatvaranje modala (Otkaži / × / Esc) u sred lanca odbacuje samo trenutnu (nesačuvanu) formu — recepti već sačuvani preko "+ Dodaj još recept" ostaju u bazi, ali se ne povežu automatski ni sa jednom porudžbinom (ostaju kao obični recepti pacijenta, mogu se ručno povezati kroz "Povezati recept(e)" u formi porudžbine)

Запушено: `crm.html`, `js/prescriptions.js`.

## 2026-08-08 (brojevi na tabovima Recepti/Porudžbine)
- Tabovi u kartici pacijenta sada pokazuju broj recepata i broj (nepobrisanih) porudžbina u sivom "pilulastom" bedžu pored naziva — npr. "Recepti 3", "Porudžbine 0" (`js/patients.js`: `countPatientPrescriptions()`, `countPatientOrders()` u `renderPatientCard()`)
- Brojevi se ažuriraju uživo posle svake izmene (dodavanje/brisanje recepta ili porudžbine, uključujući lanac "Dodaj još recept") — `renderPrescriptionsTab()` i `renderOrdersTab()` pozivaju `updateTabCount()` posle svakog učitavanja liste, bez potrebe za ponovnim otvaranjem kartice pacijenta
- CSS: `.tab-count` (neutralna siva pilula, na aktivnom tabu postaje plava) — odvojeno od `.nav-tab .count-badge` (crveni bedž za dugovanja na gornjoj navigaciji), da se brojevi recepata/porudžbina ne mešaju vizuelno sa upozorenjem o dugu

Запушено: `crm.html`, `css/crm.css`, `js/patients.js`, `js/prescriptions.js`, `js/orders.js`.

## 2026-08-17 (brz unos starih pacijenata — bez izmena šeme, osim jedne kolone)

Anna unosi veliki broj starih pacijenata odjednom (retroaktivno) i tražila je da se taj unos ubrza — manje klikova mišem, više Enter-a, manje ponovnog kucanja istih vrednosti.

- **Prečica za "Novi pacijent"**: dugme fizički desno od "1" na tastaturi (`Backquote` — `~` na EN rasporedu, "ё" na RU, radi identično na oba jer se prati fizički kod tastera, ne karakter) sada odmah otvara formu novog pacijenta kad je aktivna sekcija Klijenti. Ne radi dok je fokus u polju za unos ili dok je otvoren neki modal (`js/nav.js`, novi `keydown` listener).
- **Enter-navigacija preskače Komentar/Napomene**: prethodno je Enter iz poslednjeg polja (npr. poslednja "Pregled izvršio/la" čekboks) upadao u textarea Komentar/Napomene — dalji Enter je tamo samo pravio novi red, pa se moralo mišem kliknuti na "Sačuvaj". Sada su ta tri retko popunjavana polja (`patient-form-notes`, `rx-form-comment`, `order-form-comment`) markirana klasom `enter-skip` i `initEnterNavigation()` (`js/utils.js`) ih preskače u lancu — Enter ide pravo na dugme "Sačuvaj" (prvi Enter ga fokusira, drugi snima, kao i ranije). Ručni klik/Tab u ta polja i dalje radi normalno, kao i Enter unutar njih (novi red).
- **Recept — redosled polja**: "Klijentov recept" i "Pregled izvršio/la" (Ervin/Anna/Bojana) premešteni odmah ispod "Namena", iznad OD/OS dioptrija (bilo je posle dioptrija, ispod BC/DIA) — `crm.html`.
- **Recept — lanac "+ Dodaj još recept"**: kad je na prethodnom receptu bio označen neki od "Pregled izvršio/la" (npr. Ervin), ista oznaka se sada automatski prenosi na sledeći recept u lancu — ne treba ponovo klikati. Namena sledećeg recepta u lancu podrazumevano postaje "za blizinu" (najc̍ešći slučaj: prvi recept za daljinu, drugi za blizinu) — `js/prescriptions.js`, `saveAndAddAnotherPrescription()`.
- **Provera duplih pacijenata po telefonu** — provereno, već je ranije implementirano i radi ispravno: `checkDuplicatePatient()`/`runDuplicateCheck()` u `js/patients.js` reaguje i na ime i na telefon nezavisno (`oninput` na sva tri polja), tako da ako se prvo unese ime bez poklapanja, a zatim telefon koji se poklapa sa postojećim pacijentom, upozorenje se ipak pojavljuje. Nikakva izmena nije bila potrebna.
- **Automatsko pamćenje cene stakla**: nova kolona `lens_catalog.default_price` (numeric, nullable — SQL primenjen direktno preko Supabase MCP). Kad se u polje "naziv stakla" unese naziv koji se tačno poklapa (case-insensitive) sa nazivom iz kataloga koji ima zapamćenu cenu, i polje "cena/kom" je još prazno, cena se automatski upiše (`js/orders.js`: `onLensNameInput()`, `knownLensPrices`). Cena se pamti/ažurira pri svakom čuvanju porudžbine (`updateLensPriceMemory()`) — lista cena se sama gradi i ostaje ažurna od danas pa nadalje, bez ručnog održavanja. Anna će naknadno poslati spisak najc̍ešćih stakala sa cenama za jednokratno popunjavanje početnih vrednosti (SQL upsert u `lens_catalog`).

⚠️ **Bezbednosna napomena (postojeća, ne uvedena ovom sesijom)**: Supabase advisor javlja da `public.lens_catalog` i `public.order_prescriptions` nemaju uključeno Row Level Security — anon ključ (u kodu na GitHub-u) trenutno može direktno čitati/menjati te dve tabele mimo CRM-a. Isto verovatno važi i za ostale tabele ovog projekta (`patients`, `prescriptions`, `orders`, `order_frames`, `order_lenses`, `installments`, `users`) — vidi TODO ispod. Nije ništa promenjeno bez dogovora — samo prosleđujem nalaz.

Zapušeno: `crm.html`, `js/utils.js`, `js/prescriptions.js`, `js/orders.js`, `js/nav.js`, `FIXES.md`.

## 2026-08-17 (deo 2 — uklonjeno polje Godine, datum recepta, prizma, krupnije čekboksove)

- **Uklonjeno polje "Godine"** iz forme pacijenta u potpunosti (input, prikaz na kartici pacijenta, Info tab, upozorenje o duplim pacijentima) — `crm.html`, `js/patients.js`. Kolona `patients.age` u bazi NIJE obrisana (samo se više ne koristi), da se ne izgubi istorijski podatak kod starih pacijenata.
- **Forma pacijenta — "Datum posete" premešten** na mesto gde je bilo "Godine" (odmah posle Prezimena), Telefon ide poslednji — `crm.html`.
- **Galočka TKT** sada je `enter-skip` — retko se čekira, Enter je više ne zaustavlja u lancu navigacije — `crm.html`.
- **Recept — dodat datum recepta**: novo polje "Datum" pored "Namena" (koristi postojeću kolonu `prescriptions.rx_date`, SQL je već bio primenjen ranije ali JS/HTML deo nije bio urađen). Podrazumevano: datum posete pacijenta ako se recept unosi odmah nakon kreiranja novog pacijenta (`pendingQuickAddDate`), inače današnji datum — uvek se može ručno promeniti, što je bitno kad se naknadno dodaje recept za stariju posetu starog pacijenta. U lancu "+ Dodaj još recept" datum se prenosi na sledeći recept (ista poseta). **Recepti u tabu Recepti, u odeljku Pregledi i u listi za povezivanje na porudžbini sada prikazuju i sortiraju po ovom datumu (rx_date), a ne po datumu unosa u bazu (created_at)** — rešava problem da su svi retroaktivno uneti stari pacijenti prikazivani sa današnjim (2026) datumom umesto datuma iz sveske. Pretraga po datumu u Pregledima takođe filtrira po `rx_date` — `crm.html`, `js/prescriptions.js`, `js/orders.js`.
- **Recept — dodata polja Prizma (OD/OS)**: nova kolona `prescriptions.od_prism` / `os_prism` (text, SQL primenjen preko Supabase MCP), polja su u rx-gridu pored Ax (OD/OS red), markirana `enter-skip` — retko se popunjavaju. Prikazuju se u kartici recepta i u receptu porudžbine samo ako su uneta, isto kao BC/DIA — `crm.html`, `js/prescriptions.js`, `js/orders.js`.
- **Recept — "Pregled izvršio/la" vraćen na kraj forme** (posle BC/DIA, pre Komentara) i redizajniran: "Klijentov recept" i "Ervin" u jednom redu (Enter prebacuje fokus između njih, Space čekira/otčekira — podrazumevano ponašanje za čekboksove u lancu navigacije), "Anna" i "Bojana" u sledećem redu i markirani `enter-skip` (retko se biraju, ne treba se na njima zaustavljati Enterom). Sami čekboksovi su znatno uvećani (28×28px, veliki klikljivi razmak oko teksta) — bilo je teško pogoditi mišem standardnu veličinu. Nova CSS klasa `.rx-checkbox-lg` — `crm.html`, `css/crm.css`.
- **Popap je proširen** (640px → 760px, uz `max-width:92vw` da ne pređe ekran) i vertikalni razmaci malo stegnuti (padding, margin-bottom na par mesta), da forma recepta staje na ekran bez (ili sa znatno manje) skrolovanja — `css/crm.css`.
- **Hitfix**: prilikom prve isporuke ovog dela izmena, `crm.html`/`css/crm.css` su bili zapušeni odmah, ali `js/patients.js`/`js/prescriptions.js`/`js/orders.js`/ovaj fajl su privremeno zaostali zbog istovremenog GitHub platform incidenta (API greške pri push-u) — u tom kratkom prozoru pacijenti se nisu mogli sačuvati (stari JS je tražio polje `patient-form-age` koje više ne postoji u HTML-u). Dozapušeno pojedinačno čim je GitHub API oporavljen.

Zapušeno: `crm.html`, `css/crm.css`, `js/patients.js`, `js/prescriptions.js`, `js/orders.js`, `FIXES.md`.

## 2026-08-18 (bagovi: procureno slovo posle prečice ё/Backquote, Enter posle cene stakla → pravo na Sačuvaj)

- **Bugfix — procureno slovo pri otvaranju "Novi pacijent" prečicom**: kad se fizički taster desno od "1" (Backquote — "ё" na RU rasporedu) drži i tek malo predugo (OS auto-repeat), poslednji repeat-event stizao je NAKON što je fokus već prebačen u prvo polje novootvorenog modala (`openModal()` fokusira async, kroz `setTimeout(0)`), i taj repeat-event nije bio presretnut (`preventDefault()` se ranije pozivao samo kad NIJE fokusirano polje) — pa se taj karakter upisivao u polje "Ime" pre nego što je Anna počela da kuca. Ispravljeno u `js/nav.js`: dodata provera `e.repeat` — ako se isti fizički taster i dalje drži dok je fokus već u polju otvorenog modala, taj repeat-event se guta (`preventDefault()`), bez ponovnog otvaranja modala i bez upisa u polje. Normalno kucanje (uključujući slovo "ё" u bilo kom drugom polju) i jednokratni pritisak prečice ostaju nepromenjeni.
- **Enter posle cene stakla → pravo na "Sačuvaj"**: u formi porudžbine, kad se za red stakla unese naziv koji ima zapamćenu cenu u katalogu (cena se automatski upiše) ili se cena ručno unese, Enter u polju "naziv stakla" ili "cena/kom" sada odmah fokusira dugme "Sačuvaj", umesto da prolazi kroz indeks/premaz/popust/kol. jedno po jedno kao ranije. Ako cena za taj red stakla još nije popunjena (nepoznato staklo, cena nije ni ručno uneta), Enter i dalje radi kao pre — ide na sledeće polje, da bi se cena mogla uneti. Novo: `handleLensEnterJump(e, i)` u `js/orders.js`, okačeno preko `onkeydown` na `lens-name-${i}` i `lens-price-${i}` (koristi `e.stopPropagation()` da izbegne dvostruku obradu sa postojećim `initEnterNavigation()` iz `js/utils.js`, koji ostaje nepromenjen).

Zapušeno: `js/nav.js`, `js/orders.js`, `FIXES.md`.

## 2026-08-18 (deo 2 — dopuna: ipak procurelo pri brzom pritisku prečice; Izrada+Popust u jednom redu)

- **Dopuna bugfixa za procurelo slovo**: Anna je potvrdila da se "‚" i dalje pojavljuje pri **brzom, jednokratnom** pritisku prečice (Backquote/"ё") — dakle uzrok NIJE (samo) OS auto-repeat iz prethodnog fixa. Pravi mehanizam: na nekim raspored/OS kombinacijama znak fizičkog tastera stiže u polje kroz IME/composition mehanizam (Chrome ga tada obeleži kao `inputType: "insertCompositionText"`/`"insertFromComposition"` ili `event.isComposing===true`), koji ide odvojeno od običnog keydown-a — `preventDefault()` na sam keydown ga ne može sprečiti, jer composition-commit stiže asinhrono, baš u trenutku kad `openModal()` (kroz `setTimeout(0)`) prebaci fokus u prvo polje novog popapa, pre nego što Anna stigne da pritisne ijedan pravi taster.
  Ispravljeno u `js/nav.js`: nova funkcija `guardAgainstLeakedShortcutChar()`, pozvana odmah posle `openAddPatientModal()`. Hvata prvi `input` event na polju "Ime" — ako taj event nosi obeležje composition-a (`isComposing` / `insertCompositionText` / `insertFromComposition`) i pre njega nije bilo pravog `keydown`-a u tom polju, vrednost polja se briše (jednom, tiho). Normalno kucanje — uključujući vrlo brzo kucanje odmah posle prečice — ostaje netaknuto, jer nosi pravi `keydown` pre `input` eventa. Prethodni `e.repeat`-guard iz prve dopune ovog dana ostaje (hvata poseban slučaj fizičkog držanja tastera), ovaj novi guard radi dodatno uz njega, ne zamenjuje ga.
- **Forma porudžbine — Izrada i Popust u istom redu**: polje "Izrada" premešteno iz svog reda na dnu bloka Okviri/Stakla u zajednički `.field-grid` red sa "Popust (%)" (koji je već bio ispod bloka Okviri/Stakla ili Kontaktna sočiva) — jedan red umesto dva, manje skrolovanja u formi. Vidljivost "Izrada" i dalje samo za naočare (kontrolisano kroz `#izrada-field-wrap`, prati se u `setOrderType()` u `js/orders.js` isto kao ranije `#glasses-fields`) — `crm.html`, `js/orders.js`.

Zapušeno: `js/nav.js`, `js/orders.js`, `crm.html`, `FIXES.md`.

## 2026-09-05 — lista stakala, tip porudžbine za kontaktna sočiva, procureli znak mrtvog tastera

- **Padajuća lista predloga za stakla — sopstvena umesto nativnog `<datalist>`**: klik u prazno polje "naziv stakla" nije otvarao spisak ranije unetih stakala (predlozi su se pojavljivali tek posle par otkucanih slova). Prvi pokušaj (forsiranje kroz `showPicker()` na `onfocus` i `onclick`) je pogoršao stvar — lista se otvarala pa odmah zatvarala, "treperila", jer su je otvarala tri izvora odjednom (nativni klik + dva naša poziva). Zamenjeno sopstvenom listom u `js/utils.js`: atribut `list=` se skida sa polja čim se ono pojavi u DOM-u (`MutationObserver` hvata i redove stakala koje `renderLensRows()` iscrtava kroz `innerHTML`), pa nativna lista nikad ne iskoči; vrednosti se čitaju iz iste `<datalist>` liste koju puni `loadLensAutocompleteData()`, pa `orders.js` i `crm.html` nisu menjani. Ponašanje: klik/fokus → ceo spisak, kucanje → filtriranje, strelice + Enter → izbor, Esc/klik van → zatvaranje. Izbor stavke šalje `input` event, pa `onLensNameInput()` i automatska cena iz kataloga rade kao pri kucanju; Enter bez označene stavke se prosleđuje postojećoj logici (`handleLensEnterJump`, `initEnterNavigation`).
- **Porudžbina posle recepta za kontaktna sočiva otvara pogrešan tab**: `openAddOrderModal()` uvek startuje na "Naočare", pa se i posle recepta sa namenom "kontaktna sočiva" forma otvarala na naočarima. `savePrescriptionForm()` u `js/prescriptions.js` sada, ako lanac recepata sadrži "kontaktna sočiva", odmah poziva `setOrderType('contact_lenses')`.
- **Procureli znak mrtvog tastera u polju "Ime" (treći pokušaj — sada rešeno)**: znak koji se pojavljivao nije bio "ё" nego "‚" (U+201A). Taster levo od "1" je na srpskoj latiničnoj raspored **mrtav taster** (dead key): OS ga ne ispisuje odmah, nego ga ubaci **zajedno sa prvim stvarnim slovom** koje se otkuca u novootvorenom polju — otud "‚Vuk" umesto "Vuk". Zato ni `preventDefault()` na keydown, ni `e.repeat`-guard (2026-08-18, deo 1), ni composition-guard (2026-08-18, deo 2) nisu mogli da ga uhvate: ta zaštita je brisala samo unos pristigao PRE prvog pravog `keydown`-a, a ovde znak stiže tačno u istom potezu sa slovom, posle pravog `keydown`-a. Ispravljeno u `js/nav.js`: `guardAgainstLeakedShortcutChar()` sada, u prozoru od 5 sekundi posle prečice, sa POČETKA vrednosti svih tekstualnih polja forme skida eventualni procureli znak (`` ` `` ~ ё ‚ ‛ „ ‘ ’ ¸ ¨ ° ' "), a ostatak unosa ostaje netaknut; provera duplikata se ponavlja sa očišćenom vrednošću. Van tog prozora i van prečice ne dira se ništa.

Sve provereno Playwright testom protiv stvarnih fajlova repoa (stubovani `config.js`/`auth.js`, 13 provera): procureli "‚" uz prvo slovo, "ё" sam pre kucanja, "`" uz slovo, normalan unos posle prečice, unos van prozora zaštite, otvaranje liste stakala na klik i da lista ne nestaje, izbor iz liste sa automatskom cenom, i porudžbina koja se otvara na tabu "Kontaktna sočiva".

Zapušeno: `js/utils.js`, `js/orders.js`, `js/prescriptions.js`, `js/nav.js`, `FIXES.md`.

## 2026-09-05 (deo 2 — kompaktna forma porudžbine, sklopivi blok ispod iznosa)

Cilj: da cela forma porudžbine stane na ekran (1308×765) bez skrolovanja.

- **Sve ispod iznosa je sklopljeno**: Akontacija, Način plaćanja, Na rate (sa uplatama) i Komentar premešteni su u sklopivi blok "Akontacija, način plaćanja, rate i komentar" (`.collapse-toggle` / `.collapse-body` u `css/crm.css`, `toggleOrderExtra()` / `applyOrderExtra()` u `js/orders.js`). Podrazumevano je sklopljen; ako ga Ana sama otvori, ostaje otvoren i za sledeće porudžbine u toj sesiji (`orderExtraSticky`), a pri izmeni porudžbine koja već ima akontaciju/način plaćanja/rate/komentar otvara se sam da ti podaci ne bi ostali sakriveni. "Ukupno" i "Ostalo za uplatu" ostaju uvek vidljivi, a Enter iz polja "Popust" ide pravo na "Sačuvaj" (skrivena polja se preskaču, `initEnterNavigation()` filtrira po vidljivosti).
- **Naslov i prekidač Naočare/Kontaktna sočiva u istom redu** — `.modal-head`, jedan red manje.
- **Naslovi sekcija nose svoje dugme**: "Okviri [+ Dodaj okvir]", "Stakla [+ Dodaj stakla]", "Povezati recept(e) [+ Dodaj recept]" (`.section-heading.with-action`) — dugmad više ne zauzimaju poseban red ispod liste.
- **Izrada/Popust i kutija sa iznosom stoje jedno pored drugog** (`.sum-row`) umesto jedno ispod drugog.
- **Red stakla u dva reda umesto tri**: namena i naziv gore, indeks/premaz/cena-kom/popust/kol. u jednom redu ispod (`renderLensRows()`).
- **Manji razmaci u popapima**: padding modala, `.field-grid`, `.section-heading`, `.total-box`, `.checkbox-row`, `.modal-actions`; veličine polja smanjene samo u formi porudžbine (`#order-modal input/select/textarea`), `max-height` modala 92vh → 95vh. Inline stilovi sa `<select>`-ova prebačeni u `.modal select` (jedno mesto umesto svakog polja posebno).

Izmereno u Chromiumu na 1308×765 (Anin ekran): prazna forma 1315px → 606px, tipična (1 recept + okvir + stakla) 1493px → 720px — obe sada staju bez skrolovanja; porudžbina za kontaktna sočiva 721px, takođe bez skrola. Sa dva recepta (2 okvira + 2 stakla) forma i dalje skroluje (919px) — objektivno duža forma. Provereno i da lista stakala, izbor iz nje sa automatskom cenom, Enter-lanac posle cene, prebacivanje na sočiva, lanac recept→porudžbina i izmena postojeće porudžbine rade nepromenjeno (11 provera).

Zapušeno: `crm.html`, `css/crm.css`, `js/orders.js`, `FIXES.md`.

## 2026-09-12 (ispravka datuma recepata — samo podaci, bez izmena koda/šeme)

Anna je primetila da datum recepta ponekad ne odgovara stvarnosti (verovatno ostajao today() umesto da se ručno promeni), dok su datum porudžbine i datum posete pacijenta ispravni.

- **285 recepata** imalo je `rx_date` **posle** datuma najranije porudžbine u kojoj taj recept figuriše (kroz `order_prescriptions` ili staro `orders.prescription_id`) — znači recept je upisan sa današnjim datumom umesto pravim datumom pregleda. Ispravljeno: `rx_date` → datum te najranije porudžbine (uvek se koristi najranija, ako recept figuriše u više porudžbina). Raspon razlike pre ispravke: 4–930 dana.
- **7 datuma sa iskvarenim upisom godine** (npr. `20225-12-08`, `0024-06-06`, `32026-02-12`, `12025-12-19`) — verovatno greška pri kucanju/unosu u polje datuma. Nađeno i ispravljeno unakrsnom proverom sa povezanom porudžbinom/receptom iste posete: 4× `prescriptions.rx_date`, 3× `orders.order_date`.
- **5 datuma posete pacijenta** (`patients.visit_date`) sa istim tipom greške — ispravljeno na isti način.
- ⚠️ **Za proveru**: `patients.visit_date` ("datum posete", koristi se kao datum prvog obraćanja) nije uvek pouzdan — nađeno par slučajeva gde ne odgovara stvarnoj istoriji recepata/porudžbina pacijenta (npr. jedan pacijent: recepti iz 2024/2025, `visit_date` = 2026-08-01; drugi pacijent: `visit_date` je 9 dana POSLE recepta). Nije automatski ispravljeno — pravilo koje bi trebalo primeniti nije bilo jasno definisano, ostaje na Aninu odluku.
- Nikakve SQL migracije nisu izvršene — samo `UPDATE` na postojećim redovima, direktno preko Supabase MCP-a.

## 2026-09-14 (proširena pretraga, pretraga porudžbina po broju, nova sekcija Analitika)

- **Pretraga pacijenata (Klijenti)**: sada pretražuje po SVIM upisanim rečima (u bilo kom redosledu, npr. "Petrović Ana" nalazi i "Ana Petrović"), i pored imena/prezimena i telefona pretražuje i **napomene** (`patients.notes`) — `renderPatientList()` u `js/patients.js`, token-po-token AND poklapanje.
- **Porudžbine (globalna tabela)**: nov filter "Broj porudžbine" pored postojeće pretrage po imenu i datumu, pretražuje `orders.envelope_number` — `crm.html`, `js/orders.js` (`loadOrdersSection`, `clearOrdersFilters`).
- **Nova sekcija Analitika**: promet po mesecu/godini (grafik sa prekidačem Mesečno/Godišnje), promet po nameni recepta, udeo okviri/stakla/izrada, top 5 stakala po prometu, naočare vs kontaktna sočiva, način plaćanja, povratak pacijenata (% sa više od 1 porudžbine + top pacijenti po broju porudžbina i potrošnji), recepti bez porudžbine (potencijalni pozivi), prosečno vreme od pregleda do porudžbine, statistika popusta. Mockup odobren pre pisanja koda (pravilo projekta) — `crm.html` (nov tab + sekcija, Chart.js 4.4.1), `js/analytics.js` (nov fajl), `js/nav.js` (`loadAnalyticsSection()` trigger), `css/crm.css`.

## 2026-09-14 (deo 2 — bugfix dvostrukog unosa porudžbine + izveštaj po mesecu u Analitici)

Anna je primetila neverovatno visok promet za septembar (637.570 din. u prvih 11 dana) i posumnjala na grešku.

- **Nađen i ispravljen uzrok**: `saveOrderForm()` u `js/orders.js` nije imao zaštitu od dvostrukog unosa — pri brzom unosu (dupli klik na "Sačuvaj", ili dupli Enter) forma je znala da pošalje DVA `insert`-a za istu porudžbinu, u razmaku od par sekundi. Nađeno preko SQL upita (ista `patient_id` + `order_date` + `total_amount`, `created_at` u razmaku <2s): **14 dupliranih porudžbina** u bazi, ukupno 137.900 din. viška prometa (od toga 20.800 din. u septembru — objašnjava deo, ne ceo skok). Sve 14 su ručno pronađene, unakrsno provereno (isti pacijent/datum/iznos, kreirano u istom sekundu) i soft-obrisane (`deleted_at`) direktno u Supabase-u — porudžbine ostaju u bazi radi istorije, samo se ne računaju u analitiku/izveštaje.
- **Fix u kodu**: `saveOrderForm()` sada ima guard (`savingOrder` promenljiva) — dok je jedan zahtev za čuvanje u toku, sledeći klik/Enter se tiho ignoriše dok se prvi ne završi. Ovo sprečava da se problem ponovi ubuduće — `js/orders.js`.
- **Analitika — izveštaj po mesecu**: pod grafom prometa dodat padajući spisak svih meseci koji imaju bar jednu porudžbinu (ne samo poslednjih 12), a ispod njega detaljna tabela porudžbina za izabrani mesec (datum, pacijent, tip, broj, način plaćanja, iznos) sa ukupnim prometom/brojem/prosekom za taj mesec — da Anna sama može da prekontroliše bilo koji mesec red po red. Porudžbine koje ličе na duplikat (isti pacijent+datum+iznos kao druga porudžbina u istom mesecu) su vizuelno označene (crvenkasta pozadina + ⚠️) da upadnu u oči ako se problem ponovo pojavi — `js/analytics.js` (`renderMonthDetail()`), `css/crm.css` (`.analytics-month-select`, `.row-warn`).
- Preostali (ne-duplirani) skok u septembru je realan promet, samo neuobičajeno gust unos (48 pacijenata u 11 dana) — vidljiv i proverljiv sada kroz novi mesečni izveštaj.

Zapušeno: `js/orders.js`, `js/analytics.js`, `css/crm.css`, `FIXES.md`.

## 2026-09-14 (deo 3 — bugfix: obrisan pacijent ostavljao "duh" porudžbine u Analitici)

Anna je u novom mesečnom izveštaju primetila redove bez imena pacijenta ("—"), iako su imali broj porudžbine i iznos plaćanja.

- **Uzrok**: `deletePatient()` u `js/patients.js` je samo soft-brisao pacijenta (`patients.deleted_at`), ali NIJE dirao njegove porudžbine. Kako `orders.patient_id` ostaje da pokazuje na obrisanog pacijenta, a Analitika/liste učitavaju samo aktivne (nepobrisane) pacijente za spajanje imena, takve porudžbine su ostajale "duhovi" — vidljive, sa realnim iznosom i brojem, ali bez imena — i dalje su ulazile u ukupan promet i sve izveštaje.
- **Nađeno u bazi**: 12 takvih porudžbina, sve vezane za pacijente koje je Anna već ranije obrisala kao test/probne unose (dva test-naloga "Anna Novoselova", jedan test-pacijent "Ervin Ginter", dva unosa "222"/"222", jedan "test"/"test", jedan dupliran test unos druge test-pacijentkinje). Ukupno 143.766 din. lažnog prometa je ušlo u analitiku kroz ove porudžbine (raspon jun–avgust 2026). Sve 12 su soft-obrisane (`deleted_at`) direktno u Supabase-u — ostaju u bazi radi istorije, ali se više ne broje.
- **Fix u kodu**: `deletePatient()` sada, odmah posle brisanja pacijenta, soft-briše i sve njegove (još nepobrisane) porudžbine — `js/patients.js`. Ubuduće brisanje test-pacijenta ili pravog pacijenta neće ostavljati "duh" porudžbine u Analitici.
- Napomena: `prescriptions` i `installments` nemaju kolonu za soft-delete, pa recepti/rate obrisanog pacijenta ostaju u bazi kao i do sada (nisu uključeni ni u jedan trenutni izveštaj po prometu, pa nisu praktičan problem) — ako zatreba, može se dodati istim `deleted_at` obrascem kasnije.

Zapušeno: `js/patients.js`, `FIXES.md`.

## TODO (Security hardening — сделать перед сдачей в эксплуатацию)
- Закрыть прямое чтение таблицы `users` (сейчас password читается через select) — перенести логин на RPC/Edge Function
- Ужесточить RLS policies на `patients`, `prescriptions`, `orders`, `order_frames`, `order_lenses`, `installments`, `order_prescriptions`, `lens_catalog` (сейчас `using(true)` / без RLS — anon key технически может читать/писать всё напрямую)
- Рассмотреть хеширование паролей вместо plain text

## TODO (функционал)
- [ ] Обсудить дальнейшие доработки с Анной
- [ ] Списки namena для окон/стёкол (`PURPOSES` в utils.js: za daljinu/za blizinu/za kompjuter/za stalno nošenje/progresivna/bifokalna) и для recepata (za daljinu/za blizinu/za računar/progresivno/kontaktna sočiva) исторически разные наборы строк — из-за этого группировка в карточке заказа иногда не находит совпадение (напр. "za kompjuter" vs "za računar"). Стоит унифицировать оба списка на один общий набор значений

## 2026-10-05 — форма заказа v2 (SQL выполнен Анной)
SQL (Supabase SQL Editor, проект `flxewreibnkyfoccfjtg`): `prescriptions.rx_from_client_words`, `prescriptions.rx_from_glasses` (boolean); `order_frames.comment`; `order_lenses.comment`, `order_lenses.eye` (OD/OS); `orders.cl_amount` (сумма КЛ до скидки в комбинированном заказе); новая таблица `order_cl_items` (несколько упаковок КЛ в заказе, RLS "allow all"); `lens_catalog.kind` — разрешены `frame` и `cl`.

- **Рецепт для близи из Add**: «+ Dodaj još recept» после рецепта с Add — Sph(OD/OS) = Sph + Add, Cyl/Ax/призма копируются, PD − 2 мм (монокулярный 32/32 → 31/31). Запятая/точка сохраняются как введены, `pl` = 0. Если Sph не распознан — оставляется исходный + предупреждение
- **Источник рецепта**: галочки «Po rečima klijenta» и «Po naočarima» — отдельной строкой после Ervin/Anna/Bojana, Enter их пропускает (используются редко); бейджи в карточке рецепта
- **«+ Novi recept» в форме заказа**: обычный попап рецепта поверх заказа (`#rx-modal.over-order`), после «Sačuvaj» рецепт(ы) привязываются к открытому заказу (`attachNewPrescriptionsToOrder`). Старая кнопка переименована в «+ Postojeći recept»
- **Комментарии** под каждой оправой и под каждой парой линз (`enter-skip`)
- **«Primeni recept»** на каждом рецепте → новый заказ с этим рецептом (`openOrderWithPrescriptions`)
- **«+ Porudžbina» / «+ Nova porudžbina»** → сразу привязаны рецепты с последней датой (`quickAddOrder`)
- **Enter**: фокус на дате → номер → шифр оправы (рецепты, назначения, «klijentov», комментарии, popust — пропускаются)
- **Комбинированный заказ** (`order_type = 'combined'`, кнопка «👓 + 👁 Oba»): очки + КЛ в одном заказе; включается автоматически, если привязаны рецепты и на очки, и на КЛ. Аналитика делит выручку: КЛ = `cl_amount` с той же скидкой, остаток — очки
- **КЛ**: Enter: дата → номер → Naziv → Cena → Količina → Sačuvaj; BC/диоптрии/срок замены — в свёрнутом блоке (заполняются BC/диоптриями из рецепта КЛ). «+ Drugo pakovanje» — вторая упаковка (OD/OS) со своей ценой. Старые колонки `orders.cl_*` заполняются для совместимости (первая упаковка)
- **Линзы для очков — пара OD/OS по 1 шт** (`order_lenses.eye`, qty 1): ввод OD копируется в OS, пока OS не изменён вручную («= OD» — снова связать). Enter после цены OD перескакивает связанный OS. Старые строки «× 2» при редактировании превращаются в пару (сумма та же)
- **Память цены**: по шифру оправы (`lens_catalog.kind='frame'`) и по названию КЛ (`kind='cl'`, + подсказки названий), как у линз. Автоцена теперь следует за вводом (шифр «12» → «1234» подставит цену 1234), ручную цену не перезаписывает
- Пустые строки оправ/линз/КЛ не сохраняются; ошибки при сохранении позиций теперь показываются (раньше молча)
- Изменённые файлы подключены с `?v=20261005` (сброс кэша)

Доработки по фидбэку (тот же день):
- OS-линза больше не серая — скопированные с OD значения выглядят как обычные заполненные (это реальная вторая линза к изготовлению); над строками OD/OS — подписи колонок
- Новая колонка «sa popustom» в строке линзы: цена за 1 шт после «pop. %» (только показ, Enter пропускает)
- «+ Dodaj još recept» с Add: после автоматического пересчёта на близь фокус сразу на «Sačuvaj» — один Enter сохраняет рецепт и открывает заказ
- Enter из поля с `enter-skip` (комментарий оправы/линз и т.п., если в него кликнули) теперь переходит к следующему обычному полю, а не стоит на месте (`initEnterNavigation()` в `js/utils.js`)
- `utils.js` теперь тоже подключён с `?v=`
- Оправа: Enter снова останавливается на галочке «klijentov» (пробел ставит/снимает), дальше — к следующему полю
- **Нормализация диоптрий в рецепте** (перенесено из CRM optometrist, `exam-clinical.js`): при выходе из поля Sph/Cyl/Add/Degr — `+0,5` → `+0,50`, `1.5` → `+1,50`, `−0,5` → `-0,50`, `0` → `0,00`; округление до шага 0,25 — если введено не по шагу (`-1,3` → `-1,25`), поле подсвечивается красным. Cyl с плюсом допустим (не подсвечивается — в Ginter плюсовые цилиндры частые); Ax вне 0–180 — красным. Add/Degr без знака плюс. Разделитель — запятая (как в остальной Ginter CRM). Текст вроде `pl` не трогается. Поля помечены `data-rx` в `crm.html`, обработчик `focusout` и `clearRxBad()` — в `js/utils.js`, стиль `.rx-bad` — в `css/crm.css`; подсветка сбрасывается при открытии формы

Запушено: `crm.html`, `css/crm.css`, `js/orders.js`, `js/prescriptions.js`, `js/patients.js`, `js/analytics.js`, `js/utils.js`, `FIXES.md`.

## 2026-10-06 — даты «только год» / «неизвестно» (SQL выполнен Анной)
SQL: `prescriptions.rx_date` — снят NOT NULL; новые колонки `patients.visit_date_prec`, `prescriptions.rx_date_prec`, `orders.order_date_prec` (`'day' | 'year' | 'unknown'`, по умолчанию `'day'` — все старые записи остались с точной датой).

- **Формы пациента, рецепта и заказа**: рядом с полем даты переключатель «Datum / Godina / ?». «Godina» — вводится только год (хранится как `YYYY-01-01` + `prec='year'`), «?» — дата неизвестна (`null` + `prec='unknown'`). Кнопки переключателя Enter пропускает; поле года — в цепочке Enter. Выбор наследуется по цепочке пациент → рецепт → заказ (`pendingQuickAddDate` теперь `{date, prec}`), «+ Dodaj još recept» и «+ Novi recept» из заказа тоже переносят его. Пустой/неверный год — сообщение, без сохранения
- **Отображение**: «2021. g.» / «datum nepoznat» в карточках, списке пациентов, Porudžbine, Pregledi, Dugovanja, списке рецептов в заказе (`fmtDateP()`, `rxDateLabel()`). Сортировка: без даты — в конце (`nullsFirst: false`)
- **Аналитика**: «только год» — в годовом графике в своём году; в месячном не попадает в месяцы, под графиком строка «2021: + N porudžbina bez meseca, X RSD». «Без даты» — не на графиках, но во всех остальных цифрах, строка «Bez datuma: N porudžbina, X RSD». Месячный отчёт, проверка дублей и «от осмотра до заказа» — только точные даты
- Общие функции в `js/utils.js`: `initDatePrec`, `setDatePrec`, `setDateVal`, `getDateVal`, `fmtDateP`; стили `.date-prec*` в `css/crm.css`; `openModal()` фокусирует первое видимое поле
- `?v=20261006` на изменённых файлах

Запушено: `crm.html`, `css/crm.css`, `js/utils.js`, `js/patients.js`, `js/prescriptions.js`, `js/orders.js`, `js/analytics.js`, `FIXES.md`.

- Раздел **Porudžbine** (верхняя вкладка): при открытии курсор сразу в поле «Broj porudžbine» (`switchSection()` в `js/nav.js`); `nav.js` подключён с `?v=20261006`

## 2026-10-27 — Analitika: okviri i stakla po periodima
- Новый блок внизу раздела Analitika (`js/analytics-fl.js`, вызывается из `loadAnalyticsSection()` через `renderFlBlock()`), без новых запросов к БД:
  - переключатель Mesečno (последние 24 мес.) / Godišnje
  - 5 плиток: текущий год с 1 января по сегодня против того же периода прошлого года — promet, broj porudžbina, prosečna porudžbina, prosečna cena okvira, prosečan par stakala
  - stacked-график (Chart.js): okviri / stakla / sočiva / izrada по прайсу (общий % скидки заказа не вычитается — он в Promet)
  - таблица по периодам: porudžbine, od toga sočiva, promet, prosečna porudžbina, prodato okvira, klijentovih, okviri ukupno, prosečan okvir, stakla ukupno, prosečan par, sočiva, izrada
  - доли okvira (5 ценовых razreda) и stakala по цене за 1 kom. (6 razreda): по годам с 2024 или по последним 12 месяцам
- Даты: «samo godina» — только в годовом режиме; «nepoznat» — не учитывается
- `?v=20261027c` для `analytics.js` и `analytics-fl.js`

Запушено: `crm.html`, `js/analytics.js`, `js/analytics-fl.js`, `FIXES.md`.

## 2026-10-28 — Bezbednost, katalog okvira, rezervacije sa sajta, analitika sajta
SQL выполнен Анной.
- **Bezbednost**: вход через Supabase Auth (`anna@ / bojana@ / ervin@ginter-crm.local`), регистрация закрыта. RLS `staff_only` через `public.is_staff()` на всех таблицах; у anon нет доступа к данным; `verify_login` и таблица `users` закрыты. Проверено: anon — отказ, чужой авторизованный — 0 строк
- **Katalog** (вкладка): таблица `frames` (фото в bucket `frame-photos`, бренд/модель/šifra, пол, оптика/солнце/детские, материал, цвет, размер, линзы солнцезащитных, скидка akcija/ucenjeno с причиной, klip-on), подсказки бренда/модели/цвета, кнопка «Dodaj opis» — описание на 4 языках (`js/catalog.js`, `js/catalog-desc.js`, `css/catalog.css`)
- **Rezervacije** (вкладка): `frame_reservations`, статусы Nova / Kontaktirani / Odložena / Kupljena / Otkazana, бейдж новых. Из «Kupljena» — «Kreiraj porudžbinu»: пациент ищется по телефону или создаётся, заказ помечается `orders.source='sajt'` + `reservation_id`, в карточке заказа — «🌐 Sa sajta», оправа снимается с сайта (`is_sold`) (`js/reservations.js`)
- Edge Function `reserve-frame`: приём брони с сайта, антиспам (honeypot, лимиты), уведомление Анне в Telegram с фото оправы
- **Analitika → Prodaja sa sajta** (`js/analytics-site.js`): брони всего / в работе, куплено / отменено, конверсия, оборот и средний заказ с сайта, таблица за 12 месяцев
- `?v=20261028*` на новых/изменённых файлах

Запушено: `crm.html`, `js/auth.js`, `js/nav.js`, `js/catalog.js`, `js/catalog-desc.js`, `js/reservations.js`, `js/analytics-site.js`, `css/catalog.css`, `FIXES.md`.
