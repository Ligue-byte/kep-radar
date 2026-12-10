export function buildDemographics(history, previous) {
  const names = { legalEntities: 'Юридические лица', entrepreneursAndFarms: 'ИП и КФХ', npd: 'Самозанятые / НПД' };
  const dateLabel = date => date.split('-').reverse().join('.');
  const format = value => value.toLocaleString('ru-RU');
  const indicators = Object.entries(names).map(([metric, name]) => {
    const rows = history.observations.filter(row => row.metric === metric && row.status === 'verified' && row.asOf <= history.updatedAt && row.asOf <= history.reportingPeriod.stockCutoffs[metric]).sort((a, b) => a.asOf.localeCompare(b.asOf));
    if (!rows.length) throw new Error('No verified observations: ' + metric);
    if (new Set(rows.map(row => row.asOf)).size !== rows.length) throw new Error('Multiple current revisions for the same date: ' + metric);
    const latest = rows.at(-1);
    if (rows.some(row => !Number.isSafeInteger(row.value) || row.value < 0 || !row.sourceUrl?.startsWith('https://'))) throw new Error('Invalid observation: ' + metric);
    const priorDate = (Number(latest.asOf.slice(0, 4)) - 1) + latest.asOf.slice(4);
    const prior = rows.find(row => row.asOf === priorDate);
    const percent = prior?.value > 0 ? (latest.value / prior.value - 1) * 100 : null;
    return { name, current: format(latest.value), currentAsOf: dateLabel(latest.asOf),
      change: percent === null ? '' : (percent < 0 ? '−' : '+') + Math.abs(percent).toFixed(1).replace('.', ',') + '%',
      changeLabel: percent === null ? 'Нет сопоставимого среза годом ранее' : 'г/г · к ' + dateLabel(priorDate),
      points: history.displayPoints[metric].map(date => {
        const row = rows.find(row => row.asOf === date);
        if (!row) throw new Error('Missing display observation: ' + metric + ' ' + date);
        return { date: dateLabel(date), value: format(row.value), source: { label: 'ФНС России ↗', href: row.sourceUrl } };
      }), source: { label: metric === 'npd' ? 'ФНС России — статистика НПД ↗' : 'ФНС России — исходный отчёт ↗', href: latest.sourceUrl }
    };
  });
  return { ...previous, period: history.reportingPeriod.label, indicators,
    caveat: history.reportingPeriod.caveat ?? `Период анализа — ${history.reportingPeriod.label.toLowerCase()}. ЮЛ и ИП/КФХ показаны на начало следующего дня после окончания периода, НПД — на конец сентября. Это остаток зарегистрированных субъектов, а не количество регистраций за девять месяцев. Динамика — к сопоставимому срезу годом ранее. Самозанятых нельзя суммировать с ЮЛ и ИП: часть плательщиков НПД имеет статус ИП.` };
}
