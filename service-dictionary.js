/* BOST WORKSHOP — offline service-content dictionary (fa / ps / en)
 * No external translation API is used. Known service terms and phrases are
 * translated locally; words not present in this dictionary stay unchanged.
 */
(function () {
  'use strict';
  const rows = [
    // Common service titles and phrases
    ['خدمات ما','زموږ خدمتونه','Our services'],
    ['خدمات تعمیر و نگهداری موتر','د موټر ترمیم او ساتنې خدمتونه','Vehicle repair and maintenance services'],
    ['تعمیر و نگهداری موتر','د موټر ترمیم او ساتنه','Vehicle repair and maintenance'],
    ['سرویس دوره‌ای موتر','د موټر دوره يي سرویس','Periodic vehicle service'],
    ['سرویس کامل موتر','د موټر بشپړ سرویس','Full vehicle service'],
    ['تعویض روغن موتور','د انجن د مبلین بدلول','Engine oil change'],
    ['تعویض فیلتر روغن','د مبلین فلټر بدلول','Oil filter replacement'],
    ['تعویض فیلتر هوا','د هوا فلټر بدلول','Air filter replacement'],
    ['تعویض فیلتر تیل','د تېلو فلټر بدلول','Fuel filter replacement'],
    ['بررسی سیستم ترمز','د بریک سیستم معلومېږي','Brake system inspection'],
    ['تعمیر سیستم ترمز','د بریک سیستم ترمیم','Brake system repair'],
    ['تعویض لنت ترمز','د بریک پیډونو بدلول','Brake pad replacement'],
    ['تنظیم باد تایر','د ټایر هوا تنظیمول','Tire pressure adjustment'],
    ['تعویض تایر','د ټایر بدلول','Tire replacement'],
    ['تعویض باتری موتر','د موټر بیټرۍ بدلول','Car battery replacement'],
    ['بررسی سیستم برق','د برېښنا سیستم معلومېږي','Electrical system inspection'],
    ['عیب‌یابی سیستم برق','د برېښنا سیستم ستونزې معلومول','Electrical system diagnostics'],
    ['تعمیر گیربکس','د ګیربکس ترمیم','Transmission repair'],
    ['تعویض روغن گیربکس','د ګیربکس د مبلین بدلول','Transmission fluid change'],
    ['تعمیر موتور','د انجن ترمیم','Engine repair'],
    ['شست‌وشوی موتر','د موټر مینځل','Car wash'],
    ['کارواش موتر','د موټر مینځل','Car wash'],
    ['بررسی و رفع نشتی روغن','د مبلین د لیک معلومېږي او ترمیم','Oil leak inspection and repair'],
    ['تعمیر سیستم تعلیق','د تعلیق سیستم ترمیم','Suspension system repair'],
    ['تنظیم فرمان و جلوبندی','د سټیرینګ او مخکینۍ برخې تنظیم','Steering and front-end alignment'],
    ['خدمات ضمانتی','د ضمانت خدمتونه','Warranty services'],
    ['قطعات اصلی و باکیفیت','اصلي او لوړ کیفیت پرزې','Genuine, high-quality parts'],
    ['قطعات اصلی','اصلي پرزې','Genuine parts'],
    ['بازرسی رایگان','وړیا معلومېږي','Free inspection'],
    ['تعمیر تخصصی','مسلکي ترمیم','Professional repair'],
    ['مشاوره رایگان','وړیا مشوره','Free consultation'],
    ['وقت‌گیری و نوبت‌دهی','د وخت اخیستل او نوبت ټاکل','Appointment booking'],

    // Common Pashto sentence forms and phrase overrides
    ['موتر','د موټر','Car'],
    ['تعمیر او ساتنه','ترمیم او ساتنه','Repair and maintenance'],
    ['د موټر ترمیم او ساتنه','د موټر ترمیم او ساتنه','Vehicle repair and maintenance'],
    ['د موټر ترمیم او ساتنې خدمتونه','د موټر ترمیم او ساتنې خدمتونه','Vehicle repair and maintenance services'],
    ['د انجن د مبلین بدلول','د انجن د مبلین بدلول','Engine oil change'],
    ['تعویض روغن موتور','د موټر د انجن مبلین بدلول','Engine oil change'],
    ['د مبلین فلټر بدلول','د مبلین فلټر بدلول','Oil filter replacement'],
    ['د هوا فلټر بدلول','د هوا فلټر بدلول','Air filter replacement'],
    ['د بریک سیستم معلومېږي','د بریک سیستم معلومېږي','Brake system inspection'],
    ['د بریک سیستم ترمیم','د بریک سیستم ترمیم','Brake system repair'],
    ['د بریک پیډونو بدلول','د بریک پیډونو بدلول','Brake pad replacement'],
    ['د ټایر هوا تنظیمول','د ټایر هوا تنظیمول','Tire pressure adjustment'],
    ['د موټر بیټرۍ بدلول','د موټر بیټرۍ بدلول','Car battery replacement'],
    ['د برېښنا سیستم معلومېږي','د برېښنا سیستم معلومېږي','Electrical system inspection'],
    ['د ګیربکس ترمیم','د ګیربکس ترمیم','Transmission repair'],
    ['د ګیربکس د مبلین بدلول','د ګیربکس د مبلین بدلول','Transmission fluid change'],
    ['د انجن ترمیم','د انجن ترمیم','Engine repair'],
    ['د موټر مینځل','د موټر مینځل','Car wash'],
    ['د مبلین د لیک معلومېږي او ترمیم','د مبلین د لیک معلومېږي او ترمیم','Oil leak inspection and repair'],
    ['د تعلیق سیستم ترمیم','د تعلیق سیستم ترمیم','Suspension system repair'],
    ['د ضمانت خدمتونه','د ضمانت خدمتونه','Warranty services'],

    // Individual words / terms
    ['موتر','موټر','Vehicle'], ['ماشین','موټر','Car'], ['خودرو','موټر','Vehicle'],
    ['موتور','انجن','Engine'], ['انجن','انجن','Engine'], ['روغن','مبلین','Oil'], ['مبلین','مبلین','Oil'], ['موبلین','مبلین','Oil'],
    ['فیلتر','فلټر','Filter'], ['فلتر','فلټر','Filter'], ['هوا','هوا','Air'], ['تیل','تېل','Fuel'], ['سوخت','سونګ','Fuel'],
    ['ترمز','بریک','Brake'], ['بریک','بریک','Brake'], ['لنت','بریک پیډ','Brake pad'], ['تایر','ټایر','Tire'], ['لاستیک','ټایر','Tire'],
    ['باتری','بیټرۍ','Battery'], ['باطری','بیټرۍ','Battery'], ['برق','برېښنا','Electricity'], ['الکتریکی','برېښنايي','Electrical'],
    ['گیربکس','ګیربکس','Transmission'], ['دنده','ګیر','Gear'], ['تعلیق','تعلیق','Suspension'], ['کمک‌فنر','شاک','Shock absorber'],
    ['فرمان','سټیرینګ','Steering'], ['رادیاتور','رېډیټر','Radiator'], ['آب','اوبه','Water'], ['ضدیخ','د یخ ضد مایع','Coolant'],
    ['نشتی','لیک','Leak'], ['لیک','لیک','Leak'], ['تعمیر','ترمیم','Repair'], ['ترمیم','ترمیم','Repair'], ['نگهداری','ساتنه','Maintenance'], ['سرویس','سرویس','Service'],
    ['تعویض','بدلول','Replacement'], ['بررسی','معلومېږي','Inspection'], ['بازرسی','معلومېږي','Inspection'], ['تنظیم','تنظیم','Adjustment'], ['شستشو','مینځل','Washing'], ['شست‌وشو','مینځل','Washing'],
    ['قطعه','پرزه','Part'], ['قطعات','پرزې','Parts'], ['اصلی','اصلي','Genuine'], ['کیفیت','کیفیت','Quality'], ['با کیفیت','د لوړ کیفیت','High quality'],
    ['رایگان','وړیا','Free'], ['قیمت','بیه','Price'], ['هزینه','لګښت','Cost'], ['ضمانت','ضمانت','Warranty'], ['خدمت','خدمت','Service'], ['خدمات','خدمتونه','Services'],
    ['تخصصی','مسلکي','Professional'], ['سریع','چټک','Fast'], ['ایمن','خوندي','Safe'], ['ایمنی','خوندیتوب','Safety'], ['مناسب','مناسب','Suitable'],
    ['ماهر','ماهر','Skilled'], ['تکنسین','تخنیکر','Technician'], ['کارشناس','کارپوه','Specialist'], ['مشتری','پېرودونکی','Customer'], ['مشتریان','پېرودونکي','Customers'],
    ['امروز','نن','Today'], ['فردا','سبا','Tomorrow'], ['تماس','اړیکه','Contact'], ['شماره','شمېره','Number'], ['آدرس','پته','Address'],
    // Pashto source variants
    ['تعویض','بدلول','Replacement'], ['ترمیم','ترمیم','Repair'], ['نگهداری','ساتنه','Maintenance'], ['بررسی','معلومېږي','Inspection'], ['رایگان','وړیا','Free'],
    ['قطعات','پرزې','Parts'], ['باتری','بیټرۍ','Battery'], ['برق','برېښنا','Electricity'], ['تایرها','ټایرونه','Tires'], ['سیستم ترمز','د بریک سیستم','Brake system'],
    // English source variants
    ['car','موتر','Car'], ['vehicle','موتر','Vehicle'], ['engine','موتور','Engine'], ['oil','روغن','Oil'], ['filter','فیلتر','Filter'],
    ['air','هوا','Air'], ['fuel','تیل','Fuel'], ['brake','ترمز','Brake'], ['brakes','ترمزها','Brakes'], ['tire','تایر','Tire'], ['tires','تایرها','Tires'],
    ['battery','باتری','Battery'], ['electrical','برقی','Electrical'], ['electricity','برق','Electricity'], ['transmission','گیربکس','Transmission'], ['gearbox','گیربکس','Gearbox'],
    ['suspension','سیستم تعلیق','Suspension'], ['shock absorber','کمک‌فنر','Shock absorber'], ['radiator','رادیاتور','Radiator'], ['coolant','مایع خنک‌کننده','Coolant'],
    ['repair','تعمیر','Repair'], ['maintenance','نگهداری','Maintenance'], ['service','سرویس','Service'], ['replacement','تعویض','Replacement'], ['inspection','بررسی','Inspection'],
    ['washing','شستشو','Washing'], ['parts','قطعات','Parts'], ['genuine','اصلی','Genuine'], ['quality','کیفیت','Quality'], ['free','رایگان','Free'],
    ['price','قیمت','Price'], ['cost','هزینه','Cost'], ['warranty','ضمانت','Warranty'], ['professional','تخصصی','Professional'], ['fast','سریع','Fast'], ['safe','ایمن','Safe'],
    ['skilled','ماهر','Skilled'], ['technician','تکنسین','Technician'], ['customer','مشتری','Customer'], ['contact','تماس','Contact'], ['appointment','نوبت','Appointment'],
    ['book now','همین حالا نوبت بگیرید','Book now'],
    // Additional Dari/Persian service wording seen in real service cards.
    // Keep these entries at the end so complete phrases take precedence over
    // the shorter word entries above.
    ['ترمیم قالیاق','د قالیاق ترمیم','Qaliq repair'],
    ['در هر مورد قالیاق ترمیم میشود','قالیاق په هر مورد کې ترمیمېږي','Qaliq is repaired in each case'],
    ['ترمیم شلنگ گاز','د ګاز نل ترمیم','Gas hose repair'],
    ['گاز نشت میکند','ګاز لیک کوي','Gas is leaking'],
    ['قالیاق','قالیاق','Qaliq'],
    ['شلنگ','نل','Hose'],
    ['شلنگ گاز','د ګاز نل','Gas hose'],
    ['گاز','ګاز','Gas'],
    ['نشت میکند','لیک کوي','Is leaking'],
    ['نشت','لیک','Leak'],
    ['در هر مورد','په هر مورد کې','In each case'],
    ['هر مورد','هر مورد','Each case'],
    ['مورد','مورد','Case'],
    ['میشود','کېږي','Is done'],
    ['می‌شود','کېږي','Is done'],
    ['انجام میشود','ترسره کېږي','Is performed'],
    ['انجام می‌شود','ترسره کېږي','Is performed'],
    ['تعمیر میشود','ترمیمېږي','Is repaired'],
    ['تعمیر می‌شود','ترمیمېږي','Is repaired'],
    ['ترمیم می‌شود','ترمیمېږي','Is repaired'],
    ['ترمیم میشود','ترمیمېږي','Is repaired'],
    ['تعمیر و ترمیم','تعمیر او ترمیم','Repair and restoration'],
    ['تعمیر','ترمیم','Repair'],
    ['ترمیم','ترمیم','Repair'],
    ['در','په','In'],
    ['هر','هر','Every'],
    ['مورد','مورد','Case'],
    ['میکند','کوي','Does'],
    ['می‌کند','کوي','Does'],
    ['میباشد','دی','Is'],
    ['می‌باشد','دی','Is'],
    ['است','دی','Is'],
    ['خدمت','خدمت','Service'],
    ['خدمات','خدمتونه','Services'],
    ['عنوان','سرلیک','Title'],
    ['توضیحات','تشریحات','Description'],
  ];


  const normalize = value => String(value || '')
    .toLocaleLowerCase()
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[\u200c\u200d]/g, ' ')
    .replace(/\s+/g, ' ').trim();

  const dictionary = new Map();
  for (const row of rows) {
    const [fa, ps, en] = row;
    const values = { fa, ps, en };
    for (const source of ['fa', 'ps', 'en']) {
      const key = normalize(values[source]);
      if (key) dictionary.set(key, values);
    }
  }

  function translate(text, targetLanguage) {
    const target = ['fa', 'ps', 'en'].includes(targetLanguage) ? targetLanguage : 'fa';
    const source = String(text ?? '');
    if (!source.trim()) return source;
    const parts = source.match(/[\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+/gu) || [source];
    let output = '';
    for (let i = 0; i < parts.length;) {
      if (!/[\p{L}\p{M}\p{N}]/u.test(parts[i])) { output += parts[i++]; continue; }
      let best = null;
      let phrase = '';
      const maxWords = Math.min(7, Math.ceil((parts.length - i) / 2));
      for (let count = 1; count <= maxWords; count++) {
        const wordIndex = i + (count - 1) * 2;
        if (wordIndex >= parts.length || !/[\p{L}\p{M}\p{N}]/u.test(parts[wordIndex])) break;
        if (count > 1) {
          const separator = parts[wordIndex - 1];
          if (!/^[\s\u200c\u200d]+$/u.test(separator)) break;
        }
        phrase = count === 1 ? parts[wordIndex] : phrase + ' ' + parts[wordIndex];
        const entry = dictionary.get(normalize(phrase));
        if (entry) best = { count, value: entry[target] };
      }
      if (best) {
        output += best.value;
        i += best.count * 2 - 1;
      } else {
        output += parts[i++];
      }
    }
    return output;
  }

  window.translateWorkshopServiceText = translate;
})();
