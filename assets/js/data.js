/* FRAMELOOP — archive data
 * 演示数据：影像素材为 CC 授权图库静帧，用于版式与交互演示。
 */

const CATEGORIES = [
  { id: "city",      name: "城市夜景",   en: "City & Night",      desc: "霓虹、雾汽与深夜街道的光线实验。" },
  { id: "brand",     name: "品牌广告",   en: "Brand & Product",   desc: "产品特写、材质布光与可复用的商业镜头。" },
  { id: "nature",    name: "自然纪录",   en: "Nature & Doc",      desc: "航拍、长焦与真实感的气候叙事。" },
  { id: "portrait",  name: "人像与角色", en: "Portrait & Cast",   desc: "面部一致性、逆光与情绪调度。" },
  { id: "abstract",  name: "概念与抽象", en: "Concept & Abstract", desc: "光学瑕疵、散景与材质的抽象构成。" },
  { id: "type",      name: "字体与图形", en: "Type & Graphic",    desc: "字形生成、版式动效与品牌标识。" },
  { id: "space",     name: "空间与建筑", en: "Space & Architecture", desc: "混凝土、光线与建筑漫游镜头。" },
  { id: "music",     name: "音乐现场",   en: "Music & Live",      desc: "舞台光、节奏剪辑与现场氛围。" },
];

const MODELS = [
  { id: "sora-2",      name: "Sora 2",           vendor: "OpenAI" },
  { id: "veo-3",       name: "Veo 3.1",          vendor: "Google DeepMind" },
  { id: "runway-g4",   name: "Gen-4",            vendor: "Runway" },
  { id: "kling-25",    name: "Kling 2.5",        vendor: "快手可灵" },
  { id: "hailuo-02",   name: "Hailuo 02",        vendor: "MiniMax" },
  { id: "pika-22",     name: "Pika 2.2",         vendor: "Pika Labs" },
];

const CREATORS = [
  { id: "northloop",  name: "Northloop",      handle: "@northloop",   bio: "东京 / 夜景与城市长焦，偏爱钠灯的暖橙。", tone: 1 },
  { id: "halcyon",    name: "Halcyon Studio", handle: "@halcyon.std", bio: "上海 / 商业影像工作室，专攻产品材质与布光。", tone: 2 },
  { id: "mori",       name: "Mori Film",      handle: "@mori.film",   bio: "温哥华 / 自然纪录方向，航拍与延时。", tone: 3 },
  { id: "yuki",       name: "Yuki Ando",      handle: "@yuki_ando",   bio: "京都 / 人像与角色一致性实验。", tone: 4 },
  { id: "pale",       name: "Pale Signal",    handle: "@pale.signal", bio: "柏林 / 抽象光学，喜欢镜头缺陷。", tone: 5 },
  { id: "grid",       name: "Grid Office",    handle: "@grid.office", bio: "首尔 / 字体、网格与版式动效。", tone: 6 },
  { id: "atelier",    name: "Atelier Mo",     handle: "@atelier.mo",  bio: "巴黎 / 建筑空间与自然光研究。", tone: 7 },
  { id: "lowend",     name: "Low End",        handle: "@lowend",      bio: "洛杉矶 / 音乐视觉与现场切片。", tone: 8 },
  { id: "ninevolt",   name: "Nine Volt",      handle: "@ninevolt",    bio: "香港 / 城市结构，喜欢仰角与钢索。", tone: 9 },
  { id: "fogbank",    name: "Fogbank",        handle: "@fogbank",     bio: "雷克雅未克 / 海岸与极端天气。", tone: 10 },
  { id: "softmachine", name: "Soft Machine",  handle: "@soft.machine", bio: "杭州 / 桌面商业，材质与慢镜。", tone: 11 },
];

const WORKS = [
  {
    id: "after-last-train", title: "末班车之后", en: "After the Last Train",
    cat: "city", creator: "northloop", model: "sora-2",
    date: "2026-12-09", duration: 8, aspect: "16:9", res: "1920×1080", fps: 24, seed: "8812-04",
    tags: ["夜景", "雾气", "长焦", "胶片颗粒"],
    brief: "凌晨一点的空站台，钠灯在薄雾里散开，列车尾灯缩成一颗橙点。",
    prompt: "A deserted commuter platform at 01:40, sodium lamps bleeding through low fog, the last train's tail lights receding into the tunnel, 35mm anamorphic lens, fine halation, cold amber grade, very slow push-in, 24fps, no people."
  },
  {
    id: "blue-hour-bridge", title: "蓝调桥影", en: "Blue Hour Bridge",
    cat: "city", creator: "ninevolt", model: "veo-3",
    date: "2026-12-06", duration: 10, aspect: "16:9", res: "1920×1080", fps: 24, seed: "4120-77",
    tags: ["蓝调时刻", "桥梁", "仰角", "结构"],
    brief: "蓝调时刻的悬索桥，钢索在渐暗的天空里拉出锐利的斜线。",
    prompt: "Low-angle dolly beneath a suspension bridge at blue hour, steel cables cutting sharp diagonals across a gradient dusk sky, distant traffic bokeh, faint mist, subtle camera drift, cinematic 2.39:1 framing feel, cool cyan shadows."
  },
  {
    id: "grid-city", title: "网格城市", en: "Grid City",
    cat: "city", creator: "northloop", model: "runway-g4",
    date: "2026-11-28", duration: 6, aspect: "16:9", res: "1920×1080", fps: 30, seed: "2201-13",
    tags: ["黑白", "俯瞰", "建筑", "高反差"],
    brief: "黑白高空俯瞰，楼群像电路板一样排列，云影缓慢掠过。",
    prompt: "High-altitude aerial over a dense monochrome skyline, skyscrapers reading as circuit traces, slow cloud shadows sweeping across the grid, hard contrast black and white, gentle parallax drift, architectural documentary tone."
  },
  {
    id: "old-town-noon", title: "旧城正午", en: "Old Town Noon",
    cat: "city", creator: "atelier", model: "kling-25",
    date: "2026-11-21", duration: 7, aspect: "9:16", res: "1080×1920", fps: 24, seed: "7734-09",
    tags: ["竖屏", "街景", "侧光", "欧洲"],
    brief: "旧城窄巷的正午侧光，墙面被切成明暗两半，行人只剩影子。",
    prompt: "Vertical street portrait of a European old-town alley at noon, hard sidelight bisecting sun-bleached facades, a single passer-by reduced to a long shadow, warm stone tones, 50mm, slight handheld sway, 9:16."
  },
  {
    id: "desk-protocol", title: "工作台协议", en: "Desk Protocol",
    cat: "brand", creator: "halcyon", model: "veo-3",
    date: "2026-12-08", duration: 6, aspect: "16:9", res: "1920×1080", fps: 30, seed: "5501-22",
    tags: ["产品", "手部", "桌面", "俯拍"],
    brief: "俯拍工作台，手在键盘上落下的瞬间，咖啡杯沿还冒着热气。",
    prompt: "Top-down commercial shot of a designer's desk, hands entering frame to type on a laptop, steam curling off a ceramic cup, soft window light raking across oak, shallow focus falloff, subtle 0.5x slow motion, clean lifestyle grade."
  },
  {
    id: "chrome-revival", title: "镀铬复兴", en: "Chrome Revival",
    cat: "brand", creator: "halcyon", model: "kling-25",
    date: "2026-12-04", duration: 9, aspect: "9:16", res: "1080×1920", fps: 24, seed: "9903-31",
    tags: ["竖屏", "汽车", "镀铬", "复古"],
    brief: "老爷车的镀铬格栅在夕阳里反光，镜头沿车身缓慢滑过。",
    prompt: "Vertical automotive beauty shot gliding along the chrome grille of a 1930s sedan at golden hour, sun flares blooming off polished metal, dust motes in warm air, slow lateral truck move, shallow depth of field, retro editorial grade, 9:16."
  },
  {
    id: "morning-extraction", title: "晨间萃取", en: "Morning Extraction",
    cat: "brand", creator: "softmachine", model: "hailuo-02",
    date: "2026-11-30", duration: 5, aspect: "16:9", res: "1920×1080", fps: 30, seed: "3388-07",
    tags: ["食品", "微距", "晨光", "生活方式"],
    brief: "法压壶压下的瞬间，咖啡油脂翻涌，晨光穿过玻璃杯。",
    prompt: "Macro tabletop shot of a French press plunger descending, crema swirling in backlit glass, morning sun flare through a window, linen and dried flowers softly out of focus in the background, warm neutral grade, tactile slow motion."
  },
  {
    id: "berry-glaze", title: "莓果糖衣", en: "Berry Glaze",
    cat: "brand", creator: "softmachine", model: "pika-22",
    date: "2026-11-24", duration: 5, aspect: "16:9", res: "1600×900", fps: 24, seed: "1107-45",
    tags: ["微距", "食品", "高饱和", "广告"],
    brief: "糖霜覆在树莓表面，光扫过时颗粒像雪一样亮起来。",
    prompt: "Extreme macro of frosted raspberries dusted with sugar, a soft light sweep revealing crystalline texture, juicy magenta highlights against a pale background, hyper-detailed food commercial look, very shallow depth of field."
  },
  {
    id: "paper-and-symbol", title: "纸与符号", en: "Paper & Symbol",
    cat: "brand", creator: "grid", model: "runway-g4",
    date: "2026-11-18", duration: 6, aspect: "16:9", res: "1920×1080", fps: 24, seed: "6620-18",
    tags: ["黑白", "文具", "平铺", "极简"],
    brief: "黑白平铺的纸张与墨盒，物件之间的间距被精确到毫米。",
    prompt: "Overhead black-and-white still life of paper, ink cartridges and a mechanical keyboard arranged on a white sweep, precise millimeter spacing, single soft box from the left, matte paper texture, silent product editorial, tiny camera creep."
  },
  {
    id: "fog-route", title: "雾行公路", en: "Fog Route",
    cat: "nature", creator: "mori", model: "veo-3",
    date: "2026-12-07", duration: 10, aspect: "16:9", res: "1920×1080", fps: 24, seed: "4488-02",
    tags: ["雾气", "公路", "车拍", "森林"],
    brief: "清晨林间公路，车灯切开浓雾，光柱缓慢前移。",
    prompt: "Car-mounted shot down a forest road at dawn, headlights carving volumetric shafts through dense fog, wet asphalt reflections, fir silhouettes sliding past, steady forward motion, cool green shadows with warm highlight bloom, filmic."
  },
  {
    id: "tide-survey", title: "潮汐测绘", en: "Tide Survey",
    cat: "nature", creator: "mori", model: "sora-2",
    date: "2026-12-02", duration: 8, aspect: "16:9", res: "1920×1080", fps: 30, seed: "7755-16",
    tags: ["航拍", "海岸", "俯视", "青绿"],
    brief: "垂直俯拍海岸线，白浪一层层推开，海水从青绿过渡到深蓝。",
    prompt: "Nadir aerial of a rocky coastline, white foam rings expanding in rhythm, water gradient shifting from turquoise shallows to deep navy, gulls as tiny specks, slow rotation, documentary clarity, high dynamic range."
  },
  {
    id: "spherical-specimen", title: "球状标本", en: "Spherical Specimen",
    cat: "nature", creator: "mori", model: "veo-3",
    date: "2026-11-26", duration: 9, aspect: "16:9", res: "1920×1080", fps: 24, seed: "9021-58",
    tags: ["微距", "植物", "纹理", "静物"],
    brief: "俯拍的仙人掌球体，刺在柔光里排成精确的螺旋，像一件几何标本。",
    prompt: "Top-down macro of a small spherical cactus in a white ceramic cup, spines arranged in precise Fibonacci spirals, soft diffused window light, shallow depth of field falling off across the rim, muted warm neutral palette, extremely slow zoom in."
  },
  {
    id: "rocks-and-sea", title: "礁石与海", en: "Rocks & Sea",
    cat: "nature", creator: "fogbank", model: "kling-25",
    date: "2026-11-20", duration: 6, aspect: "9:16", res: "1080×1920", fps: 24, seed: "3012-11",
    tags: ["竖屏", "海浪", "慢门", "礁石"],
    brief: "竖幅的海浪拍在礁石上，水花在慢门下化成一层白纱。",
    prompt: "Vertical long-exposure style seascape, waves breaking over dark basalt rocks, spray rendered as soft white veils, overcast diffuse light, muted teal and slate palette, very slow shutter feel, 9:16 composition."
  },
  {
    id: "golden-savanna", title: "金色草原", en: "Golden Savanna",
    cat: "nature", creator: "fogbank", model: "sora-2",
    date: "2026-11-14", duration: 7, aspect: "16:9", res: "1920×1080", fps: 24, seed: "5544-25",
    tags: ["暖调", "草原", "剪影", "史诗"],
    brief: "黄昏草原，孤树剪影与低垂云层，风吹过金色的草。",
    prompt: "Wide savanna at dusk, a single acacia silhouette against layered storm clouds, golden grass rippling in wind, warm dust haze, epic landscape composition, slow lateral pan, subtle film grain."
  },
  {
    id: "backlit-field", title: "逆光金田", en: "Backlit Field",
    cat: "portrait", creator: "yuki", model: "veo-3",
    date: "2026-12-05", duration: 7, aspect: "16:9", res: "1920×1080", fps: 24, seed: "6621-40",
    tags: ["逆光", "人像", "浅景深", "金色"],
    brief: "逆光下的侧脸，发丝边缘被镀上一层金，背景化成奶油般的散景。",
    prompt: "Backlit medium close-up of a woman in a sunlit field, rim light igniting loose strands of hair, warm golden haze, background dissolved into creamy bokeh, 85mm f/1.4, gentle handheld breathing, skin texture preserved, editorial portrait grade."
  },
  {
    id: "two-in-fog", title: "雾中双影", en: "Two in the Fog",
    cat: "portrait", creator: "yuki", model: "runway-g4",
    date: "2026-11-22", duration: 6, aspect: "9:16", res: "1080×1920", fps: 30, seed: "8890-03",
    tags: ["竖屏", "剪影", "彩雾", "概念"],
    brief: "两个人影站在彩色烟雾里，轮廓被光晕吞掉一半。",
    prompt: "Vertical conceptual shot of two figures standing in colored smoke, silhouettes half-swallowed by magenta and cyan haze, backlight defining edges, slow drifting particles, mysterious fashion-film mood, 9:16."
  },
  {
    id: "bokeh-poem", title: "散景之诗", en: "Bokeh Poem",
    cat: "abstract", creator: "pale", model: "pika-22",
    date: "2026-12-03", duration: 5, aspect: "16:9", res: "1920×1080", fps: 30, seed: "1234-56",
    tags: ["散景", "失焦", "光斑", "抽象"],
    brief: "完全失焦的彩色光斑缓慢漂移，像一段被记住的旋律。",
    prompt: "Fully defocused bokeh field, overlapping circles of colored light in pink, teal and amber drifting slowly, gentle chromatic bloom, no subject, meditative abstract motion, anamorphic bokeh shaping."
  },
  {
    id: "rain-window", title: "雨窗折射", en: "Rain Window",
    cat: "abstract", creator: "pale", model: "hailuo-02",
    date: "2026-11-27", duration: 6, aspect: "16:9", res: "1920×1080", fps: 24, seed: "7788-12",
    tags: ["雨滴", "折射", "城市", "失焦"],
    brief: "雨滴挂在玻璃上，把窗外的城市折成一颗颗倒立的小世界。",
    prompt: "Macro of raindrops on a window pane, each droplet refracting an inverted fragment of city lights, slow rack focus from glass surface to street beyond, cool desaturated palette with warm pinpoint highlights, contemplative."
  },
  {
    id: "leaf-section", title: "叶脉切片", en: "Leaf Section",
    cat: "abstract", creator: "pale", model: "runway-g4",
    date: "2026-11-16", duration: 5, aspect: "9:16", res: "1080×1920", fps: 24, seed: "4455-19",
    tags: ["竖屏", "植物", "微距", "色块"],
    brief: "叶片的微观结构被放大成色块，蓝与黄在同一画面里对峙。",
    prompt: "Vertical abstract macro of a leaf surface, veins reading as bold graphic lines, saturated yellow-green against deep indigo shadows, high contrast, slow lateral drift, botanical texture as pure composition, 9:16."
  },
  {
    id: "type-specimen", title: "字形标本 S", en: "Type Specimen S",
    cat: "type", creator: "grid", model: "sora-2",
    date: "2026-12-10", duration: 8, aspect: "16:9", res: "1920×1080", fps: 30, seed: "0001-99",
    tags: ["字体", "网格", "黑白", "版式"],
    brief: "字形样张在网格上逐格亮起，标尺与字重标注跟着一起呼吸。",
    prompt: "Typography specimen plate on a white grid, multiple weights of the letter S revealing one by one, measurement rules and baseline marks animating in, black ink on matte paper, precise graphic-design motion, top-down locked camera."
  },
  {
    id: "concrete-line", title: "混凝土的线", en: "Concrete Line",
    cat: "space", creator: "atelier", model: "veo-3",
    date: "2026-12-01", duration: 9, aspect: "16:9", res: "1920×1080", fps: 24, seed: "5512-08",
    tags: ["建筑", "光影", "极简", "混凝土"],
    brief: "清水混凝土墙面上，一道光缝缓慢移动，把空间切成两半。",
    prompt: "Minimal architectural study, hard sunlight slicing a board-formed concrete wall, a thin band of light traveling as the camera dollies laterally, deep shadow blocks, dust in the beam, silent monumental atmosphere, neutral grade."
  },
  {
    id: "green-window", title: "绿窗", en: "Green Window",
    cat: "space", creator: "atelier", model: "kling-25",
    date: "2026-11-23", duration: 6, aspect: "9:16", res: "1080×1920", fps: 24, seed: "9077-14",
    tags: ["竖屏", "室内", "窗", "植被"],
    brief: "老窗框外是层层叠叠的绿，室内只剩下一小片安静的光。",
    prompt: "Vertical interior shot looking out through an old wooden window frame, layered green foliage beyond, dim room and a pool of soft daylight on the sill, dust motes drifting, quiet contemplative mood, 9:16."
  },
  {
    id: "tower-and-tree", title: "铁塔与树", en: "Tower & Tree",
    cat: "space", creator: "atelier", model: "runway-g4",
    date: "2026-11-12", duration: 7, aspect: "16:9", res: "1920×1080", fps: 24, seed: "6712-33",
    tags: ["城市", "历史建筑", "侧光", "构图"],
    brief: "铁塔在树影后面露出半截，午后侧光把立面的雕花照得很清楚。",
    prompt: "Telephoto framing of an iron tower partly veiled by bare tree branches, warm afternoon sidelight raking ornate stone facades, compressed depth, gentle parallax as the camera trucks left, European city atmosphere."
  },
  {
    id: "sound-pressure", title: "声压", en: "Sound Pressure",
    cat: "music", creator: "lowend", model: "sora-2",
    date: "2026-11-19", duration: 8, aspect: "16:9", res: "1920×1080", fps: 60, seed: "3344-77",
    tags: ["舞台", "光束", "氛围", "音乐"],
    brief: "舞台光束在烟雾里炸开，人群只剩下举起的手臂和光斑。",
    prompt: "Concert stage shot from the crowd, volumetric light beams piercing haze, silhouetted hands raised, lens flare and light bloom on every pulse, high frame rate feel, deep blacks with saturated magenta and cyan, immersive live energy."
  },
];

const FEATURED = ["after-last-train", "desk-protocol", "tide-survey", "type-specimen"];

const STATS = { works: WORKS.length, categories: CATEGORIES.length, models: MODELS.length, creators: CREATORS.length };
