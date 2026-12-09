const AssessmentCore = (() => {
  function nameValid(value) {
    return typeof value === 'string' && value.trim().length <= 100 &&
      /^[\p{L}\p{M}][\p{L}\p{M}'’.\-]*(?: +[\p{L}\p{M}][\p{L}\p{M}'’.\-]*)+$/u.test(value.trim());
  }
  function uniqueSample(bank, limit = 70, random = Math.random) {
    const shuffled = [...bank];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const prompts = new Set(), ids = new Set(), result = [];
    for (const q of shuffled) {
      const prompt = (q.stem || q.q).normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
      if (ids.has(q.id) || prompts.has(prompt)) continue;
      ids.add(q.id); prompts.add(prompt); result.push(q);
      if (result.length === limit) break;
    }
    return result;
  }
  function key(q) {
    const fields = q.fields || q.tasks;
    if (fields) return {fields: fields.map((f,i) => ({key: String(f.key ?? i), correct:f.correct, typed:!!f.typed}))};
    return {correct:q.correct};
  }
  function fieldMatch(field, value) {
    if (!field.typed) return value === field.correct;
    const clean = v => String(v ?? '').trim().replace(/\s+/g,' ');
    const expected = clean(field.correct), given = clean(value);
    return /^(chmod|grep|pwd|df|du|top)\b/.test(expected) ? given === expected : given.toLowerCase() === expected.toLowerCase();
  }
  function grade(key, value) {
    if (key.fields) return key.fields.filter(f => fieldMatch(f,value?.[f.key])).length / key.fields.length;
    return Array.isArray(value) && value.length === key.correct.length && key.correct.every(v => value.includes(v)) ? 1 : 0;
  }
  function summary(keys, ids, answers, threshold) {
    const points = ids.map(id => grade(keys[id], answers[id]));
    const ratio = points.reduce((sum,x) => sum+x,0)/ids.length;
    const correct = points.filter(x=>x===1).length;
    return {ratio, correct, incorrect:ids.length-correct, total:ids.length, status:ratio>=threshold?'Pass':'Fail'};
  }
  return {nameValid,uniqueSample,key,grade,summary};
})();
