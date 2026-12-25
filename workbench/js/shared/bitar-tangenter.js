/* WinBliss² — the keyboard of symbol parts (Håkan's list, 2026-12-22), the same keys in the
   same places in Blissbitar and Hänga gubbe (2026-12-25). The look is css/wb-bitar.css.
   show = the form drawn, fams = the families the key stands for. Family Y is split:
   Y1–Y20 are digits, Y21–Y25 punctuation. Needs lang.js and the engine. */
'use strict';
const wbBitar = (() => {
  const tr = (en, sv) => (wbLang() === 'sv' ? sv : en);
  const KEYS = [
    { show: 'A1', fams: 'A' }, { show: 'B1', fams: 'B' }, { show: 'C1', fams: 'C' }, { show: 'D1', fams: 'D' },
    { show: 'E1', fams: 'E' }, { show: 'F1', fams: 'F' }, { show: 'G2', fams: 'G' }, { show: 'H3', fams: 'HI' },
    { show: 'J1', fams: 'JK' }, { show: 'L1', fams: 'LM' }, { show: 'N1', fams: 'NO' }, { show: 'P1', fams: 'P' },
    { show: 'Q1', fams: 'Q' }, { show: 'R1', fams: 'R' }, { show: 'S1', fams: 'S' }, { show: 'T1', fams: 'T' },
    { show: 'U1', fams: 'U' }, { show: 'V1', fams: 'V' }, { show: 'W4', fams: 'W' },
    { text: '123', fams: '1', name: tr('Digits', 'Siffror') }, { text: ',!?', fams: '!', name: tr('Punctuation', 'Skiljetecken') },
    { text: 'ABC', fams: 'Z', name: tr('Letters', 'Bokstäver') },
  ];
  const keyOfFam = new Map();
  KEYS.forEach((k, i) => { for (const f of k.fams) keyOfFam.set(f, i); });
  const keyOfElement = (e) => keyOfFam.get(e[0] === 'Y' ? (e[1] >= 21 ? '!' : '1') : e[0]);
  const keyName = (k) => k.name || tr('Family ', 'Familj ') + [...k.fams].join(tr(' and ', ' och '));
  /** What is drawn on a key that is px wide; stroke in units (0.55 = the usual thickness). */
  const draw = (k, px, stroke = 0.55) => (k.text ? '<span class="t">' + k.text + '</span>' :
    blissSVG({ e: [[k.show[0], +k.show.slice(1), 1, 0, 0, 0, 0, 0, '', 0, 4]] },
      // the dot (Q) is drawn bigger than it is, else it hardly shows on a key
      { unit: px * (k.show === 'Q1' ? 0.25 : 0.09), strokeUnits: stroke, color: 'currentColor' }));
  /** The size of a centimetre and the line thickness, as set in Blissbitar. */
  const own = (k, d, lo, hi) => { let v; try { v = parseFloat(localStorage.getItem('wb-bitar-' + k)); } catch (_) {} return v >= lo && v <= hi ? v : d; };
  return { KEYS, keyOfFam, keyOfElement, keyName, draw, own };
})();
