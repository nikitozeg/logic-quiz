// Схемы к вопросам про диаграммы Эйлера - Венна. Поле 320 x 180.
// Круг: имя, центр, радиус, место подписи; leader - выноска [от подписи, до края круга].
(() => {
  const edge = (x, y, r, deg) => [x + r * Math.cos(deg * Math.PI / 180), y + r * Math.sin(deg * Math.PI / 180)];
  const inside = (name, x, y, r, lx, ly) => ({ name, x, y, r, label: { x: lx, y: ly, anchor: 'middle' } });
  const above = (name, x, y, r, lx) => ({
    name, x, y, r,
    label: { x: lx, y: 30, anchor: 'middle' },
    leader: [[lx, 38], [lx, y - Math.sqrt(r * r - (lx - x) ** 2)]]
  });
  const right = (name, x, y, r, deg, ly) => ({
    name, x, y, r,
    label: { x: 188, y: ly, anchor: 'start' },
    leader: [[183, ly], edge(x, y, r, deg)]
  });

  const T = {
    // три раздельных круга
    separate: (a, b, c) => [inside(a, 54, 90, 44, 54, 90), inside(b, 160, 90, 44, 160, 90), inside(c, 266, 90, 44, 266, 90)],
    // b внутри a, c пересекается с обоими
    nestedCross: (a, b, c) => [inside(a, 110, 92, 80, 110, 46), inside(b, 118, 112, 46, 109, 112), inside(c, 214, 104, 68, 236, 104)],
    // три круга с общим центром, от большого к малому
    concentric: (a, b, c) => [right(a, 86, 90, 82, -40, 30), right(b, 86, 90, 55, 0, 90), right(c, 86, 90, 28, 45, 150)],
    // a и b пересекаются, c отдельно
    crossPlusSeparate: (a, b, c) => [above(a, 64, 112, 50, 48), above(b, 134, 112, 50, 146), above(c, 252, 112, 44, 252)],
    // три попарно пересекающихся круга с общей областью
    cross3: (a, b, c) => [
      { name: a, x: 112, y: 66, r: 50, label: { x: 72, y: 14, anchor: 'end' }, leader: [[76, 14], edge(112, 66, 50, -120)] },
      { name: b, x: 172, y: 66, r: 50, label: { x: 212, y: 14, anchor: 'start' }, leader: [[208, 14], edge(172, 66, 50, -60)] },
      { name: c, x: 142, y: 116, r: 50, label: { x: 195, y: 158, anchor: 'start' }, leader: [[191, 158], edge(142, 116, 50, 45)] }
    ],
    // b и c внутри a, между собой не пересекаются
    twoInside: (a, b, c) => [right(a, 86, 90, 82, -45, 26), right(b, 86, 56, 30, 0, 72), right(c, 86, 124, 30, 0, 124)],
    // b и c внутри a и пересекаются
    crossInside: (a, b, c) => [right(a, 86, 90, 82, -45, 26), right(b, 86, 66, 34, -20, 72), right(c, 86, 114, 34, 20, 124)],
    // b внутри a
    oneInside: (a, b) => [right(a, 86, 90, 82, -45, 26), right(b, 86, 100, 40, 0, 100)],
    // все круги совпадают: цвета контура чередуются
    same: (a, b, c) => [right(a, 86, 90, 82, -35, 40), right(b, 86, 90, 82, 0, 90), right(c, 86, 90, 82, 35, 140)]
      .map((circle, i) => ({ ...circle, dash: i })),
    // b внутри a, c отдельно
    nestedPlusSeparate: (a, b, c) => [inside(a, 84, 90, 74, 84, 44), inside(b, 84, 110, 40, 84, 110), inside(c, 242, 90, 62, 242, 90)]
  };

  const set = (concepts, options) => ({ concepts, options });
  // Порядок схем совпадает с порядком вариантов ответа.
  window.QUIZ_SCHEMES = {
    women: set(['Женщины', 'Матери', 'Инженеры'], [
      T.separate('Женщины', 'Матери', 'Инженеры'),
      T.nestedCross('Женщины', 'Матери', 'Инженеры'),
      T.concentric('Инженеры', 'Женщины', 'Матери'),
      T.crossPlusSeparate('Женщины', 'Инженеры', 'Матери')
    ]),
    animals: set(['Животные', 'Млекопитающие', 'Кошки'], [
      T.crossPlusSeparate('Кошки', 'Животные', 'Млекопитающие'),
      T.cross3('Кошки', 'Животные', 'Млекопитающие'),
      T.concentric('Животные', 'Млекопитающие', 'Кошки'),
      T.twoInside('Животные', 'Кошки', 'Млекопитающие')
    ]),
    people: set(['Писатели', 'Музыканты', 'Ученые'], [
      T.oneInside('Писатели', 'Музыканты'),
      T.crossPlusSeparate('Писатели', 'Музыканты', 'Ученые'),
      T.twoInside('Писатели', 'Музыканты', 'Ученые'),
      T.cross3('Писатели', 'Музыканты', 'Ученые')
    ]),
    transport: set(['Транспорт', 'Автомобили', 'Поезда'], [
      T.twoInside('Транспорт', 'Автомобили', 'Поезда'),
      T.crossInside('Транспорт', 'Автомобили', 'Поезда'),
      T.concentric('Транспорт', 'Автомобили', 'Поезда'),
      T.same('Транспорт', 'Автомобили', 'Поезда')
    ]),
    flowers: set(['Цветы', 'Розы', 'Неживые предметы'], [
      T.nestedPlusSeparate('Цветы', 'Розы', 'Неживые предметы'),
      T.cross3('Цветы', 'Розы', 'Неживые предметы'),
      T.twoInside('Неживые предметы', 'Розы', 'Цветы'),
      T.concentric('Неживые предметы', 'Цветы', 'Розы')
    ])
  };

  const COLORS = ['#2563eb', '#ea580c', '#a21caf'];
  const n = v => Math.round(v * 10) / 10;

  window.schemeSvg = (scheme, concepts) => {
    const color = c => COLORS[concepts.indexOf(c.name)];
    const shapes = scheme.map(c => {
      // длина окружности делится на 18 штрихов, по 6 на каждый цвет
      const step = 2 * Math.PI * c.r / 18;
      const dash = c.dash === undefined ? '' : ` stroke-dasharray="${step} ${step * 2}" stroke-dashoffset="${-step * c.dash}"`;
      return `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${color(c)}" fill-opacity="0.13" stroke="${color(c)}" stroke-width="2"${dash}/>`;
    }).join('');
    const leaders = scheme.filter(c => c.leader).map(c => {
      const [[x1, y1], [x2, y2]] = c.leader;
      return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${color(c)}" stroke-width="1.2"/>`
        + `<circle cx="${n(x2)}" cy="${n(y2)}" r="3" fill="${color(c)}"/>`;
    }).join('');
    const labels = scheme.map(c => {
      const lines = c.name.split(' ');
      const first = c.label.y + 5 - (lines.length - 1) * 8;
      return `<text text-anchor="${c.label.anchor}">` + lines.map((line, i) =>
        `<tspan x="${c.label.x}" y="${first + i * 16}">${line}</tspan>`).join('') + '</text>';
    }).join('');
    return `<svg class="scheme" viewBox="0 0 320 180" aria-hidden="true">${shapes}${leaders}${labels}</svg>`;
  };
})();
