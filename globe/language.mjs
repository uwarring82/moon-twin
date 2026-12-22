// Match the first supported preference, including regional tags, as in Earth Twin.
export function chooseLanguage(languages = []) {
  for (const tag of typeof languages === 'string' ? [languages] : languages ?? []) {
    if (typeof tag !== 'string') continue;
    const base = tag.trim().toLowerCase().split(/[-_]/)[0];
    if (base === 'zh') return 'zh-Hans';
    if (['en', 'de', 'fr', 'es'].includes(base)) return base;
  }
  return 'en';
}

export function coordinates(lang) {
  const number = new Intl.NumberFormat(lang, {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const west = ['fr', 'es'].includes(lang) ? 'O' : 'W';
  const east = lang === 'de' ? 'O' : 'E';
  return point => {
    const lat = number.format(Math.abs(point.lat)) + '°';
    const lon = number.format(Math.abs(point.lon)) + '°';
    if (lang === 'zh-Hans') {
      return (point.lat < 0 ? '南纬' : '北纬') + lat + ' · ' + (point.lon < 0 ? '西经' : '东经') + lon;
    }
    return lat + (point.lat < 0 ? 'S' : 'N') + ' · ' + lon + (point.lon < 0 ? west : east);
  };
}

const missions = ['Apollo 11', 'Chang’e 4', 'Chandrayaan-3', 'Luna 17'];

export const strings = {
  en: {
    earth: "Same instant on Earth (model of sunlight, not an image)",
    hint: 'Tap or click for controls',
    title: 'Moon Twin',
    canvas: 'Moon globe. Drag or use arrow keys to rotate. Pinch or use + and − to zoom. Tap or press Enter for controls.',
    info: 'About this view', back: 'Close', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
    reset: 'View from Earth', explorer: 'Explorer',
    sky: 'The Moon now', phase: 'Lit fraction seen from Earth',
    subsolar: 'Subsolar point', centre: 'View centre',
    tips: 'Drag to rotate. Pinch or double-tap to zoom. Use the arrow keys and + or − on a keyboard. Tap for controls. They fade after four seconds.',
    note: 'Simulated for the UTC time on your device, with lunar north up. Shading and the faint glow on the night side are illustrative.',
    sources: 'Data and assumptions',
    sites: 'Explore a landing site',
    epochs: 'Each site opens at a selected time in lunar daylight, independent of the current UTC.',
    failed: 'The Moon could not be displayed.',
    home: 'Moon Twin overview', locate: 'Centre on the globe', missions
  },
  de: {
    earth: "Derselbe Zeitpunkt auf der Erde (Sonnenlichtmodell, kein Foto)",
    hint: 'Tippen oder klicken für Bedienelemente',
    title: 'Moon Twin',
    canvas: 'Mondglobus. Zum Drehen ziehen oder Pfeiltasten verwenden. Mit zwei Fingern oder + und − zoomen. Antippen oder Eingabetaste drücken, um die Bedienelemente einzublenden.',
    info: 'Über diese Ansicht', back: 'Schließen', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern',
    reset: 'Blick von der Erde', explorer: 'Erkunden',
    sky: 'Der Mond jetzt', phase: 'Beleuchteter Anteil von der Erde aus',
    subsolar: 'Subsolarer Punkt', centre: 'Bildmitte',
    tips: 'Zum Drehen ziehen, zum Zoomen zwei Finger bewegen oder doppelt tippen. Auf der Tastatur die Pfeiltasten und + oder − verwenden. Einmal antippen, um die Bedienelemente vier Sekunden lang einzublenden.',
    note: 'Die Simulation nutzt die UTC-Zeit deines Geräts. Mondnorden ist oben. Die Schattierung und die leichte Aufhellung der Nachtseite dienen der Veranschaulichung.',
    sources: 'Daten und Annahmen',
    sites: 'Einen Landeplatz erkunden',
    epochs: 'Jeder Landeplatz öffnet sich zu einem ausgewählten Zeitpunkt bei Tageslicht, unabhängig von der aktuellen UTC-Zeit.',
    failed: 'Der Mond konnte nicht angezeigt werden.',
    home: 'Moon Twin im Überblick', locate: 'Auf dem Globus zentrieren', missions
  },
  fr: {
    earth: "Le même instant sur Terre (modèle d’éclairement solaire, pas une image)",
    hint: 'Touchez ou cliquez pour afficher les commandes',
    title: 'Moon Twin',
    canvas: 'Globe lunaire. Faites glisser ou utilisez les flèches pour le faire tourner. Pincez ou utilisez + et − pour zoomer. Touchez l’écran ou appuyez sur Entrée pour afficher les commandes.',
    info: 'À propos de cette vue', back: 'Fermer', zoomIn: 'Agrandir', zoomOut: 'Réduire',
    reset: 'Vue depuis la Terre', explorer: 'Explorer',
    sky: 'La Lune en ce moment', phase: 'Fraction éclairée vue de la Terre',
    subsolar: 'Point subsolaire', centre: 'Centre de la vue',
    tips: 'Faites glisser pour tourner. Pincez ou touchez deux fois pour zoomer. Au clavier, utilisez les flèches et + ou −. Touchez l’écran pour afficher les commandes pendant quatre secondes.',
    note: 'La simulation utilise l’heure UTC de votre appareil. Le nord lunaire est en haut. Les ombres et la faible lueur du côté nuit sont illustratives.',
    sources: 'Données et hypothèses',
    sites: 'Explorer un site d’alunissage',
    epochs: 'Chaque site s’ouvre à un instant choisi en plein jour lunaire, indépendamment de l’heure UTC actuelle.',
    failed: 'Impossible d’afficher la Lune.',
    home: 'Présentation de Moon Twin', locate: 'Centrer sur le globe', missions
  },
  es: {
    earth: "El mismo instante en la Tierra (modelo de luz solar, no una imagen)",
    hint: 'Toca o haz clic para ver los controles',
    title: 'Moon Twin',
    canvas: 'Globo lunar. Arrastra o usa las flechas para girar. Pellizca o usa + y − para ajustar el zoom. Toca la pantalla o pulsa Intro para ver los controles.',
    info: 'Acerca de esta vista', back: 'Cerrar', zoomIn: 'Acercar', zoomOut: 'Alejar',
    reset: 'Vista desde la Tierra', explorer: 'Explorar',
    sky: 'La Luna ahora', phase: 'Fracción iluminada vista desde la Tierra',
    subsolar: 'Punto subsolar', centre: 'Centro de la vista',
    tips: 'Arrastra para girar. Pellizca o toca dos veces para ajustar el zoom. Con el teclado, usa las flechas y + o −. Toca la pantalla para ver los controles durante cuatro segundos.',
    note: 'La simulación usa la hora UTC de tu dispositivo. El norte lunar está arriba. Las sombras y el tenue resplandor del lado nocturno son ilustrativos.',
    sources: 'Datos y supuestos',
    sites: 'Explora un lugar de alunizaje',
    epochs: 'Cada lugar se abre en un momento elegido con luz solar, independientemente de la hora UTC actual.',
    failed: 'No se pudo mostrar la Luna.',
    home: 'Introducción a Moon Twin', locate: 'Centrar en el globo', missions
  },
  'zh-Hans': {
    earth: "地球上的同一时刻（阳光模型，并非实拍图像）",
    hint: '轻触或点击显示控件',
    title: 'Moon Twin',
    canvas: '月球仪。拖动或按方向键旋转，双指捏合、张开或按加减键缩放。轻触屏幕或按回车键显示控件。',
    info: '关于此视图', back: '关闭', zoomIn: '放大', zoomOut: '缩小',
    reset: '从地球看月球', explorer: '探索',
    sky: '此刻的月球', phase: '从地球看到的月面受光比例',
    subsolar: '太阳直射点', centre: '视图中心',
    tips: '拖动旋转，双指缩放或轻点两下放大。也可使用方向键和加减键。轻触屏幕显示控件，四秒后自动隐藏。',
    note: '画面根据设备的协调世界时（UTC）模拟生成，月球北极朝上。阴影和背光面的微光仅作示意。',
    sources: '数据与假设',
    sites: '探索着陆点',
    epochs: '各着陆点均以预选的月昼时刻打开，与当前 UTC 时间无关。',
    failed: '无法显示月球。',
    home: 'Moon Twin 概览', locate: '在月球仪上居中显示',
    missions: ['阿波罗11号', '嫦娥四号', '月船三号', '月球17号']
  }
};
