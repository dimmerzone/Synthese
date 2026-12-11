import { CaseStudy, ServiceItem, SiteContentConfig, SiteStateBundle, ThemePalette } from '../types';

export const DEFAULT_THEME_PALETTES: ThemePalette[] = [
  {
    id: 'obsidian_amber',
    name: 'Obsidian & Volcanic Amber',
    nameRu: 'Обсидиан и вулканический янтарь',
    primary: '#FF5722',
    accent: '#FFA000',
    darkBg: '#070709',
    glowColor: 'rgba(255, 87, 34, 0.22)',
    badge: 'Signature Studio'
  },
  {
    id: 'cyber_violet',
    name: 'Cyber Violet & Magenta',
    nameRu: 'Кибер неон & пурпур',
    primary: '#9333EA',
    accent: '#EC4899',
    darkBg: '#090714',
    glowColor: 'rgba(147, 51, 234, 0.22)',
    badge: 'Generative AI'
  },
  {
    id: 'quantum_emerald',
    name: 'Quantum Emerald & Cyan',
    nameRu: 'Квантовый изумруд & циан',
    primary: '#10B981',
    accent: '#06B6D4',
    darkBg: '#050E0B',
    glowColor: 'rgba(16, 185, 129, 0.22)',
    badge: 'High-Tech XR'
  },
  {
    id: 'solar_gold',
    name: 'Titanium & Imperial Gold',
    nameRu: 'Титан & золотой монолит',
    primary: '#EAB308',
    accent: '#F97316',
    darkBg: '#0A0A0B',
    glowColor: 'rgba(234, 179, 8, 0.22)',
    badge: 'Luxury Commercials'
  },
  {
    id: 'crimson_pulse',
    name: 'Crimson Plasma & Ruby',
    nameRu: 'Багровый пульс & рубин',
    primary: '#EF4444',
    accent: '#F43F5E',
    darkBg: '#0C0607',
    glowColor: 'rgba(239, 68, 68, 0.22)',
    badge: 'Avant-Garde'
  }
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-01',
    enabled: true,
    num: '01',
    title: 'Creative & Art Direction',
    titleRu: 'Креатив и арт-дирекшен',
    description: 'Bespoke conceptual treatments, visual identity design, storyboards, and comprehensive directorial visions tailored to the brand DNA.',
    descriptionRu: 'Разработка креативной концепции, визуальный язык, покадровая раскадровка и целостное авторское видение под задачу бренда.',
    iconType: 'google_ads',
    deliverables: ['Concept & Treatment', 'Visual Language & Moodboards', 'Storyboard & Pre-visualization', 'Directorial Supervision'],
    deliverablesRu: ['Концепция и авторский тритмент', 'Визуальный язык и мудборды', 'Раскадровка и превизуализация', 'Режиссерский супервайзинг'],
    metricStat: 'Master',
    metricLabel: 'Art Direction Standard',
    imageUrl: ''
  },
  {
    id: 'srv-02',
    enabled: true,
    num: '02',
    title: 'Commercial Video Production',
    titleRu: 'Рекламный видеопродакшн',
    description: 'Cinematic brand campaigns and staged storytelling: directorial vision, high-speed camera motion, location production, and fine grading.',
    descriptionRu: 'Постановочные рекламные и имиджевые фильмы: режиссура, кинематографическая эстетика, съемочные смены и авторский постпродакшн.',
    iconType: 'video_production',
    deliverables: ['Director Treatment & Scripting', 'Casting & Location Scouting', 'High-Speed Cinebot Motion', 'Color Grading & Sound Design'],
    deliverablesRu: ['Режиссерский тритмент и сценарий', 'Кастинг и скаутинг локаций', 'Высокоскоростная киносъемка', 'Цветокоррекция и саунд-дизайн'],
    metricStat: 'Cinema 4K',
    metricLabel: 'Production Standard',
    imageUrl: ''
  },
  {
    id: 'srv-03',
    enabled: true,
    num: '03',
    title: 'CGI & VFX',
    titleRu: 'CGI и VFX',
    description: 'Photorealistic 3D product visualization, complex fluid dynamics, procedural particle simulations, and seamless visual effects compositing.',
    descriptionRu: 'Фотореалистичный 3D-продакт-рендеринг, физические симуляции жидкостей, процедурные частицы и бесшовный композитинг.',
    iconType: 'vfx_houdini',
    deliverables: ['Fluid & Particle Dynamics', 'Photoreal Product Shaders', 'Digital Environments', 'Multi-layer VFX Compositing'],
    deliverablesRu: ['Симуляции жидкостей и частиц', 'Фотореалистичные 3D-шейдеры', 'Цифровые 3D-окружения', 'Многослойный VFX-композитинг'],
    metricStat: '8K Photoreal',
    metricLabel: 'VFX Precision',
    imageUrl: ''
  },
  {
    id: 'srv-04',
    enabled: true,
    num: '04',
    title: 'AI Films & Direction',
    titleRu: 'AI-фильмы',
    description: 'Authorial video generation through controlled neural diffusion pipelines, custom aesthetic models, and frame-by-frame master direction.',
    descriptionRu: 'Авторские ролики с управляемым AI-пайплайном, кастомными эстетическими моделями и покадровым арт-дирекшеном.',
    iconType: 'ai_cinema',
    deliverables: ['Custom Neural Aesthetics', 'Controlled Diffusion Direction', 'Motion Interpolation & Upscaling', 'Hybrid CG + AI Integration'],
    deliverablesRu: ['Кастомные нейромодели под эстетику', 'Управляемая генерация кадров', 'Интерполяция движения и апскейл', 'Гибридный синтез CG и AI'],
    metricStat: 'Generative',
    metricLabel: 'Neural Craft',
    imageUrl: ''
  },
  {
    id: 'srv-05',
    enabled: true,
    num: '05',
    title: 'Broadcast Design & TV Shows',
    titleRu: 'Broadcast-дизайн и ТВ-шоу',
    description: 'Full-package on-air branding, dynamic 3D opening titles, show identity, virtual studios, and broadcast graphics for TV networks and digital media.',
    descriptionRu: 'Эфирное оформление телеканалов и медиа: динамические 3D-заставки, айдентика телешоу, виртуальные студии и оперативный эфирный моушн.',
    iconType: 'broadcast_design',
    deliverables: ['On-Air Package & Channel Idents', 'Dynamic 3D Title Sequences', 'AR & Virtual Studio Environments', 'Real-Time Broadcast Graphics'],
    deliverablesRu: ['Пакет эфирной графики и айдентика', 'Динамические 3D-титры и заставки', 'AR и виртуальные студийные сетапы', 'Эфирный моушн-дизайн'],
    metricStat: 'On-Air Realtime',
    metricLabel: 'Broadcast Standard',
    imageUrl: ''
  },
  {
    id: 'srv-06',
    enabled: true,
    num: '06',
    title: 'Exhibitions, Shows & Events',
    titleRu: 'Выставки, шоу и мероприятия',
    description: 'Monumental spatial multimedia design, immersive exhibition pavilions, generative LED screen visuals, stage motion graphics, and concert visual shows.',
    descriptionRu: 'Мультимедийное оформление пространств, сценический сетап, визуальный контент для масштабных LED-экранов, концертов, выставок и шоу.',
    iconType: 'spatial_events',
    deliverables: ['Immersive LED & Projection Mapping', 'Concert & Stage Visuals', 'Interactive Expo Pavilions', 'Spatial Multimedia Direction'],
    deliverablesRu: ['Контент для LED-экранов и мэппинг', 'Сценические визуальные шоу', 'Интерактивные стенды и павильоны', 'Пространственный арт-дирекшен'],
    metricStat: 'Spatial Immersive',
    metricLabel: 'Event Experience',
    imageUrl: ''
  }
];

export const DEFAULT_CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-01',
    enabled: true,
    title: 'AURA OBSIDIAN | Fragrance Film',
    titleRu: 'AURA OBSIDIAN | Фильм флагманского аромата',
    client: 'Студийный концепт',
    agencyPartner: 'Luxury fragrance',
    category: 'commercials',
    year: '2026',
    duration: '00:45',
    coverImage: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=1000&q=80'
    ],
    beforeImage: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=800&q=75',
    afterImage: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=75',
    beforeLabel: 'Raw ARRI Log Plate (On-Set)',
    afterLabel: 'Final AI + Houdini CG Master',
    videoReelUrl: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-with-flying-cars-41551-large.mp4',
    problem: 'Visualizing the enigma of a luxury fragrance through high-speed macro shooting combined with simulated liquid obsidian fluid dynamics.',
    problemRu: 'Создание загадочного визуального мира люксового аромата через скоростную макросъемку и симуляции темного текучего обсидиана.',
    solution: 'Shot on ARRI Alexa 35 with Bolt Cinebot and anamorphic optics, layered with Houdini micro-viscosity solvers and neural lighting refinement.',
    solutionRu: 'Съемка на ARRI Alexa 35 с роботом Bolt и анаморфотной оптикой, соединенная с солвером вязкости Houdini и нейросетевой доработкой отражений.',
    detailedDescriptionRu: 'Проект строился вокруг тактильного контраста между холодным вулканическим стеклом и невесомыми эфирными шлейфами.\n\nНа этапе препродакшена мы разработали 18 ключевых светорасстановлений для стеклянного флакона, чтобы добиться глубоких внутренних преломлений без избыточной ретуши.\n\nВ павильоне были сняты опорные макро-пролеты на высокоскоростной робот-руке, после чего команда CG интегрировала физические симуляции жидкого обсидиана и микрочастиц золота в Houdini.',
    detailedDescription: 'The film was crafted around a tactile contrast between cold volcanic obsidian glass and weightless aromatic trails.\n\nDuring pre-production we designed 18 bespoke lighting rigs for the hero bottle to capture authentic internal refractions in camera.\n\nOn stage, high-speed motion control plates were captured and seamlessly augmented with Houdini fluid solvers and gold micro-particle dynamics.',
    creditsRu: 'Режиссура & Арт-дирекшен: synthèse · 3D & Houdini VFX: synthèse CG Unit · Грейдинг: DaVinci Resolve Studio',
    credits: 'Direction & Art Direction: synthèse · 3D & Houdini VFX: synthèse CG Unit · Color: DaVinci Resolve Studio',
    results: [
      { metric: 'Live + CG', label: 'Hybrid Production Pipeline', labelRu: 'Гибридный съемочный пайплайн' },
      { metric: '4K DCI', label: 'Cinema Master Delivery', labelRu: 'Кинематографический мастер 4K' },
      { metric: 'Custom', label: 'Bespoke Fluid Solver', labelRu: 'Кастомный гидродинамический солвер' }
    ],
    chartData: [20, 40, 60, 80, 95, 100],
    artDirectionNotes: 'Anamorphic flare integration, volcanic color grading, sub-bass acoustic texture.',
    artDirectionNotesRu: 'Анаморфотные блики, вулканическая палитра цветокоррекции, глубокая акустическая атмосфера.',
    pipelineTools: ['ARRI Alexa 35', 'Houdini', 'Octane Render', 'ComfyUI', 'DaVinci Resolve Studio']
  },
  {
    id: 'case-02',
    enabled: true,
    title: 'KINETIC VALKYRIE | Hypercar Visual World',
    titleRu: 'KINETIC VALKYRIE | Визуальный мир электрогиперкара',
    client: 'Студийный концепт',
    agencyPartner: 'Automotive',
    category: 'cgi',
    year: '2026',
    duration: '00:60',
    coverImage: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80'
    ],
    beforeImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=75',
    afterImage: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=75',
    beforeLabel: 'CAD Geometry & Wireframe Passes',
    afterLabel: 'Photoreal 8K Weather Simulation',
    videoReelUrl: 'https://assets.mixkit.co/videos/preview/mixkit-going-down-a-curved-highway-through-a-city-at-night-41545-large.mp4',
    problem: 'Creating a broadcast-quality automotive cinematic world entirely in full CGI with realistic atmospheric weather and wet track physics.',
    problemRu: 'Создание кинематографического автомобильного ролика полностью средствами Full-CGI с процедурной физикой мокрой трассы и ночной бури.',
    solution: 'Engineered an end-to-end full-CGI pipeline with procedural asphalt wetness, dynamic atmospheric fog, and raytraced carbon-fiber reflections.',
    solutionRu: 'Разработан сквозной Full-CGI пайплайн с процедурным мокрым асфальтом, динамическим туманом и честным рейтрейсингом текстур углеволокна.',
    detailedDescriptionRu: 'Полностью цифровой продакшн позволил снять сложнейшие пролеты камеры на скорости 280 км/ч без перекрытия трасс и риска для прототипа.\n\nНа основе инженерной CAD-геометрии кузова мы пересобрали высокополигональные шейдеры карбона, титана и оптики, добавив процедурный слой влаги и брызг на асфальте в Redshift и Unreal Engine.',
    detailedDescription: 'An all-digital production workflow enabled high-speed camera choreography at 280 km/h without track closures.\n\nStarting from raw engineering CAD geometry, we rebuilt multi-layered carbon fiber, brushed titanium, and headlamp optical shaders paired with procedural rain and spray dynamics.',
    creditsRu: '3D Look-Dev & Lighting: synthèse · Real-time Previz: Unreal Engine 5 · Саунд-дизайн: Dolby Atmos',
    credits: '3D Look-Dev & Lighting: synthèse · Real-time Previz: Unreal Engine 5 · Sound Design: Dolby Atmos',
    results: [
      { metric: 'Full CGI', label: 'Zero Live Location Required', labelRu: 'Полностью цифровое окружение' },
      { metric: '8K HDR', label: 'Photoreal Atmospheric Render', labelRu: 'Фотореалистичный рендер 8K' },
      { metric: 'Raytraced', label: 'Anisotropic Material Setup', labelRu: 'Честные анизотропные материалы' }
    ],
    chartData: [25, 45, 65, 80, 92, 100],
    artDirectionNotes: 'Atmospheric reflections, cinematic motion blur shutter angle 180°, dynamic HUD overlay.',
    artDirectionNotesRu: 'Атмосферные отражения, кинематографичный смаз движения, лаконичный HUD интерфейс.',
    pipelineTools: ['Unreal Engine', 'Cinema 4D', 'Redshift', 'Nuke', 'Dolby Atmos']
  },
  {
    id: 'case-03',
    enabled: true,
    title: 'SYNAPSE NEURAL | AI Beauty Film',
    titleRu: 'SYNAPSE NEURAL | AI-фильм формулы красоты',
    client: 'Студийный концепт',
    agencyPartner: 'Beauty',
    category: 'ai_cinematics',
    year: '2026',
    duration: '00:35',
    coverImage: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80'
    ],
    beforeImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=75',
    afterImage: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=75',
    beforeLabel: 'Baseline Studio Shoot Plate',
    afterLabel: 'Neural Molecular Metamorphosis',
    videoReelUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-glowing-sphere-in-the-dark-41552-large.mp4',
    problem: 'Visualizing microscopic cellular processes and peptide synthesis with poetic, luxury art direction rather than clinical 3D graphics.',
    problemRu: 'Художественная визуализация микроскопических процессов и пептидного синтеза в премиальной поэтичной эстетике.',
    solution: 'Trained a specialized AI diffusion pipeline on macro fluid textures, composited with 8K live skin macro footage for glowing cellular rebirth.',
    solutionRu: 'Обучили кастомную AI-модель на макро-физике жидкостей, бесшовно соединив ее с 8K съемкой кожи для демонстрации биолюминесценции.',
    detailedDescriptionRu: 'Вместо холодной медицинской инфографики мы создали чувственную визуальную метафору обновления клеток.\n\nОснова ролика — живая макросъёмка фактуры кожи и кристаллов воды, поверх которой работает обученный диффузионный пайплайн (ComfyUI + ControlNet), управляющий каждым кадром по картам глубины и нормалей из Houdini.',
    detailedDescription: 'Replacing clinical infographics with a sensual visual metaphor of cellular renewal.\n\nGrounded in live 8K macro plates of skin and translucent liquid crystals, our custom diffusion workflow drives controlled neural transitions guided frame-by-frame by depth and normal passes.',
    creditsRu: 'AI Direction & Custom Pipeline: synthèse Neural Lab · Macro Live Plates: Studio B',
    credits: 'AI Direction & Custom Pipeline: synthèse Neural Lab · Macro Live Plates: Studio B',
    results: [
      { metric: 'AI + Macro', label: 'Directed Neural Compositing', labelRu: 'Управляемый нейрокомпозитинг' },
      { metric: 'Bespoke', label: 'Custom Diffusion Model', labelRu: 'Авторская эстетическая модель' },
      { metric: '8K Plates', label: 'Live Action Studio Foundation', labelRu: 'Основа на живой 8K макросъемке' }
    ],
    chartData: [20, 35, 55, 75, 90, 100],
    artDirectionNotes: 'Iridescent pearl textures, warm amber rim lights, organic cellular procedural motion.',
    artDirectionNotesRu: 'Перламутровые текстуры, теплый янтарный контурный свет, органическая плавная анимация.',
    pipelineTools: ['Stable Diffusion XL', 'Custom LoRA', 'After Effects', 'Houdini', 'Topaz Video AI']
  },
  {
    id: 'case-04',
    enabled: true,
    title: 'VOLT MONOLITH | Kinetic Brand Film',
    titleRu: 'VOLT MONOLITH | Кинетический бренд-фильм',
    client: 'Студийный концепт',
    agencyPartner: 'Brand film',
    category: 'brand_identity',
    year: '2026',
    duration: '00:50',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80'
    ],
    beforeImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=75',
    afterImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=75',
    beforeLabel: 'Flat Vector Layout',
    afterLabel: 'Kinetic 3D Glass Monolith Master',
    videoReelUrl: 'https://assets.mixkit.co/videos/preview/mixkit-tunnel-of-futuristic-neon-lights-41549-large.mp4',
    problem: 'Developing a monolithic kinetic visual identity capable of shifting across immersive broadcast screens and commercial films.',
    problemRu: 'Создание монументального кинетического визуального языка для рекламного ролика и крупноформатных медиафасадов.',
    solution: 'Designed a kinetic 3D identity system centered around a dynamic glass-refracting prism monogram with realistic optical dispersion.',
    solutionRu: 'Спроектировали кинетическую 3D-систему на базе призматической монограммы из темного стекла с честной оптической дисперсией.',
    detailedDescriptionRu: 'Задача проекта — превратить статичный знак бренда в живую оптическую архитектуру, одинаково эффектно работающую как в 16:9 киноформате, так и на вертикальных медиафасадах 9:16 и изогнутых LED-сценах.\n\nМы собрали модульную библиотеку 3D-сцен и GLSL-шейдеров, позволяющую адаптировать айдентику под любые экраны за часы.',
    detailedDescription: 'Transforming a static brand mark into living optical architecture built to scale from 16:9 cinema screens to monumental architectural LED facades.\n\nWe engineered a modular 3D scene library and custom GLSL dispersion shaders for rapid multi-format adaptation.',
    creditsRu: 'Motion Identity & Shaders: synthèse · Sound Synthesis: Modular Audio Lab',
    credits: 'Motion Identity & Shaders: synthèse · Sound Synthesis: Modular Audio Lab',
    results: [
      { metric: '3D Kinetic', label: 'Dynamic Monogram System', labelRu: 'Динамическая 3D-монограмма' },
      { metric: 'GLSL', label: 'Custom Optical Shaders', labelRu: 'Кастомные оптические шейдеры' },
      { metric: 'Master 4K', label: 'Multi-screen Broadcast Asset', labelRu: 'Материалы для всех форматов' }
    ],
    chartData: [30, 50, 70, 85, 95, 100],
    artDirectionNotes: 'Geometric precision, chromatic dispersion, obsidian black and magma amber accent hierarchy.',
    artDirectionNotesRu: 'Геометрическая точность, оптическая дисперсия, иерархия обсидианового черного и магматического янтаря.',
    pipelineTools: ['Blender', 'Cinema 4D', 'GLSL Shaders', 'After Effects', 'DaVinci Resolve']
  }
];

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  sections: {
    scrollIndicator: true,
    hero: true,
    studio: true,
    services: true,
    projects: true,
    projectsMobile: false,
    process: true,
    brief: true,
    contacts: true,
    contactFormCard: true
  },
  branding: {
    studioName: 'synthèse',
    descriptor: 'CG · AI · VIDEO PRODUCTION',
    logoMode: 'synthese_mark',
    customLogoUrl: '',
    activeThemeId: 'obsidian_amber',
    primaryColor: '#FF5722',
    accentColor: '#FFA000',
    darkBgColor: '#070709'
  },
  hero: {
    headlineRu: 'Создаём рекламные фильмы\nи визуальные миры',
    headlineEn: 'We create commercial films\nand visual worlds',
    subtitleRu: 'Идея, арт-дирекшен, съёмка, CG и AI — от первого образа до финального кадра.',
    subtitleEn: 'Idea, art direction, cinematography, CG and AI — from initial concept to the final frame.',
    imageUrl: '',
    imageOpacity: 0.95,
    showreelUrl: '',
    watermarkText: 'synthèse'
  },
  studio: {
    markerTitle: 'STUDIO',
    headlineLine1Ru: 'synthèse – не технический',
    headlineLine2PrefixRu: 'подрядчик, а',
    headlineAccent1Ru: 'авторский',
    headlineAccent2Ru: 'креативный партнёр',
    headlineLine1En: 'synthèse is not a technical',
    headlineLine2PrefixEn: 'vendor, but an',
    headlineAccent1En: 'authorial',
    headlineAccent2En: 'creative partner',
    descriptionRu: 'Мы не просто реализуем готовые решения. К нам приходят за нашим креативом, визуальным языком и арт-дирекшеном. Вы определяете задачу бренда — мы отвечаем за идею и её воплощение.',
    descriptionEn: 'We do not just execute standard briefs. Clients come to us for our creativity, visual language, and art direction. You define the brand challenge — we take full responsibility for the concept and its realization.',
    industriesLabelRu: 'Ключевые индустрии и направления проектов',
    industriesLabelEn: 'Key industries & project domains',
    industries: [
      'Luxury Fragrance & Beauty',
      'Automotive & Mobility',
      'FinTech & High-Tech',
      'Cinematic Fashion',
      'Spatial & Stage Visuals'
    ]
  },
  servicesHeader: {
    markerTitle: 'SERVICES',
    titleRu: 'Услуги студии',
    titleEn: 'Studio Services',
    subtitleRu: 'От авторского тритмента, съёмок и 3D CGI до AI-пайплайнов, бродкаст-дизайна и медиа-оформления масштабных шоу.',
    subtitleEn: 'From authorial treatments, cinematography, and 3D CGI to AI workflows, broadcast packages, and spatial event visuals.',
    formatsBadgeRu: 'КАТАЛОГ',
    formatsBadgeEn: 'CATALOG',
    formatsTitleRu: 'Форматы проектов',
    formatsTitleEn: 'Project Formats',
    formatsSubtitleRu: 'Быстрый выбор типа производства под конкретную задачу вашего бренда',
    formatsSubtitleEn: 'Direct production format selection for your brand objectives',
    formatsConsultRu: 'Нужна консультация по выбору оптимального формата?',
    formatsConsultEn: 'Need guidance selecting the optimal production format?'
  },
  formats: [
    {
      id: 'fmt-01',
      num: '01',
      titleRu: 'Рекламный ролик',
      titleEn: 'Commercial Film',
      tagRu: 'ТВ и диджитал',
      tagEn: 'TV & Digital',
      serviceNameRu: '01 · Съёмочный видеопродакшн',
      serviceNameEn: '01 · Video Production',
      enabled: true
    },
    {
      id: 'fmt-02',
      num: '02',
      titleRu: 'Продуктовое 3D-видео',
      titleEn: '3D Product Video',
      tagRu: '3D и визуализация',
      tagEn: '3D & Look-Dev',
      serviceNameRu: '03 · 3D CGI & VFX',
      serviceNameEn: '03 · 3D CGI & VFX',
      enabled: true
    },
    {
      id: 'fmt-03',
      num: '03',
      titleRu: 'Нейросетевой фильм',
      titleEn: 'Neural AI Film',
      tagRu: 'AI и генерация',
      tagEn: 'AI & Generative',
      serviceNameRu: '04 · AI-фильм / мультипликация',
      serviceNameEn: '04 · AI Cinema',
      enabled: true
    },
    {
      id: 'fmt-04',
      num: '04',
      titleRu: 'Гибридный продакшн',
      titleEn: 'Hybrid Production',
      tagRu: 'Съёмка + 3D + AI',
      tagEn: 'Live + 3D + AI',
      serviceNameRu: 'Гибридный продакшн (AI + CG)',
      serviceNameEn: 'Hybrid Production (AI + CG)',
      enabled: true
    },
    {
      id: 'fmt-05',
      num: '05',
      titleRu: 'Бродкаст-дизайн',
      titleEn: 'Broadcast Design',
      tagRu: 'Оформление ТВ и шоу',
      tagEn: 'TV & Show Identity',
      serviceNameRu: 'Broadcast-дизайн и ТВ-шоу',
      serviceNameEn: 'Broadcast Design & TV Shows',
      enabled: true
    },
    {
      id: 'fmt-06',
      num: '06',
      titleRu: 'Выставки и медиа-шоу',
      titleEn: 'Spatial & Expo Shows',
      tagRu: 'LED-экраны и сцена',
      tagEn: 'LED & Stage Visuals',
      serviceNameRu: 'Выставки, шоу и мероприятия',
      serviceNameEn: 'Exhibitions & Stage Events',
      enabled: true
    }
  ],
  projectsHeader: {
    markerTitle: 'PROJECTS',
    titleRu: 'Избранные проекты',
    titleEn: 'Selected Projects',
    subtitleRu: 'Ключевые работы и студийные концепты: задача бренда, художественное решение и стек производства.',
    subtitleEn: 'Featured works and studio concepts: brand challenge, creative direction, and production stack.'
  },
  process: {
    markerTitle: 'PROCESS',
    titleRu: 'От брифа до рекламного ролика',
    titleEn: 'From Brief to Commercial Film',
    subtitle1Ru: 'Ведём рекламный проект от задачи и визуальной идеи до готового ролика.',
    subtitle1En: 'Guiding commercial campaigns from strategic challenge and visual idea to pristine delivery.',
    subtitle2Ru: 'Один процесс, одна команда, единый стандарт.',
    subtitle2En: 'One agile process, one senior team, one uncompromising standard.',
    noteRu: 'Формат производства определяем после знакомства с задачей.',
    noteEn: 'Production format is tailored precisely after initial discovery.',
    steps: [
      {
        id: 'step-01',
        step: '01',
        tag: 'BRIEF',
        titleRu: 'Бриф и контекст',
        titleEn: 'Brief & Context',
        descRu: 'Погружаемся в задачу, анализируем цели, аудиторию и референсы. Формируем общее видение и рамки проекта.',
        descEn: 'Deep dive into brand objectives, audience research, and references to shape the unified project vision.',
        image: '',
        badge: '01 / BRIEF & CONTEXT'
      },
      {
        id: 'step-02',
        step: '02',
        tag: 'CONCEPT',
        titleRu: 'Концепция и арт-дирекшен',
        titleEn: 'Concept & Art Direction',
        descRu: 'Разрабатываем концепцию, визуальный язык, стилистику и ключевые образы. Собираем мудборды и референсы.',
        descEn: 'Developing narrative treatments, signature visual codes, material palettes, and moodboard blueprints.',
        image: '',
        badge: '02 / CONCEPT & ART DIRECTION'
      },
      {
        id: 'step-03',
        step: '03',
        tag: 'STORYBOARD',
        titleRu: 'Раскадровка и тесты',
        titleEn: 'Storyboarding & Previz',
        descRu: 'Создаём раскадровку, превизы и тестовые кадры. Проверяем ритм, свет, композицию и технические гипотезы.',
        descEn: 'Creating cinematic storyboards, animatics, and look-dev tests to validate pacing, lighting, and camera motion.',
        image: '',
        badge: '03 / STORYBOARD & PREVIZ'
      },
      {
        id: 'step-04',
        step: '04',
        tag: 'PRODUCTION',
        titleRu: 'Съёмка, CG, AI или гибрид',
        titleEn: 'Live Shoot, CG, AI or Hybrid',
        descRu: 'Производим контент в выбранном формате: съёмка, CG-пайплайн, AI-инструменты или их комбинация.',
        descEn: 'Executing production in the optimal media discipline: live cinema shifts, modern 3D CGI look-dev, or neural synthesis.',
        image: '',
        badge: '04 / 3D CGI & LOOK-DEV'
      },
      {
        id: 'step-05',
        step: '05',
        tag: 'POST & MASTER',
        titleRu: 'Постпродакшн и мастер',
        titleEn: 'Post-Production & Master',
        descRu: 'Монтаж, цветокоррекция, звук и финальные штрихи. Сдаём мастер в нужных форматах и версиях.',
        descEn: 'DaVinci Resolve color grading, spatial sound design, and pristine 4K master delivery.',
        image: '',
        badge: '05 / DAVINCI GRADE & 4K MASTER'
      }
    ]
  },
  briefHeader: {
    markerTitle: 'BRIEF',
    titleRu: 'Бриф и параметры проекта',
    titleEn: 'Project Brief & Scope',
    subtitleRu: 'Несколько вводных помогут нам оценить масштаб задачи, предложить подходящий пайплайн и подготовить предметное предложение.',
    subtitleEn: 'A few key parameters will help us define the ideal pipeline and prepare a tailored directorial proposal.'
  },
  contacts: {
    markerTitle: 'CONTACT',
    headline1Ru: 'Есть задача, которой',
    headline2Ru: 'нужен',
    headlineAccent1Ru: 'сильный визуальный',
    headlineAccent2Ru: 'образ?',
    headline1En: 'Have a project that',
    headline2En: 'needs a',
    headlineAccent1En: 'striking visual',
    headlineAccent2En: 'world?',
    subtitleRu: 'Обсудим идею, формат и найдём лучший способ её создать — через съёмку, CG, AI или их сочетание.',
    subtitleEn: 'We will discuss the concept, format, and find the best way to craft it — through live-action, CG, AI, or their synergy.',
    formSubtitleRu: 'Прямая связь',
    formSubtitleEn: 'Direct contact',
    formTitleRu: 'Написать продюсеру',
    formTitleEn: 'Write to producer',
    email: 'hello@synthese.studio',
    phone: '+375 29 123-45-67',
    telegramHandle: '@synthese_studio',
    telegramUrl: 'https://t.me/synthese_studio',
    locationRu: 'Минск, Беларусь —\nработаем по всему миру',
    locationEn: 'Minsk, Belarus —\nworking worldwide',
    footerDescriptionRu: 'Авторская студия CG · AI · VIDEO PRODUCTION. Создаём рекламные фильмы и визуальные миры для брендов.',
    footerDescriptionEn: 'Authorial studio of CG · AI · VIDEO PRODUCTION. Crafting commercial films and visual systems for brands.',
    copyrightText: '© 2026 synthèse studio. All rights reserved.',
    socialLinks: [
      { id: 'soc-instagram', label: 'Instagram', url: 'https://instagram.com', enabled: true },
      { id: 'soc-telegram', label: 'Telegram', url: 'https://t.me/synthese_studio', enabled: true },
      { id: 'soc-vimeo', label: 'Vimeo', url: 'https://vimeo.com', enabled: true },
      { id: 'soc-behance', label: 'Behance', url: 'https://behance.net', enabled: true },
      { id: 'soc-youtube', label: 'YouTube', url: 'https://youtube.com', enabled: true }
    ]
  },
  buttons: {
    navbarLang: { enabled: true },
    navbarBrief: {
      enabled: true,
      labelRu: 'Обсудить проект',
      labelEn: 'Discuss Project',
      action: 'open_brief',
      target: ''
    },
    heroPrimary: {
      enabled: true,
      labelRu: 'Обсудить проект',
      labelEn: 'Discuss project',
      action: 'open_brief',
      target: ''
    },
    heroShowreel: {
      enabled: true,
      labelRu: 'Смотреть Showreel',
      labelEn: 'Watch Showreel',
      badgeText: '4K',
      action: 'watch_reel',
      target: ''
    },
    servicesSelect: {
      enabled: true,
      labelRu: 'Выбрать услугу',
      labelEn: 'Select service'
    },
    servicesCatalogCta: {
      enabled: true,
      labelRu: 'Обсудить проект',
      labelEn: 'Discuss project',
      action: 'scroll_to',
      target: '#brief'
    },
    caseWatchReel: {
      enabled: true,
      labelRu: 'Смотреть 4K рил',
      labelEn: 'Watch 4K reel'
    },
    caseReadMore: {
      enabled: true,
      labelRu: 'Подробнее о кейсе',
      labelEn: 'Full case study'
    },
    caseDiscuss: {
      enabled: true,
      labelRu: 'Обсудить проект',
      labelEn: 'Discuss project'
    },
    processCta: {
      enabled: true,
      labelRu: 'Обсудить задачу',
      labelEn: 'Discuss project',
      action: 'scroll_to',
      target: '#brief'
    },
    briefSubmit: {
      enabled: true,
      labelRu: 'Отправить бриф',
      labelEn: 'Submit brief'
    },
    contactCta: {
      enabled: true,
      labelRu: 'Обсудить проект',
      labelEn: 'Discuss project',
      action: 'open_brief',
      target: ''
    },
    contactFormSubmit: {
      enabled: true,
      labelRu: 'Написать продюсеру',
      labelEn: 'Send message'
    }
  },
  calculator: {
    defaultCurrency: 'BYN',
    enabledCurrencies: ['BYN', 'USD', 'RUB'],
    rates: {
      USD: 1,
      BYN: 3.25,
      RUB: 95
    },
    formats: [
      { id: 'commercial_film', labelRu: 'Рекламный / имиджевый фильм', labelEn: 'Commercial / Brand film', minUsd: 8000, maxUsd: 18000, enabled: true },
      { id: 'creative_direction', labelRu: 'Креатив & арт-дирекшн', labelEn: 'Creative & Art Direction', minUsd: 2500, maxUsd: 6000, enabled: true },
      { id: 'cgi_vfx', labelRu: '3D CGI & VFX', labelEn: '3D CGI & VFX', minUsd: 5000, maxUsd: 14000, enabled: true },
      { id: 'ai_cinema', labelRu: 'AI-фильм / мультипликация', labelEn: 'AI Film & Animation', minUsd: 3500, maxUsd: 9500, enabled: true },
      { id: 'broadcast_design', labelRu: 'Broadcast-дизайн / ТВ-шоу', labelEn: 'Broadcast Design & TV Shows', minUsd: 4500, maxUsd: 12000, enabled: true },
      { id: 'spatial_events', labelRu: 'Выставки, шоу & мероприятия', labelEn: 'Exhibitions & Stage Events', minUsd: 6000, maxUsd: 16000, enabled: true },
      { id: 'hybrid_prod', labelRu: 'Гибридный продакшн (AI + CG)', labelEn: 'Hybrid Production (AI + CG)', minUsd: 7000, maxUsd: 16000, enabled: true },
      { id: 'complex_project', labelRu: 'Комплексный проект', labelEn: 'Complex End-to-End Project', minUsd: 12000, maxUsd: 28000, enabled: true }
    ]
  },
  seo: {
    siteUrl: '',
    titleRu: 'synthèse | CG · AI · Видеопродакшн и арт-дирекшен',
    titleEn: 'synthèse | CG · AI · Commercial Video Production',
    descriptionRu: 'Авторская студия рекламных фильмов, 3D CGI, VFX и AI-кинематографа. Идея, режиссура, съёмка и постпродакшн полного цикла для брендов.',
    descriptionEn: 'Authorial commercial film, 3D CGI, VFX, and AI cinema studio. Concept art direction, live-action cinematography, and post-production.',
    keywordsRu: 'рекламные фильмы, видеопродакшн, 3D CGI, VFX, AI фильмы, арт-дирекшен, бродкаст дизайн, студия продакшна',
    keywordsEn: 'commercial video production, 3D CGI, VFX, AI film studio, art direction, broadcast design',
    ogImageUrl: '',
    allowIndexing: true,
    yandexMetrikaId: '',
    googleAnalyticsId: '',
    googleTagManagerId: '',
    yandexVerification: '',
    googleVerification: '',
    vkPixelId: ''
  }
};

export const DEFAULT_SITE_STATE: SiteStateBundle = {
  content: DEFAULT_SITE_CONTENT,
  services: DEFAULT_SERVICES,
  caseStudies: DEFAULT_CASE_STUDIES
};
