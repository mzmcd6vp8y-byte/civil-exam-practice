// 계산형 문제 생성기: 숫자는 무작위, 정답은 공식으로 계산, 오답은 흔한 실수로 만든다.
// 각 생성기: calc(p) = {answer, wrong:[[값, 실수유형], ...]}, pick(r) = 무작위 p, text(p) = 문제/해설
(function () {
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const lg = Math.log10;
  const EULER_SUP = [['양단 힌지', 1], ['1단 고정 1단 자유', 2], ['양단 고정', 0.5], ['1단 고정 1단 힌지', 0.7]];

  const G = [
    {
      id: 'beam-udl', subject: '응용역학', item: '정정보', unit: 'kN·m', digits: 1,
      basis: '단순보 등분포하중 최대 휨모멘트 M = wL²/8 (구조역학(1) 정정보)',
      pick: r => ({ w: pick(r, [6, 8, 10, 12, 15, 18, 20, 24]), L: pick(r, [4, 5, 6, 7, 8, 9, 10, 12]) }),
      calc: ({ w, L }) => ({
        answer: w * L * L / 8,
        wrong: [[w * L * L / 4, '전체하중 wL을 중앙 집중하중으로 보고 PL/4 적용'], [w * L * L / 2, '캔틸레버 공식(wL²/2)과 혼동'], [w * L / 8, 'L 제곱 누락']],
      }),
      text: ({ w, L }, v) => ({
        q: `경간 ${L} m인 단순보 전 구간에 등분포하중 ${w} kN/m가 작용한다. 최대 휨모멘트는?`,
        why: `단순보 등분포하중의 최대 휨모멘트는 경간 중앙에서 M = wL²/8 = ${w}×${L}²/8 = ${v} kN·m이다.`,
      }),
    },
    {
      id: 'euler-column', subject: '응용역학', item: '기둥', unit: 'kN', digits: 1,
      basis: '오일러 좌굴하중 Pcr = π²EI/(KL)², K: 양단힌지 1.0, 1단고정1단자유 2.0, 양단고정 0.5, 1단고정1단힌지 0.7 (구조역학(2) 기둥)',
      pick: r => ({ s: Math.floor(r() * 4), E: pick(r, [200, 205, 210]), I: pick(r, [2000, 3000, 5000, 8000, 10000, 15000]), L: pick(r, [3, 4, 5, 6, 8]) }),
      calc: ({ s, E, I, L }) => {
        const K = EULER_SUP[s][1], EI = E * I * 0.01; // GPa·cm⁴ → kN·m²: ×10⁶ kN/m² × 10⁻⁸ m⁴
        const P = k => Math.PI * Math.PI * EI / Math.pow(k * L, 2);
        const w = [[P(1), 'K 미적용(K=1 사용)'], [P(1 / K), '유효길이계수를 반대로(1/K)'],
          [Math.PI * Math.PI * EI / (K * L), '(KL) 제곱 누락'], [EI / Math.pow(K * L, 2), 'π² 누락']];
        for (const [, k] of EULER_SUP) if (k !== K) w.push([P(k), `지지조건 착오(K=${k} 적용)`]);
        return { answer: P(K), wrong: w };
      },
      text: ({ s, E, I, L }, v) => {
        const [name, K] = EULER_SUP[s], EI = E * I * 0.01;
        return {
          q: `길이 ${L} m인 강재 기둥이 ${name} 조건이다(유효길이계수 K=${K}). 탄성계수 E = ${E} GPa, 단면2차모멘트 I = ${I} cm⁴일 때 오일러 좌굴하중 Pcr은?`,
          why: `단위 환산: E = ${E} GPa = ${E}×10⁶ kN/m², I = ${I} cm⁴ = ${I}×10⁻⁸ m⁴이므로 EI = ${+EI.toFixed(2)} kN·m². Pcr = π²EI/(KL)² = π²×${+EI.toFixed(2)}/(${K}×${L})² = ${v} kN.`,
        };
      },
    },
    {
      id: 'traverse-lat', subject: '측량학', item: '다각측량', unit: 'm', digits: 2,
      basis: '위거 = L·cos α, 경거 = L·sin α (측량학 다각측량)',
      pick: r => ({ L: pick(r, [85.4, 102.6, 120.0, 134.8, 150.2, 98.5, 176.3]), d: 20 + Math.floor(r() * 300), m: pick(r, [10, 15, 20, 30, 40, 45, 50]) }),
      calc: ({ L, d, m }) => {
        const rad = x => x * Math.PI / 180, a = d + m / 60;
        return {
          answer: L * Math.cos(rad(a)),
          wrong: [[L * Math.sin(rad(a)), '위거와 경거 혼동(sin·cos 바뀜)'], [-L * Math.cos(rad(a)), '방위각 상한에 따른 부호 착오'], [L * Math.cos(rad(d + m / 100)), '도·분을 소수로 착각(30′을 0.30°로)']],
        };
      },
      text: ({ L, d, m }, v) => ({
        q: `측선 AB의 길이가 ${L} m, 방위각이 ${d}°${m}′일 때 측선 AB의 위거는?`,
        why: `위거 = L·cos α = ${L}×cos(${d}°${m}′) = ${v} m. 분은 60으로 나누어 도로 바꾼다(${m}′ = ${(m / 60).toFixed(4)}°).`,
      }),
    },
    {
      id: 'scale-area', subject: '측량학', item: '면적측량', unit: 'm²', digits: 0,
      basis: '실제면적 = 도상면적 × (축척분모)², 1 cm² = 10⁻⁴ m² (측량학 면적 계산)',
      pick: r => ({ m: pick(r, [1000, 1200, 2000, 2500, 3000, 5000]), a: pick(r, [12, 15, 18, 20, 24, 25, 30, 40, 50]) }),
      calc: ({ m, a }) => ({
        answer: a * m * m * 1e-4,
        wrong: [[a * m * 1e-4, '축척 제곱 누락(길이비 m만 적용)'], [a * m * m * 1e-2, 'cm²→m² 환산 착오(10⁻²)'], [a * 2 * m * 1e-4, '축척 제곱 대신 2배 적용'], [a * m * m, 'cm²→m² 환산 누락']],
      }),
      text: ({ m, a }, v) => ({
        q: `축척 1/${m} 도면에서 어떤 토지의 도상면적을 구적기로 측정하니 ${a} cm²였다. 이 토지의 실제 면적은?`,
        why: `면적비는 축척의 제곱이므로 실제면적 = ${a} cm² × ${m}² = ${+(a * m * m).toPrecision(10)} cm². 1 cm² = 10⁻⁴ m²이므로 ${+(a * m * m).toPrecision(10)}×10⁻⁴ = ${v} m².`,
      }),
    },
    {
      id: 'manning-rect', subject: '수리학및수문학', item: '개수로', unit: 'm/s', digits: 2,
      basis: 'Manning 공식 V = (1/n)R^(2/3)I^(1/2), R = A/P (수리학 개수로)',
      pick: r => ({ b: pick(r, [2, 2.5, 3, 4, 5, 6]), h: pick(r, [0.5, 0.8, 1, 1.2, 1.5, 2]), n: pick(r, [0.013, 0.015, 0.02, 0.025]), I: pick(r, [1, 2, 4, 5, 8]) / 1000 }),
      calc: ({ b, h, n, I }) => {
        const V = R => Math.pow(R, 2 / 3) * Math.sqrt(I) / n;
        return {
          answer: V(b * h / (b + 2 * h)),
          wrong: [[V(b * h / (b + h)), '윤변에 측벽 한쪽만 포함'], [V(h), '경심 R을 수심 h로 근사(광폭 아님)'], [Math.pow(b * h / (b + 2 * h), 1 / 2) * Math.pow(I, 2 / 3) / n, 'R과 I의 지수(2/3, 1/2) 뒤바뀜']],
        };
      },
      text: ({ b, h, n, I }, v) => {
        const R = b * h / (b + 2 * h);
        return {
          q: `폭 ${b} m인 직사각형 개수로에 수심 ${h} m로 물이 흐른다. 조도계수 n = ${n}, 수로경사 I = ${I * 1000}/1000일 때 Manning 공식에 의한 평균유속은?`,
          why: `A = ${b}×${h} = ${+(b * h).toFixed(3)} m², P = b+2h = ${b + 2 * h} m, R = A/P = ${R.toFixed(4)} m. V = (1/n)R^(2/3)I^(1/2) = ${v} m/s.`,
        };
      },
    },
    {
      id: 'orifice', subject: '수리학및수문학', item: '오리피스', unit: 'L/s', digits: 1,
      basis: '소형 오리피스 유량 Q = C·A·√(2gh), A = πd²/4 (수리학 오리피스)',
      pick: r => ({ d: pick(r, [3, 4, 5, 6, 8, 10]), h: pick(r, [1.5, 2, 2.5, 3, 4, 5, 6]), C: pick(r, [0.6, 0.61, 0.62, 0.63, 0.64, 0.65]) }),
      calc: ({ d, h, C }) => {
        const A = Math.PI * d * d / 4 * 1e-4, g = 9.8, Q = (c, a, f) => c * a * f * 1000;
        return {
          answer: Q(C, A, Math.sqrt(2 * g * h)),
          wrong: [[Q(1, A, Math.sqrt(2 * g * h)), 'C 누락(Q = A√(2gh))'], [Q(C, A, Math.sqrt(g * h)), '2 누락(√(gh))'],
            [Q(C, 4 * A, Math.sqrt(2 * g * h)), '면적 A = πd²(÷4 누락)'], [Q(C, A, 2 * g * h), 'v = √(2gh)에서 √ 누락']],
        };
      },
      text: ({ d, h, C }, v) => {
        const A = Math.PI * d * d / 4 * 1e-4;
        return {
          q: `수면에서 오리피스 중심까지의 깊이가 ${h} m이고 지름 ${d} cm인 원형 소형 오리피스로 물이 유출된다. 유량계수 C = ${C}, 중력가속도 g = 9.8 m/s²일 때 유량은?`,
          why: `A = πd²/4 = π×(${d / 100})²/4 = ${A.toFixed(6)} m². Q = C·A·√(2gh) = ${C}×${A.toFixed(6)}×√(2×9.8×${h}) = ${(v / 1000).toFixed(5)} m³/s = ${v} L/s.`,
        };
      },
    },
    {
      id: 'rc-mn', subject: '철근콘크리트및강구조', item: '휨과 압축', unit: 'kN·m', digits: 1,
      basis: 'KDS 14 20 20:2022 등가직사각형 응력블록, fck ≤ 40MPa에서 η = 1.0 (철근콘크리트 강의 2·4장)',
      pick: r => ({ b: pick(r, [250, 300, 350, 400]), d: pick(r, [450, 500, 550, 600]), As: pick(r, [1500, 1935, 2028, 2400, 2870]), fck: pick(r, [24, 27, 30, 35]), fy: pick(r, [400, 500]) }),
      // 인장지배(εt ≥ max(0.005, 2.5εy))인 단면만: 철근 항복 가정과 φ = 0.85가 성립
      valid: ({ b, d, As, fck, fy }) => { const c = As * fy / (0.85 * fck * b) / 0.8; return 0.0033 * (d - c) / c >= Math.max(0.005, 2.5 * fy / 200000); },
      calc: ({ b, d, As, fck, fy }) => {
        const a = As * fy / (0.85 * fck * b), Mn = As * fy * (d - a / 2) / 1e6;
        return {
          answer: Mn,
          wrong: [[As * fy * (d - a) / 1e6, '모멘트 팔을 d−a/2 대신 d−a로'], [0.85 * Mn, '공칭강도 Mn과 설계강도 φMn 혼동(φ=0.85 적용)'], [As * fy * (d - As * fy / (fck * b) / 2) / 1e6, '등가응력 크기 0.85fck에서 0.85 누락'], [As * fy * d / 1e6, '모멘트 팔을 d−a/2 대신 d로']],
        };
      },
      text: ({ b, d, As, fck, fy }, v) => {
        const a = As * fy / (0.85 * fck * b);
        return {
          q: `폭 b = ${b} mm, 유효깊이 d = ${d} mm인 단철근 직사각형 보에 인장철근 As = ${As} mm²가 배근되어 있다. fck = ${fck} MPa, fy = ${fy} MPa일 때 공칭휨강도 Mn은? (인장철근 항복, KDS 14 20 20 등가응력블록 적용)`,
          why: `fck ≤ 40MPa이므로 η = 1.0. a = As·fy/(0.85·fck·b) = ${a.toFixed(1)} mm. Mn = As·fy(d − a/2) = ${v} kN·m.`,
        };
      },
    },
    {
      id: 'rc-vc', subject: '철근콘크리트및강구조', item: '전단', unit: 'kN', digits: 1,
      basis: '콘크리트 공칭전단강도 Vc = (1/6)λ√fck·bw·d, 보통중량 λ=1.0 (KDS 14 20 22 철근콘크리트 전단)',
      pick: r => ({ bw: pick(r, [250, 300, 350, 400, 450]), d: pick(r, [450, 500, 550, 600, 650]), fck: pick(r, [21, 24, 27, 30, 35]) }),
      calc: ({ bw, d, fck }) => {
        const Vc = (c, f) => c * f * bw * d / 1000; // N → kN
        const base = Vc(1 / 6, Math.sqrt(fck));
        return {
          answer: base,
          wrong: [[Vc(1 / 6, fck), 'fck에 √ 누락'], [Vc(1 / 3, Math.sqrt(fck)), '계수 1/6 대신 1/3'], [0.75 * base, '설계강도 φVc(φ=0.75)와 혼동'], [base * 10, 'N→kN 환산 착오(÷100)']],
        };
      },
      text: ({ bw, d, fck }, v) => ({
        q: `복부 폭 bw = ${bw} mm, 유효깊이 d = ${d} mm인 철근콘크리트 보의 콘크리트가 부담하는 공칭전단강도 Vc는? (fck = ${fck} MPa, 보통중량 콘크리트 λ = 1.0, KDS 14 20 22 간이식 적용)`,
        why: `Vc = (1/6)λ√fck·bw·d = (1/6)×1.0×√${fck}×${bw}×${d} = ${+(Math.sqrt(fck) / 6 * bw * d).toFixed(0)} N. 1 kN = 1,000 N이므로 ${v} kN.`,
      }),
    },
    {
      id: 'consolidation', subject: '토질및기초', item: '압밀', unit: 'cm', digits: 1,
      basis: '정규압밀 1차 압밀침하량 S = Cc·H/(1+e0)·log((σ′0+Δσ)/σ′0) (토질역학 8장)',
      pick: r => ({ H: pick(r, [2, 3, 4, 5, 6, 8]), Cc: pick(r, [0.25, 0.3, 0.35, 0.4, 0.5, 0.6]), e0: pick(r, [0.8, 0.9, 1.0, 1.1, 1.2, 1.5]), s0: pick(r, [40, 50, 60, 80, 100]), ds: pick(r, [20, 30, 40, 50, 60, 80]) }),
      calc: ({ H, Cc, e0, s0, ds }) => {
        const S = (lgv, den) => Cc * H / den * lgv * 100;
        return {
          answer: S(lg((s0 + ds) / s0), 1 + e0),
          wrong: [[S(Math.log((s0 + ds) / s0), 1 + e0), '상용로그 대신 자연로그(ln) 사용'], [S(lg((s0 + ds) / s0), e0), '분모 1+e0 대신 e0'], [S(lg((s0 + ds) / s0), 1 + e0) / 2, '층 두께 H 대신 배수거리 H/2(압밀시간 식과 혼동)']],
        };
      },
      text: ({ H, Cc, e0, s0, ds }, v) => ({
        q: `두께 ${H} m의 정규압밀 점토층 중앙에서 초기 유효응력이 ${s0} kPa이고, 구조물 하중으로 ${ds} kPa가 증가한다. 압축지수 Cc = ${Cc}, 초기 간극비 e0 = ${e0}일 때 1차 압밀침하량은?`,
        why: `S = Cc·H/(1+e0)·log((σ′0+Δσ)/σ′0) = ${Cc}×${H}/(1+${e0})×log(${s0 + ds}/${s0}) = ${v} cm.`,
      }),
    },
    {
      id: 'rankine-active', subject: '토질및기초', item: '토압', unit: 'kN/m', digits: 1,
      basis: '랭킨 주동토압 합력 Pa = ½γH²Ka, Ka = tan²(45°−φ/2) (토질역학 토압)',
      pick: r => ({ g: pick(r, [16, 17, 18, 19, 20]), H: pick(r, [3, 4, 5, 6, 8, 10]), f: pick(r, [25, 28, 30, 32, 35, 38]) }),
      calc: ({ g, H, f }) => {
        const t = x => Math.tan((45 + x * f / 2) * Math.PI / 180), Ka = t(-1) ** 2, Kp = t(1) ** 2;
        return {
          answer: 0.5 * g * H * H * Ka,
          wrong: [[0.5 * g * H * H * Kp, '주동 Ka 대신 수동 Kp 사용'], [g * H * H * Ka, '합력의 ½ 누락'], [0.5 * g * H * Ka, 'H 제곱 누락(H만 곱함)'], [0.5 * g * H * H * t(-1), 'Ka의 tan 제곱 누락']],
        };
      },
      text: ({ g, H, f }, v) => {
        const Ka = Math.pow(Math.tan((45 - f / 2) * Math.PI / 180), 2);
        return {
          q: `높이 ${H} m인 연직 옹벽 뒤 뒤채움이 단위중량 γ = ${g} kN/m³, 내부마찰각 φ = ${f}°인 균질한 사질토(c = 0, 수평 지표면, 벽체 마찰 없음)일 때, 랭킨 이론에 의한 주동토압 합력은?`,
          why: `Ka = tan²(45° − φ/2) = tan²(${45 - f / 2}°) = ${Ka.toFixed(4)}. Pa = ½γH²Ka = 0.5×${g}×${H}²×${Ka.toFixed(4)} = ${v} kN/m.`,
        };
      },
    },
    {
      id: 'pipe-full', subject: '상하수도공학', item: '하수관로', unit: 'm/s', digits: 2,
      basis: '원형관 만관 Manning 공식, R = D/4 (상하수도공학 하수관로)',
      pick: r => ({ D: pick(r, [0.3, 0.45, 0.6, 0.8, 1.0, 1.2]), n: pick(r, [0.012, 0.013, 0.015]), I: pick(r, [2, 3, 4, 5, 6]) }),
      calc: ({ D, n, I }) => {
        const V = (R, i) => Math.pow(R, 2 / 3) * Math.sqrt(i) / n;
        return {
          answer: V(D / 4, I / 1000),
          wrong: [[V(D / 2, I / 1000), '경심 R을 반지름 D/2로'], [V(D, I / 1000), '경심 R을 지름 D로'], [V(D / 4, I / 100), '‰을 %로 환산(1/1000 대신 1/100)']],
        };
      },
      text: ({ D, n, I }, v) => ({
        q: `지름 ${D * 1000} mm 원형 하수관이 만관으로 흐른다. 조도계수 n = ${n}, 동수경사 ${I}‰일 때 Manning 공식에 의한 유속은?`,
        why: `원형관 만관의 경심 R = A/P = (πD²/4)/(πD) = D/4 = ${D / 4} m. V = (1/n)R^(2/3)I^(1/2) = (1/${n})×${D / 4}^(2/3)×(${I}/1000)^(1/2) = ${v} m/s.`,
      }),
    },
    {
      id: 'settling-load', subject: '상하수도공학', item: '침전지', unit: 'm³/m²·d', digits: 1,
      basis: '침전지 표면부하율 = Q/A (m³/m²·d), 직사각형 A = L×B (상하수도공학 침전지)',
      pick: r => ({ Q: pick(r, [3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000]), L: pick(r, [20, 25, 30, 40]), B: pick(r, [5, 6, 8, 10]), H: pick(r, [3, 3.5, 4]) }),
      valid: ({ Q, L, B }) => Q / (L * B) >= 15 && Q / (L * B) <= 60,
      calc: ({ Q, L, B, H }) => ({
        answer: Q / (L * B),
        wrong: [[Q / (L * B * H), '면적 대신 부피로 나눔(체류시간 혼동)'], [Q / B, '폭 B만으로 나눔'], [Q / L, '길이 L만으로 나눔'], [Q / (24 * L * B), 'm³/d를 24로 한 번 더 나눔']],
      }),
      text: ({ Q, L, B, H }, v) => ({
        q: `계획 처리수량 ${Q} m³/d인 직사각형 침전지의 길이 ${L} m, 폭 ${B} m, 유효수심 ${H} m이다. 이 침전지의 표면부하율은?`,
        why: `표면적 A = L×B = ${L}×${B} = ${L * B} m². 표면부하율 = Q/A = ${Q}/${L * B} = ${v} m³/m²·d (수심은 표면부하율과 무관).`,
      }),
    },
  ];

  // 문제 1개 생성: 보기 4개가 서로 2% 이상 다를 때까지 다시 뽑는다
  function make(g, r = Math.random) {
    for (let t = 0; t < 200; t++) {
      const p = g.pick(r);
      if (g.valid && !g.valid(p)) continue;
      const c = g.calc(p);
      const far = (x, y) => Math.abs(x - y) > 0.02 * Math.max(Math.abs(x), Math.abs(y));
      // 오답 후보를 앞에서부터 골라, 정답·이미 고른 보기와 2% 이상 다른 것만 3개 쓴다
      const vals = [[c.answer, null]];
      for (const w of c.wrong) if (vals.length < 4 && isFinite(w[0]) && w[0] !== 0 && vals.every(([y]) => far(w[0], y))) vals.push(w);
      if (vals.length < 4 || !isFinite(c.answer) || c.answer === 0) continue;
      const fmt = x => x.toFixed(g.digits);
      const order = [0, 1, 2, 3];
      for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } // 정답 위치가 고정되지 않게 섞음
      const choices = order.map(i => `${fmt(vals[i][0])} ${g.unit}`);
      if (new Set(choices).size < 4) continue;
      const t2 = g.text(p, fmt(c.answer));
      return { gen: g.id, subject: g.subject, item: g.item, q: t2.q, choices, answer: order.indexOf(0), mistakes: order.map(i => vals[i][1]), why: t2.why, basis: g.basis };
    }
    return null;
  }

  const api = { GENERATORS: G, make };
  if (typeof module !== 'undefined') module.exports = api; else window.GEN = api;
})();
