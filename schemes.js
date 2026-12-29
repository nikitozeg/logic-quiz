// Схемы к вопросам про диаграммы Эйлера - Венна. Поле 320 x 180.
// Имена понятий на схемах не выводятся: они задают цвет круга и нужны для проверки.
(() => {
  const circle = (name, x, y, r) => ({ name, x, y, r });

  const T = {
    // три раздельных круга
    separate: (a, b, c) => [circle(a, 54, 90, 44), circle(b, 160, 90, 44), circle(c, 266, 90, 44)],
    // b внутри a, c пересекается с обоими
    nestedCross: (a, b, c) => [circle(a, 114, 90, 80), circle(b, 122, 110, 46), circle(c, 218, 102, 68)],
    // три круга с общим центром, от большого к малому
    concentric: (a, b, c) => [circle(a, 160, 90, 82), circle(b, 160, 90, 55), circle(c, 160, 90, 28)],
    // a и b пересекаются, c отдельно
    crossPlusSeparate: (a, b, c) => [circle(a, 69, 90, 50), circle(b, 139, 90, 50), circle(c, 257, 90, 44)],
    // три попарно пересекающихся круга с общей областью
    cross3: (a, b, c) => [circle(a, 130, 65, 50), circle(b, 190, 65, 50), circle(c, 160, 115, 50)],
    // b и c внутри a, между собой не пересекаются
    twoInside: (a, b, c) => [circle(a, 160, 90, 82), circle(b, 122, 90, 32), circle(c, 198, 90, 32)],
    // b и c внутри a и пересекаются
    crossInside: (a, b, c) => [circle(a, 160, 90, 82), circle(b, 138, 90, 36), circle(c, 182, 90, 36)],
    // все круги совпадают: цвета контура чередуются
    same: (a, b, c) => [a, b, c].map((name, i) => ({ ...circle(name, 160, 90, 82), dash: i })),
    // b внутри a, c отдельно
    nestedPlusSeparate: (a, b, c) => [circle(a, 88, 90, 76), circle(b, 88, 114, 48), circle(c, 246, 90, 62)]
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
      T.nestedPlusSeparate('Писатели', 'Музыканты', 'Ученые'),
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
  window.schemeSvg = (scheme, concepts) => {
    const color = c => COLORS[concepts.indexOf(c.name)];
    const shapes = scheme.map(c => {
      // длина окружности делится на 18 штрихов, по 6 на каждый цвет
      const step = 2 * Math.PI * c.r / 18;
      const dash = c.dash === undefined ? '' : ` stroke-dasharray="${step} ${step * 2}" stroke-dashoffset="${-step * c.dash}"`;
      return `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${color(c)}" fill-opacity="0.13" stroke="${color(c)}" stroke-width="2"${dash}/>`;
    }).join('');
    return `<svg class="scheme" viewBox="0 0 320 180" aria-hidden="true">${shapes}</svg>`;
  };
})();
