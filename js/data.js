// All text and facts. `draft` marks figures still to be confirmed.
window.PKL = window.PKL || {};
PKL.review = true; // shows "to confirm" marks; turn off in the staff panel (tap the logo 5 times) or set to false for the expo
PKL.projects = [
  { id: 'sudair', at: [45.35, 25.95], live: true, img: 'img/sudair-3.jpg', en: ['Sudair Industrial Park', 'Sudair Industrial City'], ar: ['مجمع سدير الصناعي', 'مدينة سدير الصناعية'] },
  { id: 'spark', at: [49.45, 25.75], img: 'img/spark.jpg', en: ['Spark Ready Factories', 'Eastern Region'], ar: ['مصانع سبارك الجاهزة', 'المنطقة الشرقية'] },
  { id: 'uhud', at: [39.65, 24.55], img: 'img/uhud.jpg', en: ['Uhud Logistics Park', 'Madinah'], ar: ['مجمع أحد اللوجستي', 'المدينة المنورة'] },
  { id: 'airport', at: [39.35, 21.6], img: 'img/airport.jpg', en: ['Airport Road Warehouses', 'Jeddah'], ar: ['مستودعات طريق المطار', 'جدة'] }
];
PKL.text = {
  en: {
    mapTitle: 'Four projects across the Kingdom', mapHint: 'Tap a project to fly in', next: 'Next stage', openWh: 'See inside a warehouse',
    back: 'Back', lang: 'العربية', photos: 'Photos', close: 'Close', confirm: 'To confirm', illus: 'Illustrative 3D model', scaleNote: 'Lines not to scale',
    steps: ['Arrival', 'Scale', 'Location', 'Inside'], open: 'Open the warehouse', tapUnit: 'Tap to open',
    arrival: ['Sudair Industrial Park', 'Strategically located in Sudair Industrial City.'],
    scale: 'Built for production', land: 'land area', units: 'ready factories', feats: ['Ready infrastructure and utilities', 'Plug and play concept', 'Flexible factory units'],
    loc: 'Connected to Central Saudi Arabia', places: ['Riyadh–Qassim Road', 'King Khalid Airport', 'Riyadh Dry Port'], km: 'km', sqm: 'm²', prev: 'Previous photo', nextp: 'Next photo',
    inside: ['Ready to operate', 'Power, water, fire safety and offices are in place before you arrive.'],
    walk: ['Look around', 'Drag to look. Tap the floor to walk.'], built: 'How it is built', illusIn: 'Illustrative interior',
    points: [['Loading', 'Loading areas designed for trucks and forklifts.'], ['Office', 'Office space in every unit.'], ['Fire safety', 'Compliant with Civil Defense requirements.'], ['Power', 'Dedicated electrical capacity for industrial operations, with energy-efficient LED lighting.'], ['Structure', 'A complete industrial building, ready for handover.']],
    pull: 'Drag up to pull it apart', pulled: ['You bring the business.', 'Everything else is already here. Tap a layer.'], doPull: 'Pull apart', rebuild: 'Rebuild', all: 'All layers',
    layers: [
      ['Water, sewerage, roads', 'Complete networks connected to every unit, with internal roads and parking in place.'],
      ['Offices and loading', 'Office space in every unit, and loading areas designed for trucks and forklifts.'],
      ['Structure and walls', 'A complete industrial building, ready for handover.'],
      ['Fire safety', 'Compliant with Civil Defense requirements.'],
      ['Power and lighting', 'Dedicated electrical capacity for industrial operations, with energy-efficient LED lighting.'],
      ['Rooftop solar', 'Solar panels on our rooftops are part of our sustainability commitment.']
    ]
  },
  ar: {
    mapTitle: 'أربعة مشاريع في أنحاء المملكة', mapHint: 'المس مشروعًا للانتقال إليه', next: 'المرحلة القادمة', openWh: 'شاهد المستودع من الداخل',
    back: 'رجوع', lang: 'English', photos: 'الصور', close: 'إغلاق', confirm: 'بانتظار التأكيد', illus: 'نموذج ثلاثي الأبعاد توضيحي', scaleNote: 'الخطوط ليست بمقياس رسم',
    steps: ['الوصول', 'المساحة', 'الموقع', 'الداخل'], open: 'افتح المستودع', tapUnit: 'المس للفتح',
    arrival: ['مجمع سدير الصناعي', 'موقع استراتيجي في مدينة سدير الصناعية.'],
    scale: 'مساحات مهيأة للإنتاج', land: 'مساحة الأرض', units: 'مصنعًا جاهزًا', feats: ['بنية تحتية وخدمات جاهزة', 'وحدات جاهزة للتشغيل الفوري', 'وحدات صناعية مرنة'],
    loc: 'على اتصال بأسواق وسط المملكة', places: ['طريق الرياض – القصيم', 'مطار الملك خالد', 'ميناء الرياض الجاف'], km: 'كم', sqm: 'م²', prev: 'الصورة السابقة', nextp: 'الصورة التالية',
    inside: ['جاهز للتشغيل', 'الكهرباء والمياه والسلامة والمكاتب جاهزة قبل وصولك.'],
    walk: ['تجوّل في المستودع', 'اسحب للنظر حولك، والمس الأرض للمشي.'], built: 'كيف بُني؟', illusIn: 'تصميم داخلي توضيحي',
    points: [['التحميل', 'مناطق تحميل مصممة لحركة الشاحنات والرافعات.'], ['المكاتب', 'مساحة مكتبية في كل وحدة.'], ['السلامة', 'متوافقة مع متطلبات الدفاع المدني.'], ['الكهرباء', 'قدرة كهربائية مخصصة للعمليات الصناعية، مع إنارة LED موفرة للطاقة.'], ['الهيكل', 'مبنى صناعي مكتمل وجاهز للتسليم.']],
    pull: 'اسحب للأعلى لتفكيك المستودع', pulled: ['عليك نشاطك، والباقي جاهز.', 'المس أي طبقة لمعرفة المزيد.'], doPull: 'تفكيك', rebuild: 'إعادة التركيب', all: 'كل الطبقات',
    layers: [
      ['المياه والصرف والطرق', 'شبكات متكاملة موصولة بكل وحدة، مع طرق داخلية ومواقف جاهزة.'],
      ['المكاتب والتحميل', 'مساحة مكتبية في كل وحدة، ومناطق تحميل مصممة لحركة الشاحنات والرافعات.'],
      ['الهيكل والجدران', 'مبنى صناعي مكتمل وجاهز للتسليم.'],
      ['السلامة من الحريق', 'متوافقة مع متطلبات الدفاع المدني.'],
      ['الكهرباء والإنارة', 'قدرة كهربائية مخصصة للعمليات الصناعية، مع إنارة LED موفرة للطاقة.'],
      ['الطاقة الشمسية', 'الألواح الشمسية على الأسطح جزء من التزامنا بالاستدامة.']
    ]
  }
};
PKL.sudairFacts = { land: 100000, landDraft: true, units: 86, km: [0.5, 130, 150], photos: ['img/sudair-1.jpg', 'img/sudair-2.jpg', 'img/sudair-3.jpg'] };
