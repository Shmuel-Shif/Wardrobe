/**
 * stylist.js — סטייליסט חכם מקומי + דירוג לוקים
 */
(function () {
  'use strict';

  const EVENT_RULES = {
    'דייט': { events: ['ערב', 'אירוע'], colors: ['שחור', 'אדום', 'ורוד', 'בורדו'], preferDress: true },
    'חתונה': { events: ['אירוע', 'ערב'], colors: ['שחור', 'לבן', 'בז\'', 'זהב', 'רוז'], preferDress: true },
    'עבודה': { events: ['עבודה'], colors: ['לבן', 'שחור', 'נייבי', 'אפור', 'בז\'', 'חום'], formal: true },
    'שבת': { events: ['אירוע', 'יומיומי'], colors: ['לבן', 'בז\'', 'כחול', 'ורוד'], modest: true },
    'לוק שחור': { colors: ['שחור'], strictColor: true },
    'קז\'ואל': { events: ['יומיומי'], colors: ['כחול', 'בז\'', 'אפור', 'ורוד', 'ירוק'] }
  };

  const COLOR_SCORE = {
    'שחור': ['לבן', 'אפור', 'אדום', 'בז\'', 'זהב', 'ורוד'],
    'לבן': ['שחור', 'נייבי', 'בז\'', 'אדום', 'כחול'],
    'נייבי': ['לבן', 'בז\'', 'ורוד'],
    'בז\'': ['חום', 'לבן', 'שחור', 'ירוק', 'כחול כהה'],
    'חום': ['בז\'', 'לבן', 'זהב', 'ירוק'],
    'כחול כהה': ['לבן', 'בז\'', 'ורוד'],
    'בורדו': ['בז\'', 'שחור', 'זהב'],
    'ורוד': ['אפור', 'לבן', 'נייבי']
  };

  function pick(items, filter, fallback) {
    const list = items.filter(filter);
    if (list.length) return list[Math.floor(Math.random() * list.length)];
    return fallback ? items[0] : null;
  }

  function buildOutfit(clothes, eventKey) {
    const rule = EVENT_RULES[eventKey] || EVENT_RULES['קז\'ואל'];
    const matchColor = c => !rule.strictColor || rule.colors.includes(c.color);
    const matchEvent = c => !rule.events || rule.events.includes(c.event);

    const tops = clothes.filter(c => c.category === 'חולצות' && matchColor(c) && matchEvent(c));
    const skirts = clothes.filter(c => c.category === 'חצאיות' && matchColor(c) && matchEvent(c));
    const dresses = clothes.filter(c => c.category === 'שמלות' && matchColor(c) && matchEvent(c));
    const shoes = clothes.filter(c => c.category === 'נעליים');
    const bags = clothes.filter(c => c.category === 'תיקים');
    const acc = clothes.filter(c => c.category === 'אקססוריז');

    const outfit = { items: [], zones: [] };

    if (rule.preferDress && dresses.length) {
      const d = pick(dresses, () => true);
      outfit.items.push(d);
      outfit.zones.push({ zone: 'top', id: d.id });
    } else {
      const top = pick(tops, () => true) || pick(clothes.filter(c => c.category === 'חולצות'), () => true);
      const bottom = pick(skirts, () => true) || pick(dresses, () => true);
      if (top) { outfit.items.push(top); outfit.zones.push({ zone: 'top', id: top.id }); }
      if (bottom) { outfit.items.push(bottom); outfit.zones.push({ zone: 'bottom', id: bottom.id }); }
    }

    const shoe = pick(shoes, () => true);
    const bag = pick(bags, () => true);
    const accessory = pick(acc, () => true);

    if (shoe) { outfit.items.push(shoe); outfit.zones.push({ zone: 'shoes', id: shoe.id }); }
    if (bag) { outfit.items.push(bag); outfit.zones.push({ zone: 'accessory', id: bag.id }); }
    else if (accessory) { outfit.items.push(accessory); outfit.zones.push({ zone: 'accessory', id: accessory.id }); }

    outfit.title = `לוק ${eventKey}`;
    outfit.description = outfit.items.map(i => i.name).join(' · ') || 'הוסיפי בגדים לארון כדי לבנות לוק';
    return outfit;
  }

  function scoreLook(clothes, zones) {
    const items = zones.map(z => clothes.find(c => c.id === z.id)).filter(Boolean);
    if (!items.length) return { score: 0, colors: 0, harmony: 0, tips: ['גררי לפחות פריט אחד ללוק'] };

    let colorScore = 70;
    const colors = items.map(i => i.color);
    for (let i = 0; i < colors.length; i++) {
      for (let j = i + 1; j < colors.length; j++) {
        const good = COLOR_SCORE[colors[i]]?.includes(colors[j]) || COLOR_SCORE[colors[j]]?.includes(colors[i]);
        colorScore += good ? 8 : -6;
      }
    }
    colorScore = Math.min(100, Math.max(20, colorScore));

    const cats = new Set(items.map(i => i.category));
    let completeness = 50;
    if (cats.has('חולצות') || cats.has('שמלות')) completeness += 15;
    if (cats.has('חצאיות') || cats.has('שמלות')) completeness += 15;
    if (cats.has('נעליים')) completeness += 12;
    if (cats.has('תיקים') || cats.has('אקססוריז')) completeness += 8;

    const score = Math.round((colorScore * 0.55 + completeness * 0.45));
    const tips = getImprovementTips(score, items, cats);

    return { score, colors: colorScore, harmony: completeness, tips, items };
  }

  function getImprovementTips(score, items, cats) {
    const tips = [];
    if (!cats.has('נעליים')) tips.push('הוסיפי נעליים להשלמת הלוק');
    if (!cats.has('תיקים') && !cats.has('אקססוריז')) tips.push('אקססוריז יוסיפו נוכחות');
    if (score < 60) tips.push('נסי שילוב צבעים נייטרליים עם נגיעת צבע אחת');
    if (items.some(i => i.color === 'שחור') && items.some(i => i.color === 'חום')) tips.push('שחור וחום — שילובי עומק מומלצים');
    if (score >= 85) tips.push('לוק מושלם! שמרי אותו באוסף');
    if (!tips.length) tips.push('מאוזן ואלגנטי — המשיכי כך');
    return tips.slice(0, 3);
  }

  function sortClothes(clothes, sortBy) {
    const list = [...clothes];
    switch (sortBy) {
      case 'צבע':
        return list.sort((a, b) => a.color.localeCompare(b.color, 'he'));
      case 'עונה':
        return list.sort((a, b) => a.season.localeCompare(b.season, 'he'));
      case 'אחרון':
        return list.sort((a, b) => (b.lastUsed || b.addedAt || 0) - (a.lastUsed || a.addedAt || 0));
      default:
        return list.sort((a, b) => a.name.localeCompare(b.name, 'he'));
    }
  }

  function filterClothes(clothes, { query, season, color }) {
    return clothes.filter(c => {
      if (query) {
        const q = query.toLowerCase();
        const hay = `${c.name} ${c.color} ${c.category} ${c.event}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (season && season !== 'הכל' && c.season !== season && c.season !== 'כל העונות') return false;
      if (color && color !== 'הכל' && c.color !== color) return false;
      return true;
    });
  }

  window.StylistEngine = {
    EVENT_RULES: Object.keys(EVENT_RULES),
    buildOutfit,
    scoreLook,
    sortClothes,
    filterClothes
  };
})();
