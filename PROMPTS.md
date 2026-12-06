# Промпты для арта — «Волшебные шахматы 2 · Подводный мир»

Арт вшит в игру: `mockups/{sprites,food,foes,decor}` → `tools/build_art.py` → блок `/*ART-BEGIN*/ … /*ART-END*/` в `index.html`.

**Стиль, который дал чистый результат (добавлять в конец каждого промпта):**

> glossy 3D Pixar-style animation render, plain flat solid light aqua background, perfectly uniform and empty: no corals, no castles, no sand, no bubbles, no other fish, no plants, no text, no shadows. Whole body fully inside the frame with empty margin on all sides.

Фон вырезается `tools/cutout.py` (заливка от краёв, `thresh=42`; для Берты `thresh=18`).

Аудитория — дети 5–8 лет: никакой жути, зубы только улыбчивые.

**Правило анатомии:** персонажи — рыбы. Никаких ног, рук и человеческой стойки: плавают горизонтально, плавники работают как плавники. У акулы-молота ровно два глаза — по одному на каждом конце молота.

**Проверка кадра:** после генерации смотреть кадр целиком — лишние глаза, руки, «плечи», торс.

---

## Главная героиня — Молотуша (акула-молот, девочка)

### База (нейтральная, плывёт)
> Cute friendly female hammerhead shark character, glossy 3D Pixar-style animation render. Grey-blue body with white speckles on the back, white belly, wide flat hammer-shaped head with exactly TWO big bright blue eyes with long black eyelashes, one eye at each end of the hammer. A pink hibiscus flower on the side of her head, a thin necklace with a small pink scallop shell pendant. She swims horizontally, body stretched left to right, tail on the left side, head on the right, looking at the viewer. Fish anatomy only: fins and tail only, no arms, no legs, no hands, no human shoulders, no standing upright. + стиль

### Варианты — к базовому описанию добавляется одна строка
| Ключ в `ART` | Момент в игре | Добавка к промпту |
| --- | --- | --- |
| `heroProfile` | меню, магазин подарков | calm confident smile, looking straight at the viewer |
| `heroHappy` | победа, подарок | joyful open-mouth smile, bright sparkling eyes |
| `heroSad` | ошибка | sad disappointed expression, drooping fins, downturned mouth |
| `heroEat` | ест | mouth wide open mid-bite, excited grin |
| `heroTeacher` | задание и объяснение в уроке | warm kind smile, mouth slightly open as if explaining something, all fins relaxed and tucked naturally against the body |
| `heroWise` | подсказка | thoughtful clever expression, knowing smile |
| `heroSneaky` | съела фигуру игрока | mischievous narrowed eyes, sly smirk |
| `heroEnvy` | не хватает монет | pouting envious expression, side glance |
| `heroShare` | верный ответ, награда | happy generous smile, holding a small silver fish in her mouth |
| `heroLastBite` | бросок к еде в рифе | mouth wide open about to bite, eyes locked on a small fish in front of her |

### Аватар (шапка меню)
> Cute friendly female hammerhead shark character, glossy 3D Pixar-style animation render. Grey-blue skin with white speckles, white underside. Portrait of the head only, seen from the front: wide flat hammer-shaped head with exactly TWO big bright blue eyes with long black eyelashes, one eye at each end of the hammer, small smiling mouth in the middle. A pink hibiscus flower on the side of her head, a thin necklace with a small pink scallop shell pendant barely visible at the bottom edge. Head fills the frame and is cropped at the neck: no body below, no torso, no shoulders, no arms, no hands, no legs, no fins hanging down like limbs. Fish anatomy only. + стиль

### Перекраски (магазин, 6 цветов)
Голубая (стандарт), синяя, фиолетовая, розовая, золотая, радужная — в коде это `hue-rotate` фильтр.

---

## Питомцы (5)

### Угорь Уго
> A cute cartoon moray eel peeking out of a hole in coral rock, long wavy green body, goofy friendly face, tiny teeth, curious expression

### Краб Клешня
> A cute cartoon red crab with one oversized claw raised in greeting, standing on sandy sea floor, round shell, happy eyes on stalks

### Скат Летун
> A cute cartoon stingray gliding gracefully, flat diamond-shaped blue-purple body, smiling face on top, long thin tail, wings mid-flap like flying underwater

### Барракуда Куды
> A cute cartoon barracuda, long silver streamlined body, playful grin with tiny teeth, speedy dynamic pose with motion bubbles, not menacing

### Акула Малышка
> A cute baby shark, small chubby grey body, huge sparkling eyes, tiny fins, innocent sweet smile, the cutest character of the set

---

## Боссы — противники в финальных партиях (от слабого к сильному)

### 1. Катран Коля (самый слабый, мелкий и дерзкий)
> A tiny cute spiny dogfish shark, small dark-grey body with white spots, mischievous smirk, oversized personality despite small size, cheeky pose

### 2. Мако Макс (быстрый)
> A cute cartoon shortfin mako shark, sleek metallic blue body, streamlined torpedo shape, confident speedster grin, speed lines and bubbles

### 3. Тупорылая Тима (сильная, пыхтит)
> A cute cartoon bluntnose sixgill shark, bulky brownish body, blunt rounded snout, serious concentrated expression, flexing fins like muscles

### 4. Тигровая Тигра (очень сильная)
> A cute cartoon tiger shark, large body with dark vertical stripes, confident smug expression, powerful but still friendly-looking

### 5. Белая Берта (финальный босс, королева океана)
> A majestic great white shark, large powerful white-and-grey body, regal confident expression, slight friendly smile, wearing a tiny coral crown, queen of the ocean

---

## Корм (18)

### Червячок (ползает по дну)
> A cute pink cartoon worm wiggling on sandy sea floor, silly happy face, wavy S-shaped body

### 9 коралловых рыбок (плавают, съедаются за уроки)
Каждая — отдельный промпт, общая часть: `small cute cartoon tropical fish, side view, swimming pose`:

1. **Рыбка-клоун** — orange with white stripes (clownfish)
2. **Губан** — bright green wrasse
3. **Рыба-бабочка** — yellow butterflyfish with black eye band
4. **Рыба-ангел** — blue-purple angelfish with flowing fins
5. **Кардинал** — bright red cardinalfish
6. **Дамсель** — electric blue damselfish
7. **Мандаринка** — psychedelic orange-blue-green mandarinfish pattern
8. **Крылатка** — lionfish with striped fan fins (красивая, не страшная)
9. **Бычок** — sandy-colored goby sitting on the bottom

### Кальмар (выпускает чернила, потом его едят)
> A cute pinkish cartoon squid, torpedo body with fins, big round eyes, short tentacles, swimming pose

### Чайка (падает сверху)
> A funny cartoon seagull floating on the water surface, seen from the side, slightly surprised expression

### Рак-отшельник (ползает по дну)
> A cute cartoon hermit crab with a spiral shell, peeking out with big eyes, small claws

### Креветка (прыгает)
> A cute pink-orange cartoon shrimp, curved body, long antennae, mid-hop jumping pose

### Медуза (пульсирует)
> A cute translucent pink-purple cartoon jellyfish, glowing gently, long flowing tentacles, innocent face inside the bell

### Осьминог (выпускает чернила, потом его едят)
> A cute purple cartoon octopus with big round eyes, curly tentacles, puffing out a dark ink cloud around itself, surprised expression

### Чернильное облако
> A dark purple-black ink cloud underwater, semi-transparent swirls, cartoon style, dissolving edges

### Куриная ножка (падает сверху, «кто-то кинул в море»)
> A cartoon roasted chicken drumstick with crispy golden skin, falling through water with bubbles trailing above it, slightly absurd and funny

### Тунец (награда за победу над боссом — «очень вкусный»)
> A big shiny blue-silver cartoon tuna fish on an ice plate, appetizing, sparkling, trophy-like presentation, celebration dinner

---

## Антагонисты мини-сцен

### Мурена (опасность в заданиях «спаси фигуру»)
> A cartoon moray eel lurking in a dark reef crevice, slightly menacing but still kid-friendly, green-brown spotted body, open mouth with small teeth

### Водолаз (отгоняем от гнезда)
> A cute cartoon scuba diver in yellow diving suit, round helmet with glass, flippers, oxygen tank, looking around curiously, harmless explorer

### Крючок с наживкой (не попадись!)
> A shiny cartoon fishing hook dangling from a line into the water, with a wriggling worm as bait, sparkling deceptively, slight danger vibe but not scary

---

## Окружение и декор рифа

- **Коралл** — bright branching pink-orange coral cluster
- **Актиния** — purple sea anemone with waving tentacles, tiny clownfish inside
- **Сундук сокровищ** — old wooden treasure chest with gold coins, half-open, barnacles
- **Жемчужина в раковине** — open oyster shell with a glowing pearl
- **Домик для питомцев** — cozy little underwater house made of a big shell, door and windows, warm light inside
- **Гамак из водорослей** — seaweed hammock swaying between two rocks
- **Ночник-рыбка** — small anglerfish with a glowing lantern, night mode
- **Жемчужная гирлянда** — string of glowing pearls hanging like a garland
- **Фон рифа** — underwater coral reef scene, sandy bottom, sun rays from above, bubbles, colorful corals on the sides, calm and bright, game background art, wide format
