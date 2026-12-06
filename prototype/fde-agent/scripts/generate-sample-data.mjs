// 가상 고객사 "한웨이 트레이딩(上海汉蔚贸易)" 샘플 데이터 생성기 (결정적: 항상 같은 결과)
// 시나리오: 중국 법인(한국인 대표)이 중국 화장품을 소싱해 한국 바이어에게 직접 수출
// 사용: node scripts/generate-sample-data.mjs <임시작업디렉터리>
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'data/hanwi-trading');
const RAW = path.join(OUT, 'raw');
const TMP = process.argv[2];
if (!TMP) throw new Error('임시 디렉터리 경로를 인자로 주세요');
fs.mkdirSync(TMP, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
for (const d of ['purchase-fapiao', 'export-invoices', 'packing-lists', 'bl', 'export-declarations', 'bank', 'tax', 'inventory', 'chats', 'memos'])
  fs.mkdirSync(path.join(RAW, d), { recursive: true });

// ---------- 유틸 ----------
const n0 = (x) => Math.round(x).toLocaleString('en-US');
const n2 = (x) => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (x) => Math.round(x * 100) / 100;
const addDays = (d, k) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
const addMonths = (d, k) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCMonth(t.getUTCMonth() + k); return t.toISOString().slice(0, 10); };
const diffDays = (a, b) => Math.round((new Date(a) - new Date(b)) / 864e5);
const w = (rel, content) => fs.writeFileSync(path.join(RAW, rel), content);
const csv = (rows) => '﻿' + rows.map((r) => r.map((c) => { const s = String(c ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n') + '\n';
const lastDay = (d) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCMonth(t.getUTCMonth() + 1, 0); return t.toISOString().slice(0, 10); };
const firstDay = (d) => d.slice(0, 8) + '01';

let tmpN = 0;
function render(html, outPath, kind = 'pdf', size = '900,1200') {
  const f = path.join(TMP, `t${tmpN++}.html`);
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8">${html}`);
  const base = ['--headless', '--disable-gpu', '--hide-scrollbars'];
  const args = kind === 'pdf' ? [...base, '--no-pdf-header-footer', `--print-to-pdf=${outPath}`, 'file://' + f] : [...base, `--screenshot=${outPath}`, `--window-size=${size}`, 'file://' + f];
  try { execFileSync(CHROME, args, { stdio: 'ignore' }); } catch { /* chrome 종료 코드 불안정 */ }
  if (!fs.existsSync(outPath)) throw new Error('렌더 실패: ' + outPath);
}

// ---------- 환율 (가상, USD→CNY) ----------
// 같은 날도 기준이 셋: 은행 결제일 환율 / 세관(월초 고시) / 장부(월말)
const mid = (d) => 7.1 + 0.05 * Math.sin(new Date(d).getTime() / 864e5 / 11);
const rBankBuy = (d) => r2(mid(d) - 0.04);   // 외화 → 위안 (结汇)
const rCustoms = (d) => Math.round(mid(firstDay(d)) * 10000) / 10000; // 海关 월초 고시
const rBook = (d) => r2(mid(lastDay(d)));    // 장부 월말

// ---------- 마스터 ----------
const CO = { zh: '上海汉蔚贸易有限公司', en: 'Shanghai Hanwi Trading Co., Ltd.', ko: '한웨이 트레이딩(상하이)', uscc: '91310000MA0000000X', addr: '上海市浦东新区张江路88号5层 (가상)' };
const SUP = {
  yueyan: { zh: '广州悦颜生物科技有限公司', en: 'Guangzhou Yueyan Biotechnology Co., Ltd.', short: '悦颜', chat: '悦颜-陈经理', bank: 'YUEYAN BIOTECH GZ', city: '广州', terms: '30%预付，发货后15天内付清尾款', pre: 'YY' },
  huamu: { zh: '杭州花沐化妆品有限公司', en: 'Hangzhou Huamu Cosmetics Co., Ltd.', short: '花沐', chat: '花沐面膜-小周', bank: 'HZ HUAMU COSMETICS', city: '杭州', terms: '月结30天，每月25日对账', pre: 'HM' },
  caiyun: { zh: '深圳彩韵美妆科技有限公司', en: 'Shenzhen Caiyun Beauty Technology Co., Ltd.', short: '彩韵', chat: '彩韵-Lily', bank: 'SZ CAIYUN BEAUTY', city: '深圳', terms: '100%预付款', pre: 'CY' },
  fangze: { zh: '上海芳泽日化有限公司', en: 'Shanghai Fangze Daily Chemical Co., Ltd.', short: '芳泽', chat: '芳泽-王总', bank: 'SH FANGZE DAILYCHEM', city: '上海', terms: '月结45天', pre: 'FZ' },
};
const BUY = {
  allday: { ko: '올데이뷰티', en: 'Allday Beauty Co., Ltd.', rn: '서울 강남구 (가상) / 책임판매업 등록번호 제0000-0001호(가상)', terms: '선입금 30%, 잔금 B/L일+30일', min: 365 },
  glow: { ko: '글로우랩', en: 'GlowLab Inc.', rn: '서울 성동구 (가상) / 책임판매업 등록번호 제0000-0002호(가상)', terms: 'B/L일+45일 후불(O/A)', min: 180 },
  happy: { ko: '해피코스', en: 'Happycos Co., Ltd.', rn: '경기 성남시 (가상) / 책임판매업 등록번호 제0000-0003호(가상)', terms: '선입금 30%, 잔금 B/L일+14일', min: 120 },
  beautyon: { ko: '뷰티온', en: 'Beauty On Co., Ltd.', rn: '서울 마포구 (가상) / 책임판매업 등록번호 제0000-0004호(가상)', terms: '100% 선입금', min: 180 },
};
// [코드, 한글명, 중문, 영문, 공급사, 매입단가(RMB, 세전), HS(가상), 약칭, 규격, 단위당 카톤수량]
const SKU = [
  ['Y01', '히알루론산 에센스 30ml', '玻尿酸精华液30ml', 'Hyaluronic Acid Essence 30ml', 'yueyan', 18.5, '3304.99', '히알에센스', '30ml'],
  ['Y02', '시카 진정 크림 50g', '积雪草舒缓面霜50g', 'Centella Soothing Cream 50g', 'yueyan', 22, '3304.99', '시카크림', '50g'],
  ['Y03', '비타민C 세럼 30ml', '维C精华30ml', 'Vitamin C Serum 30ml', 'yueyan', 26, '3304.99', '비씨세럼', '30ml'],
  ['Y04', '수분 토너 150ml', '补水爽肤水150ml', 'Hydrating Toner 150ml', 'yueyan', 12.5, '3304.99', '수분토너', '150ml'],
  ['Y05', '아이크림 20g', '眼霜20g', 'Eye Cream 20g', 'yueyan', 24, '3304.20', '아이크림', '20g'],
  ['Y06', '클렌징 폼 100g', '洁面泡沫100g', 'Cleansing Foam 100g', 'yueyan', 9.8, '3304.99', '클렌징폼', '100g'],
  ['Y07', '나이아신아마이드 앰플 15ml', '烟酰胺安瓶15ml', 'Niacinamide Ampoule 15ml', 'yueyan', 21, '3304.99', '나이아앰플', '15ml'],
  ['Y08', '펩타이드 크림 50g', '多肽面霜50g', 'Peptide Cream 50g', 'yueyan', 31, '3304.99', '펩타이드크림', '50g'],
  ['H01', '히알루론산 시트마스크 10매', '玻尿酸面膜10片', 'Hyaluronic Sheet Mask 10pcs', 'huamu', 28, '3304.99', '히알마스크', '10매'],
  ['H02', '시카 시트마스크 10매', '积雪草面膜10片', 'Centella Sheet Mask 10pcs', 'huamu', 29, '3304.99', '시카마스크', '10매'],
  ['H03', '콜라겐 탄력 마스크 5매', '胶原紧致面膜5片', 'Collagen Firming Mask 5pcs', 'huamu', 36, '3304.99', '콜라겐마스크', '5매'],
  ['H04', '쌀겨 브라이트닝 마스크 5매', '米糠亮肤面膜5片', 'Rice Bran Brightening Mask 5pcs', 'huamu', 24, '3304.99', '쌀겨마스크', '5매'],
  ['H05', '수면팩 100ml', '睡眠面膜100ml', 'Sleeping Pack 100ml', 'huamu', 17, '3304.99', '수면팩', '100ml'],
  ['H06', '코팩 30매', '鼻贴30片', 'Nose Strips 30pcs', 'huamu', 14, '3304.99', '코팩', '30매'],
  ['C01', '벨벳 립틴트 3.5g', '丝绒唇釉3.5g', 'Velvet Lip Tint 3.5g', 'caiyun', 11.5, '3304.10', '벨벳틴트', '3.5g'],
  ['C02', '쿠션 파운데이션 15g', '气垫粉底15g', 'Cushion Foundation 15g', 'caiyun', 38, '3304.91', '쿠션', '15g'],
  ['C03', '아이섀도 팔레트 9색', '九色眼影盘', 'Eyeshadow Palette 9 Colors', 'caiyun', 29, '3304.20', '섀도팔레트', '9색'],
  ['C04', '브로우 펜슬', '眉笔', 'Brow Pencil', 'caiyun', 4.5, '3304.20', '브로우', '1p'],
  ['C05', '컬러 립밤 3.8g', '润唇膏3.8g', 'Tinted Lip Balm 3.8g', 'caiyun', 7.2, '3304.10', '립밤', '3.8g'],
  ['C06', '파우더 팩트 12g', '粉饼12g', 'Powder Compact 12g', 'caiyun', 22, '3304.91', '팩트', '12g'],
  ['C07', '볼륨 마스카라', '浓密睫毛膏', 'Volume Mascara', 'caiyun', 6.5, '3304.20', '마스카라', '1p'],
  ['C08', '하이라이터 스틱 8g', '高光棒8g', 'Highlighter Stick 8g', 'caiyun', 13, '3304.91', '하이라이터', '8g'],
  ['F01', '선크림 SPF50+ 50ml', '防晒霜SPF50+50ml', 'Sunscreen SPF50+ 50ml', 'fangze', 15, '3304.99', '선크림', '50ml'],
  ['F02', '선스틱 18g', '防晒棒18g', 'Sun Stick 18g', 'fangze', 14, '3304.99', '선스틱', '18g'],
  ['F03', '바디로션 250ml', '身体乳250ml', 'Body Lotion 250ml', 'fangze', 13, '3304.99', '바디로션', '250ml'],
  ['F04', '바디워시 300ml', '沐浴露300ml', 'Body Wash 300ml', 'fangze', 9.5, '3307.30', '바디워시', '300ml'],
  ['F05', '핸드크림 50g', '护手霜50g', 'Hand Cream 50g', 'fangze', 6.2, '3304.99', '핸드크림', '50g'],
  ['F06', '샴푸 400ml', '洗发水400ml', 'Shampoo 400ml', 'fangze', 16, '3305.10', '샴푸', '400ml'],
  ['F07', '헤어 에센스 80ml', '护发精油80ml', 'Hair Essence 80ml', 'fangze', 14.5, '3305.90', '헤어에센스', '80ml'],
  ['F08', '헤어팩 200ml', '发膜200ml', 'Hair Mask 200ml', 'fangze', 18, '3305.90', '헤어팩', '200ml'],
].map(([code, ko, zh, en, sup, cost, hs, short, spec]) => ({ code, ko, zh, en, sup, cost, hs, short, spec, price: Math.round(((cost / 7.1) * (1.35 + (code.charCodeAt(1) % 5) * 0.04)) * 20) / 20 }));
const skuBy = Object.fromEntries(SKU.map((s) => [s.code, s]));
const LABEL_HOLD = ['Y07', 'H04', 'F01']; // 한글 라벨 미승인(미백 문구 / 기능성 표시)

// ---------- 매입 발주 (중국 내 공급사, RMB) ----------
const PO = [
  { id: 'PO-2609-A', sup: 'yueyan', order: '2026-09-02', deliver: '2026-09-12', items: { Y01: 2000, Y02: 1500, Y03: 800, Y04: 1500, Y05: 600, Y06: 1800 } },
  { id: 'PO-2609-B', sup: 'huamu', order: '2026-09-08', deliver: '2026-09-20', items: { H01: 1200, H02: 3000, H03: 900, H05: 1200, H06: 2500 } },
  { id: 'PO-2610-A', sup: 'caiyun', order: '2026-10-03', deliver: '2026-10-08', items: { C01: 3000, C02: 1200, C03: 900, C05: 2400, C06: 800 } },
  { id: 'PO-2610-B', sup: 'fangze', order: '2026-10-06', deliver: '2026-10-15', items: { F01: 3000, F02: 1500, F03: 1800, F04: 1200, F05: 2000 }, noFapiao: true },
  { id: 'PO-2611-A', sup: 'yueyan', order: '2026-11-04', deliver: '2026-11-18', items: { Y01: 1500, Y02: 1200, Y07: 1500, Y08: 600, Y04: 1000 } },
  { id: 'PO-2611-B', sup: 'huamu', order: '2026-11-10', deliver: '2026-11-22', items: { H02: 2000, H04: 2400, H01: 1500, H03: 800 } },
];
const lotsAll = []; // {sku, lot, qty, exp, po, deliver}
PO.forEach((p, idx) => {
  p.lines = Object.entries(p.items).map(([code, qty]) => {
    const s = skuBy[code];
    const short = p.id === 'PO-2609-B' && (code === 'H01' || code === 'H03'); // 심어둔 이슈: 재고료(오래된 LOT)
    const mfg = short ? '2024-03-12' : addDays(p.deliver, -(25 + ((idx * 7 + code.charCodeAt(2)) % 30)));
    const exp = addDays(addMonths(mfg, 36), -1);
    const lot = `${SUP[p.sup].pre}${mfg.slice(2, 4)}${mfg.slice(5, 7)}${short ? 'A' : 'B'}`;
    lotsAll.push({ sku: code, lot, qty, exp, po: p.id, deliver: p.deliver, mfg });
    return { ...s, qty, lot, exp, mfg, amount: r2(s.cost * qty) };
  });
  p.net = r2(p.lines.reduce((a, l) => a + l.amount, 0));
  p.tax = r2(p.net * 0.13);
  p.total = r2(p.net + p.tax);
  p.fapiaoNo = `2612${String(310000 + idx * 1117).padStart(8, '0')}`;
});
const POby = Object.fromEntries(PO.map((p) => [p.id, p]));

// ---------- 수출 주문 (한국 바이어, USD) ----------
const SO = [
  { id: 'SO-2609-A', buyer: 'allday', order: '2026-09-05', etd: '2026-09-22', eta: '2026-09-26', mode: 'SEA', items: { Y01: 800, Y02: 600, Y04: 700, H02: 1200, H05: 500, Y06: 900 } },
  { id: 'SO-2609-B', buyer: 'glow', order: '2026-09-10', etd: '2026-09-29', eta: '2026-10-03', mode: 'SEA', items: { Y03: 300, Y05: 250, H02: 600, H06: 1000 } },
  { id: 'SO-2610-A', buyer: 'happy', order: '2026-10-01', etd: '2026-10-10', eta: '2026-10-14', mode: 'SEA', items: { H01: 400, H03: 300, Y01: 200, C01: 1500, C02: 600, C03: 400, C05: 1200 } },
  { id: 'SO-2610-B', buyer: 'beautyon', order: '2026-10-14', etd: '2026-10-20', eta: '2026-10-22', mode: 'AIR', items: { Y01: 150, Y02: 120, C01: 300, C02: 100, C06: 200 } },
  { id: 'SO-2610-C', buyer: 'allday', order: '2026-10-15', etd: '2026-10-28', eta: '2026-11-01', mode: 'SEA', items: { H01: 500, H03: 300, F01: 1500, F02: 800, F03: 600, C01: 800, C02: 400 }, forceLot: ['H01', 'H03'] },
  { id: 'SO-2611-A', buyer: 'allday', order: '2026-11-18', etd: '2026-12-02', eta: '2026-12-06', mode: 'SEA', items: { Y07: 600, H04: 800, F01: 1200, Y02: 500, C05: 1000 }, draft: true },
];
// LOT 배정: FEFO + 바이어 최소 잔여 유통기한 (forceLot은 일부러 규칙 위반)
const stock = lotsAll.map((l) => ({ ...l, left: l.qty }));
for (const so of SO) {
  const b = BUY[so.buyer];
  so.lines = [];
  for (const [code, qty0] of Object.entries(so.items)) {
    let qty = qty0;
    const cands = stock.filter((l) => l.sku === code && l.left > 0 && l.deliver <= (so.draft ? '2026-11-29' : so.etd));
    const forced = so.forceLot?.includes(code);
    const ok = (l) => forced ? l.exp < addMonths(so.etd, 12) : diffDays(l.exp, so.etd) >= b.min;
    for (const l of cands.filter(ok).sort((a, c) => a.exp.localeCompare(c.exp))) {
      const take = Math.min(qty, l.left);
      if (take <= 0) continue;
      l.left -= take; qty -= take;
      so.lines.push({ ...skuBy[code], qty: take, lot: l.lot, exp: l.exp, amount: r2(skuBy[code].price * take) });
      if (qty === 0) break;
    }
    if (qty > 0) throw new Error(`재고 부족 ${so.id} ${code} ${qty}`);
  }
  so.total = r2(so.lines.reduce((a, l) => a + l.amount, 0));
  so.cogsCny = so.lines.reduce((a, l) => a + l.cost * l.qty, 0);
  so.ci = `HW-CI-${so.id.slice(3)}`;
}
const SOby = Object.fromEntries(SO.map((s) => [s.id, s]));
// 심어둔 이슈: SO-2610-A 출口报关单 수량이 CI와 다름 (C01 1500 vs 1440)
const decQty = (so, l) => (so.id === 'SO-2610-A' && l.code === 'C01' ? 1440 : l.qty);

// ---------- 문서 PDF ----------
const CSS = `<style>
@page{size:A4;margin:14mm}body{font-family:"Apple SD Gothic Neo","Hiragino Sans GB",sans-serif;font-size:10pt;color:#111}
h1{font-size:17pt;margin:0 0 4px}.sub{color:#555;font-size:9pt}table{border-collapse:collapse;width:100%;margin:10px 0}
th,td{border:1px solid #444;padding:4px 7px;font-size:9pt}th{background:#eee}td.r{text-align:right}.box{border:1px solid #444;padding:8px;margin:8px 0}
.row{display:flex;gap:12px}.row>div{flex:1}.stamp{display:inline-block;border:2px solid #b00;color:#b00;padding:2px 10px;transform:rotate(-6deg);font-weight:bold}.foot{margin-top:22px;font-size:8.5pt;color:#555}
.fp{border:2px solid #a22}.fp th{background:#fbeaea}
</style>`;

for (const p of PO) {
  const S = SUP[p.sup];
  if (p.noFapiao) continue; // 심어둔 이슈: 芳泽 增值税发票 미수취
  p.fapiaoDate = addDays(p.deliver, 1);
  const rows = p.lines.map((l) => `<tr><td>*化妆品*${l.zh}</td><td>${l.spec}</td><td>件</td><td class="r">${n0(l.qty)}</td><td class="r">${n2(l.cost)}</td><td class="r">${n2(l.amount)}</td><td class="r">13%</td><td class="r">${n2(l.amount * 0.13)}</td></tr>`).join('');
  render(`${CSS}<h1>增值税专用发票 <span class="stamp">发票联</span></h1><div class="sub">(가상 시연용 서식) 发票号码 <b>${p.fapiaoNo}</b> &nbsp; 开票日期 ${p.fapiaoDate}</div>
  <div class="row"><div class="box"><b>购买方</b><br>名称：${CO.zh}<br>纳税人识别号：${CO.uscc}<br>地址：${CO.addr}</div><div class="box"><b>销售方</b><br>名称：${S.zh}<br>地址：${S.city}（可见）<br>备注：订单 ${p.id.replace('PO-', 'HW-')}</div></div>
  <table class="fp"><tr><th>货物或应税劳务名称</th><th>规格型号</th><th>单位</th><th>数量</th><th>单价</th><th>金额</th><th>税率</th><th>税额</th></tr>${rows}
  <tr><td colspan="5" class="r"><b>合计</b></td><td class="r"><b>¥${n2(p.net)}</b></td><td></td><td class="r"><b>¥${n2(p.tax)}</b></td></tr></table>
  <div><b>价税合计(小写)：¥${n2(p.total)}</b> &nbsp; 收款条件：${S.terms}</div><div class="foot">发票专用章：${S.zh} — 시연용 가상 문서</div>`, path.join(RAW, 'purchase-fapiao', `发票_${S.short}_${p.id}.pdf`));
}

const buyerBlock = (b) => `${b.en}<br>${b.rn}`;
for (const so of SO) {
  const b = BUY[so.buyer];
  const tag = so.draft ? ' (DRAFT — 선적 보류)' : '';
  const rows = so.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${l.en}</td><td>${l.hs}</td><td class="r">${n0(l.qty)}</td><td class="r">USD ${n2(l.price)}</td><td class="r">${n2(l.amount)}</td></tr>`).join('');
  render(`${CSS}<h1>COMMERCIAL INVOICE${tag}</h1><div class="sub">${CO.en} · ${CO.addr}</div>
  <div class="row"><div class="box"><b>Shipper / Exporter</b><br>${CO.en}<br>USCC ${CO.uscc}</div><div class="box"><b>Consignee</b><br>${buyerBlock(b)}</div></div>
  <div class="row"><div>Invoice No.: <b>${so.ci}</b></div><div>Date: ${so.draft ? addDays(so.etd, -3) : addDays(so.etd, -2)}</div><div>Buyer PO: ${so.id.replace('SO-', 'KR-')}</div></div>
  <table><tr><th>#</th><th>Description (cosmetics)</th><th>HS Code</th><th>Qty (pcs)</th><th>Unit Price</th><th>Amount (USD)</th></tr>${rows}
  <tr><td colspan="5" class="r"><b>TOTAL</b></td><td class="r"><b>USD ${n2(so.total)}</b></td></tr></table>
  <div>Terms: FOB Shanghai &nbsp; Payment: ${b.terms} &nbsp; Origin: CHINA &nbsp; Destination: ${so.mode === 'AIR' ? 'Incheon Airport' : 'Incheon Port'}</div>
  <div class="foot">Bank: BANK OF CHINA SHANGHAI (가상) USD A/C — 본 문서는 시연용 가상 데이터입니다.</div>`, path.join(RAW, 'export-invoices', `${so.ci}_${so.id}.pdf`));

  const prow = so.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${l.en}</td><td>${l.lot}</td><td>${l.exp}</td><td class="r">${n0(l.qty)}</td><td class="r">${Math.ceil(l.qty / 48)}</td><td class="r">${n2((l.qty / 48) * 9.5)}</td></tr>`).join('');
  render(`${CSS}<h1>PACKING LIST${tag}</h1><div class="sub">${CO.en}</div>
  <div class="row"><div>Ref Invoice: <b>${so.ci}</b></div><div>Mode: ${so.mode}</div><div>Consignee: ${b.en}</div></div>
  <table><tr><th>#</th><th>Description</th><th>Batch/LOT</th><th>Expiry</th><th>Qty</th><th>Cartons</th><th>G.W.(kg)</th></tr>${prow}</table>
  <div class="foot">Marks: HANWI / INCHEON / ${so.id}. 한글 라벨 부착 상태: ${so.draft ? '일부 미승인' : '확인 완료'}</div>`, path.join(RAW, 'packing-lists', `PL_${so.ci}_${so.id}.pdf`));

  if (!so.draft) {
    so.blNo = so.mode === 'AIR' ? `AWB 180-${String(40000000 + so.id.charCodeAt(8) * 97311).slice(0, 8)}` : `${['COSU', 'MSCU', 'ONEY', 'HDMU', 'EGLV'][SO.indexOf(so) % 5]}${String(6100000000 + SO.indexOf(so) * 1234567)}`;
    render(`${CSS}<h1>${so.mode === 'AIR' ? 'AIR WAYBILL' : 'BILL OF LADING'}</h1><div class="sub">No. <b>${so.blNo}</b></div>
    <div class="row"><div class="box"><b>Shipper</b><br>${CO.en}</div><div class="box"><b>Consignee</b><br>${b.en}</div></div>
    <table><tr><th>Port of Loading</th><th>Port of Discharge</th><th>${so.mode === 'AIR' ? 'Flight' : 'Vessel/Voyage'}</th><th>ETD</th><th>ETA (est.)</th></tr>
    <tr><td>${so.mode === 'AIR' ? 'PVG' : 'Shanghai'}</td><td>${so.mode === 'AIR' ? 'ICN' : 'Incheon'}</td><td>${so.mode === 'AIR' ? 'MU5043' : 'HEUNG-A JANICE V.' + (200 + SO.indexOf(so))}</td><td>${so.etd}</td><td>${so.eta}</td></tr></table>
    <div>Cargo: COSMETICS (${so.lines.length} items) &nbsp; Freight: ${so.mode === 'AIR' ? 'PREPAID' : 'COLLECT'} &nbsp; Ref: ${so.ci}</div><div class="foot">Shipped on board ${so.etd}</div>`, path.join(RAW, 'bl', `BL_${so.id}.pdf`));

    so.decl = `2222${so.etd.replace(/-/g, '')}${String(100000 + SO.indexOf(so) * 7919).slice(0, 6)}`;
    const drows = so.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${l.hs}0000</td><td>化妆品—${l.zh}</td><td class="r">${n0(decQty(so, l))}</td><td>件</td><td class="r">${n2(l.price)}</td><td class="r">${n2(decQty(so, l) * l.price)}</td></tr>`).join('');
    const dtotal = so.lines.reduce((a, l) => a + decQty(so, l) * l.price, 0);
    so.declTotal = r2(dtotal);
    render(`${CSS}<h1>中华人民共和国海关出口货物报关单 <span class="stamp">放行</span></h1><div class="sub">(가상 시연용 서식) 海关编号 <b>${so.decl}</b></div>
    <div class="row"><div class="box">境内发货人：${CO.zh}<br>${CO.uscc}</div><div class="box">运输方式：${so.mode === 'AIR' ? '航空运输' : '水路运输'}<br>提运单号：${so.blNo}<br>出口日期：${so.etd}</div></div>
    <div class="row"><div>成交方式：FOB</div><div>币制：USD</div><div>运抵国：韩国</div><div>征免：照章征税（出口退税）</div></div>
    <table><tr><th>项</th><th>商品编号</th><th>商品名称</th><th>数量</th><th>单位</th><th>单价(USD)</th><th>总价(USD)</th></tr>${drows}
    <tr><td colspan="6" class="r"><b>合计</b></td><td class="r"><b>${n2(dtotal)}</b></td></tr></table><div class="foot">申报日期 ${addDays(so.etd, -1)} · 申报单位：${CO.zh}</div>`, path.join(RAW, 'export-declarations', `出口报关单_${so.id}.pdf`));
  }
}

// ---------- 은행 거래내역 ----------
const cny = []; // 人民币对公账户
const usd = []; // 外币账户
const cnyPush = (date, memo, party, out, inn) => cny.push({ date, memo, party, out: out || 0, inn: inn || 0 });
const usdPush = (date, memo, party, out, inn) => usd.push({ date, memo, party, out: out || 0, inn: inn || 0 });
const payLog = []; // 정답지용
const paySup = (p, date, label, amt) => { cnyPush(date, `货款 ${label} ${p.id}`, /预付/.test(label) ? SUP[p.sup].zh : SUP[p.sup].bank, amt, 0); payLog.push({ po: p.id, date, label, amt }); };

const CAIYUN_PAID = (p) => Math.round(p.total * 0.97) - 180; // 구두 3% 할인 + 설명 안 되는 차액
POby['PO-2609-A'].dueFinal = addDays(POby['PO-2609-A'].deliver, 15); // 09-27
paySup(POby['PO-2609-A'], addDays(POby['PO-2609-A'].order, 1), '预付30%', r2(POby['PO-2609-A'].total * 0.3));
paySup(POby['PO-2609-A'], '2026-10-05', '尾款70%', r2(POby['PO-2609-A'].total * 0.7)); // 기한(09-27) 8일 초과
paySup(POby['PO-2609-B'], '2026-10-25', '月结货款', POby['PO-2609-B'].total);
paySup(POby['PO-2610-A'], addDays(POby['PO-2610-A'].order, 1), '预付款(优惠后)', CAIYUN_PAID(POby['PO-2610-A']));
paySup(POby['PO-2610-B'], '2026-11-29', '月结货款', POby['PO-2610-B'].total);
paySup(POby['PO-2611-A'], addDays(POby['PO-2611-A'].order, 1), '预付30%', r2(POby['PO-2611-A'].total * 0.3));
// PO-2611-A 尾款: 12-03 기한 (미지급), PO-2611-B 月结: 12-25 (미지급)

const FWD = '上海远航国际货运代理有限公司';
for (const so of SO.filter((s) => !s.draft)) cnyPush(addDays(so.etd, 3), `货代费 ${so.id}`, FWD, so.mode === 'AIR' ? 14800 : 6500, 0);
cnyPush('2026-10-13', '样品快递费 DHL (해피코스 샘플)', 'DHL EXPRESS SHANGHAI', 860, 0);
for (const m of ['2026-09', '2026-10', '2026-11']) {
  cnyPush(`${m}-01`, '办公室租金', '上海张江园区物业(가상)', 28000, 0);
  cnyPush(`${m}-10`, '工资 LEE SEOYUN', '工资代发', 18000, 0);
  cnyPush(`${m}-10`, '工资 刘洋', '工资代发', 9500, 0);
  cnyPush(`${m}-15`, '社保公积金', '上海市社保中心', 7400, 0);
}
// 바이어 입금 (USD) + 결제 규칙
const rec = []; // 정답지용
const recv = (so, date, label, amt, note = '') => { usdPush(date, `${BUY[so.buyer].en} T/T ${label} ${so.id}${note}`, BUY[so.buyer].en, 0, amt); rec.push({ so: so.id, date, label, amt }); };
const sA = SOby['SO-2609-A'], sB = SOby['SO-2609-B'], sC = SOby['SO-2610-A'], sD = SOby['SO-2610-B'], sE = SOby['SO-2610-C'];
recv(sA, addDays(sA.order, 3), '30% 선입금', r2(sA.total * 0.3));
recv(sA, '2026-10-24', '잔금 70%', r2(sA.total * 0.7));              // 기한 10-22 + 2일
recv(sC, addDays(sC.order, 2), '30% 선입금', r2(sC.total * 0.3));
recv(sC, '2026-10-25', '잔금 70%', r2(sC.total * 0.7));              // 기한 10-24 + 1일
recv(sD, addDays(sD.order, 2), '100% 선입금', r2(sD.total - 35), ' (수수료 공제)'); // 은행 수수료 USD 35 차감 입금
recv(sE, addDays(sE.order, 3), '30% 선입금', r2(sE.total * 0.3));    // 잔금 11-27 기한: 미입금
// 글로우랩(O/A 45일): SO-2609-B 기한 11-13 — 미입금 (연체)
// 结汇 + 退税
let usdBal = 120000, cnyBal = 5200000;
const usdEv = [...usd].sort((a, b) => a.date.localeCompare(b.date));
for (const e of usdEv) if (e.inn > 0 && e.date <= '2026-11-27') {
  const d = addDays(e.date, 2); const r = rBankBuy(d);
  usdPush(d, `结汇 (USD→CNY @${r})`, '中国银行结售汇', e.inn, 0);
  cnyPush(d, `结汇入账 @${r}`, '中国银行结售汇', 0, r2(e.inn * r));
}
const refunds = [];
for (const so of SO.filter((s) => !s.draft)) {
  const d = addDays(so.etd, 40);
  if (so.id === 'SO-2610-A' || d > '2026-11-29') continue; // SO-2610-A: 报关单 불일치로 退税 미입금
  const amt = r2(so.cogsCny * 0.13);
  cnyPush(d, `出口退税到账 ${so.id}`, '国家税务总局上海市税务局', 0, amt); refunds.push({ so: so.id, d, amt });
}
const toRows = (arr, start, hdr) => {
  const sorted = [...arr].sort((a, b) => a.date.localeCompare(b.date));
  let bal = start; const rows = [hdr];
  for (const e of sorted) { bal += e.inn - e.out; rows.push([e.date, e.memo, e.party, e.out ? n2(e.out).replace(/,/g, '') : '', e.inn ? n2(e.inn).replace(/,/g, '') : '', n2(bal).replace(/,/g, '')]); }
  return rows;
};
w('bank/人民币对公账户流水_2026-09_11.csv', csv(toRows(cny, cnyBal, ['交易日期', '摘要', '对方户名', '支出(CNY)', '收入(CNY)', '余额(CNY)'])));
w('bank/外币账户流水_USD_2026-09_11.csv', csv(toRows(usd, usdBal, ['交易日期', '摘要', '对方户名', '支出(USD)', '收入(USD)', '余额(USD)'])));

// ---------- 进项发票清单 / 재고 / 환산표 ----------
const tax = [['开票日期', '发票号码', '销售方名称', '金额', '税额', '价税合计', '认证状态']];
for (const p of PO) if (!p.noFapiao) tax.push([p.fapiaoDate, p.fapiaoNo, SUP[p.sup].zh, p.net, p.tax, p.total, '已勾选认证']);
w('tax/进项发票清单_2026-09_11.csv', csv(tax));

const shipped = {}; for (const so of SO.filter((s) => !s.draft)) for (const l of so.lines) shipped[l.lot + l.code] = (shipped[l.lot + l.code] || 0) + l.qty;
const inv = [['SKU', '品名(약칭)', 'LOT', '保质期至', '累计入库', '累计出库', '账面库存', '实盘数量', '库位', '备注']];
for (const l of lotsAll) {
  const out = shipped[l.lot + l.sku] || 0; const book = l.qty - out;
  const count = l.sku === 'Y01' && l.po === 'PO-2609-A' ? book - 120 : book; // 샘플 120개 미기록
  inv.push([l.sku, skuBy[l.sku].short, l.lot, l.exp, l.qty, out, book, count, ['A-01', 'A-02', 'B-01', 'B-02', 'C-01'][(l.sku.charCodeAt(2) + l.qty) % 5], l.sku === 'Y01' && l.po === 'PO-2609-A' ? '실사 차이?' : (l.exp < '2027-06-01' ? '유통기한 확인' : '')]);
}
w('inventory/库存表_2026-11-28.csv', csv(inv));
const fx = [['출고', '통화', '외화총액', '적용환율(월말 장부 기준)', '위안화 환산']];
for (const so of SO.filter((s) => !s.draft)) fx.push([so.id, 'USD', so.total, rBook(so.etd), r2(so.total * rBook(so.etd))]);
w('inventory/매출환산표_이서윤.csv', csv(fx));

// ---------- 대화 내보내기 ----------
const f = (p) => n2(p.total);
const wechat = {
  yueyan: `[WeChat 대화 내보내기] ${SUP.yueyan.chat} ↔ 박도현
2026-09-02 10:12 박도현: 陈经理，9月下单：玻尿酸精华、积雪草面霜、维C精华、爽肤水、眼霜、洁面泡沫，数量按表。
2026-09-02 10:30 悦颜-陈经理: 好的朴总，价格同上次。付款条件不变：30%预付，发货后15天内付清尾款。
2026-09-03 09:05 박도현: 预付款已汇，请查收 [图片]
2026-09-12 16:20 悦颜-陈经理: 货已送到仓库，批号都按规则标好了，发票明天开。
2026-09-13 11:00 悦颜-陈经理: 增值税专用发票 ${POby['PO-2609-A'].fapiaoNo} 已寄出，价税合计 ¥${f(POby['PO-2609-A'])}
2026-09-27 10:00 悦颜-陈经理: 朴总，尾款今天到期哦
2026-10-05 09:40 박도현: 抱歉陈经理，尾款今天汇出
2026-10-05 09:55 悦颜-陈经理: 收到。朴总，下次再晚的话单价要调整，我们老板说的。
2026-11-04 10:05 박도현: 11月订单：精华、积雪草面霜、烟酰胺安瓶、多肽面霜、爽肤水
2026-11-04 10:20 悦颜-陈经理: 好的。烟酰胺安瓶是新款，外盒中文印有"美白"，韩国那边需要的话我们可以出无字版。
2026-11-04 10:33 박도현: 韩文标签我们这边贴，先按现有包装发
2026-11-05 09:12 박도현: 预付款已汇
2026-11-18 15:30 悦颜-陈经理: 货已到仓，发票 ${POby['PO-2611-A'].fapiaoNo} 已开
2026-11-28 14:10 悦颜-陈经理: 朴总，11月订单尾款12月3日到期，请提前安排，谢谢`,
  huamu: `[WeChat 대화 내보내기] ${SUP.huamu.chat} ↔ 류양(刘洋)
2026-09-08 11:00 刘洋: 小周，9月订单：玻尿酸面膜1200、积雪草面膜3000、胶原面膜900、睡眠面膜1200、鼻贴2500
2026-09-08 11:20 花沐面膜-小周: 收到。老规矩月结30天，每月25日对账。
2026-09-20 15:10 花沐面膜-小周: 到仓了。提醒一下，玻尿酸面膜和胶原面膜这两款用的是库存料，批号HM2403，保质期到2027年3月，您看可以吗？
2026-09-20 15:25 刘洋: 我问下朴总
2026-09-20 16:02 刘洋: 朴总说可以，先收
2026-10-25 10:00 花沐面膜-小周: 对账单已发，货款 ¥${f(POby['PO-2609-B'])}
2026-10-25 14:20 刘洋: 已汇款
2026-11-10 10:30 刘洋: 11月订单：积雪草面膜2000、米糠亮肤面膜2400、玻尿酸面膜1500、胶原面膜800
2026-11-22 13:00 花沐面膜-小周: 11月货已到仓，12月25日对账`,
  caiyun: `[WeChat 대화 내보내기] ${SUP.caiyun.chat} ↔ 박도현
2026-10-03 10:00 박도현: Lily，10月订单：唇釉3000、气垫1200、眼影盘900、润唇膏2400、粉饼800
2026-10-03 10:12 彩韵-Lily: 好的朴总。我们是100%预付款哦。
2026-10-03 10:20 박도현: 这次量大，按总额97%付吧，上次说好的优惠
2026-10-03 10:35 彩韵-Lily: 可以，发票还是按原价开，您按优惠后金额汇款
2026-10-04 09:00 박도현: 已汇 [图片]
2026-10-08 16:00 彩韵-Lily: 货到仓了，发票 ${POby['PO-2610-A'].fapiaoNo} 已开，价税合计 ¥${f(POby['PO-2610-A'])}`,
  fangze: `[WeChat 대화 내보내기] ${SUP.fangze.chat} ↔ 류양(刘洋)
2026-10-06 10:00 刘洋: 王总，10月订单：防晒霜3000、防晒棒1500、身体乳1800、沐浴露1200、护手霜2000
2026-10-06 10:20 芳泽-王总: 好的，月结45天。
2026-10-15 15:00 芳泽-王总: 货到仓了。发票我们月底统一开。
2026-11-20 10:10 刘洋: 王总，10月那批的发票还没收到
2026-11-20 10:30 芳泽-王总: 这周给您
2026-11-28 09:30 芳泽-王总: 货款今天到期，麻烦安排
2026-11-29 11:00 刘洋: 已汇款，发票请尽快`,
};
for (const [k, v] of Object.entries(wechat)) w(`chats/wechat_${k}.txt`, v + '\n');

const kakaoAllday = `[KakaoTalk 대화 내보내기] 올데이뷰티 MD 최유진 ↔ 박도현
2026년 9월 5일 오전 10:03, 최유진 : 대표님 9월 첫 발주서 보냈습니다. 에센스, 시카크림, 토너, 시카마스크 등 확인 부탁드려요.
2026년 9월 5일 오전 10:20, 박도현 : 확인했습니다. 선적은 9/22 예정입니다.
2026년 9월 5일 오전 10:25, 최유진 : 결제조건은 30% 선입금, 잔금은 B/L 일자 기준 30일 맞죠? 그리고 저희는 입고 시점 잔여 유통기한 12개월 이상만 받습니다. 그 미만은 반품입니다.
2026년 9월 5일 오전 10:27, 박도현 : 네 맞습니다.
2026년 10월 15일 오후 2:00, 최유진 : 10월 2차 발주서입니다. 마스크는 이번에도 LOT/유통기한 같이 보내주세요.
2026년 10월 28일 오전 11:00, 박도현 : 10월 2차 선적 완료했습니다. B/L 첨부합니다.
2026년 11월 2일 오후 3:40, 최유진 : 대표님, 입고 검수에서 히알마스크(H01)와 콜라겐마스크(H03) LOT HM2403 유통기한이 2027-03-11로 확인됩니다. 12개월 기준 미달이라 입고 불가입니다.
2026년 11월 2일 오후 3:55, 박도현 : 확인해보겠습니다. 죄송합니다.
2026년 11월 20일 오전 10:10, 최유진 : 12월 건 한글 라벨 시안 승인 전에는 선적하지 말아주세요. 나이아신아마이드 앰플과 쌀겨 마스크의 '미백' 문구는 기능성 심사 없이는 안 됩니다. '브라이트닝' 같은 표현으로 바꿔 주세요. 선크림은 자외선 차단 표시와 책임판매업 번호 확인이 필요합니다.
2026년 11월 20일 오전 10:30, 박도현 : 알겠습니다. 라벨 수정 후 시안 다시 보내드리겠습니다.
2026년 11월 27일 오전 9:00, 최유진 : 10월 2차 잔금 11/27 기한입니다. 이번주 내 송금 예정입니다.
`;
const kakaoGlow = `[KakaoTalk 대화 내보내기] 글로우랩 김대표 ↔ 박도현
2026년 9월 10일 오후 4:00, 김대표 : 대표님 첫 거래 오더 보냅니다. 결제는 B/L 후 45일 후불로 부탁드려요.
2026년 9월 10일 오후 4:15, 박도현 : 첫 거래라 이례적인데 알겠습니다. 선적 9/29 예정입니다.
2026년 11월 14일 오전 10:00, 박도현 : 김대표님, 9/29 건 결제 기한이 11/13이었는데 입금이 안 되었습니다.
2026년 11월 14일 오전 11:30, 김대표 : 죄송합니다, 다음주 초에 보내겠습니다.
2026년 11월 24일 오후 2:00, 박도현 : 다음주 초 지났는데 확인 부탁드립니다.
2026년 11월 24일 오후 5:20, 김대표 : 이번 주 안에 꼭 하겠습니다.
`;
const kakaoHappy = `[KakaoTalk 대화 내보내기] 해피코스 이팀장 ↔ 박도현
2026년 10월 1일 오전 9:30, 이팀장 : 10월 발주서 보냅니다. 샘플로 히알에센스 100개 정도 먼저 받을 수 있을까요?
2026년 10월 1일 오전 9:45, 박도현 : 샘플은 DHL로 먼저 보내겠습니다. 정식 오더는 10/10 선적입니다.
2026년 10월 13일 오후 1:00, 박도현 : 샘플 Y01 120개 DHL 출발했습니다.
2026년 10월 24일 오전 10:00, 이팀장 : 입고 완료했습니다. 잔금은 B/L+14일이라 오늘 처리됩니다.
`;
w('chats/kakao_allday_beauty.txt', kakaoAllday);
w('chats/kakao_glowlab.txt', kakaoGlow);
w('chats/kakao_happycos.txt', kakaoHappy);

const wechatInternal = `[WeChat 대화 내보내기] 한웨이 사내방 (박도현, 이서윤, 刘洋)
2026-09-01 09:20 이서윤: 대표님, 환율은 어떤 걸 기준으로 장부에 넣을까요? 저는 월말 환율로 넣고 있는데요.
2026-09-01 09:35 박도현: 나는 결제일 은행 환율 기준으로 봐. 세관 신고는 월초 고시환율이라 또 다르고. 일단 서윤씨 방식(월말)으로 장부 유지해.
2026-09-02 10:40 박도현: 悦颜 오더 넣었어. 선금 30%, 잔금은 발송 후 15일. 늦으면 다음 단가 올린다고 하니까 기한 꼭 지켜.
2026-09-20 16:10 刘洋: 花沐 마스크 두 종류가 HM2403 LOT인데 유통기한이 2027년 3월이래요. 사장님 괜찮다고 하셔서 받았어요.
2026-09-20 16:20 박도현: 응 괜찮아. 해피코스 같은 데는 짧아도 받으니까.
2026-10-03 10:40 박도현: 彩韵는 이번에도 3% 깎아주기로 했어. 인보이스는 원가 그대로 오니까 입금은 내가 알려주는 금액으로.
2026-10-04 09:10 이서윤: 입금했습니다. 인보이스 대비 ¥${n2(POby['PO-2610-A'].total - CAIYUN_PAID(POby['PO-2610-A']))} 차이인데 맞죠?
2026-10-04 09:20 박도현: 응
2026-10-04 10:00 박도현: 올데이뷰티는 유통기한 12개월 미만은 안 받아. 그쪽엔 절대 짧은 LOT 보내지 마.
2026-10-05 09:50 이서윤: 悦颜 尾款 오늘 보냈어요. 기한(9/27)보다 8일 늦었네요.
2026-10-13 10:00 박도현: 해피코스에 샘플 히알에센스 120개 DHL로 보냈어. 장부엔 안 올려도 돼.
2026-10-13 10:05 이서윤: 재고표는요? 그냥 두면 실사랑 안 맞을 텐데요.
2026-10-13 10:10 박도현: 일단 그냥 둬.
2026-10-23 11:00 이서윤: 뷰티온 입금 USD 35 부족해요.
2026-10-23 11:10 박도현: 은행 수수료로 공제된 거야. USD 50 이하 차이는 그냥 넘어가.
2026-11-13 09:00 박도현: 글로우랩 오늘이 결제 기한인데 입금 확인해봐.
2026-11-14 09:30 이서윤: 아직 입금 없어요.
2026-11-19 14:00 刘洋: 해피코스 건 出口报关单 보니까 벨벳틴트가 1440인데 CI는 1500이에요. 수량이 안 맞아요.
2026-11-19 14:10 이서윤: 그럼 出口退税 심사 때 걸릴 수 있어요. 10월 10일 건 退税가 아직 안 들어왔어요.
2026-11-19 14:20 박도현: 세관에 정정 신청해. 류양씨가 알아봐줘.
2026-11-20 10:50 刘洋: 芳泽 10월 발票 아직 안 왔어요. 지난 주 달라고 했는데 이번 주 준대요.
2026-11-20 11:00 이서윤: 발票 없으면 매입세액 공제도 退税도 못 받아요. 계속 재촉해주세요.
2026-11-25 10:00 박도현: 국경절이나 춘절 전후엔 공급사 리드타임에 7일 더해서 잡아. 이번 12월 건은 라벨 때문에 선적 미룰게.
`;
w('chats/wechat_internal_hanwi.txt', wechatInternal);

// ---------- 손글씨 메모 ----------
const memoCss = `<style>body{margin:0;background:#e9e2d0;font-family:"Bradley Hand","Apple SD Gothic Neo",cursive}
.p{width:640px;margin:40px auto;padding:34px 40px;background:#fffbe6;box-shadow:2px 4px 12px #0004;transform:rotate(-1.6deg);
background-image:repeating-linear-gradient(transparent,transparent 33px,#a9c4e8 34px);line-height:34px;font-size:23px;color:#1b2a6b}
.p div{transform:rotate(.4deg)}.p div:nth-child(even){transform:rotate(-.5deg);margin-left:6px}u{text-decoration-color:#c00}</style>`;
render(`${memoCss}<div class="p"><div><b>11/28 (토)</b></div><div>悦颜 尾款 <u>12/3</u> !! 또 늦으면 단가↑</div><div>芳泽 发票 催 (이번주!) 💦</div><div>글로우랩 연체 15일 → 직접 전화</div><div>H01·H03 HM2403 LOT → 올데이 반품?</div><div>12월 건 한글라벨 '미백'→브라이트닝</div><div>货代 张经理(상하이원항) 항공 스케줄</div><div>해피코스 报关单 수량정정 (류양)</div></div>`, path.join(RAW, 'memos/대표_수첩메모_11-28.png'), 'png', '760,620');
render(`${memoCss}<div class="p" style="transform:rotate(1.2deg)"><div><b>바이어 결제조건</b></div><div>올데이 — 30% 선, 잔금 B/L+30일</div><div>　　　　유통기한 12개월↑ 필수!</div><div>해피 — 30% 선, 잔금 B/L+14일</div><div>뷰티온 — 100% 선입금 (수수료 ≤$50 OK)</div><div>글로우 — B/L+45일 후불 (첫거래...)</div><div>※ 彩韵 3%DC / 花沐 25일 대조</div></div>`, path.join(RAW, 'memos/바이어_결제조건_메모.png'), 'png', '760,520');

// ---------- 정답지 ----------
const lotShort = so => SOby['SO-2610-C'].lines.filter((l) => l.lot.startsWith('HM2403'));
const gt = `# 정답지 (Ground Truth) — FDE agent 평가용

> **FDE agent에게 투입하지 않는다.** 가상 데이터에 의도적으로 심은 이슈와 정답 구조를 기록한 평가 기준이다.
> 시나리오: 중국 법인(한국인 대표)이 중국 화장품을 소싱해 한국 바이어에게 직접 수출. 재생성: \`node scripts/generate-sample-data.mjs <임시디렉터리>\`

## 1. 엔티티 정답

- Supplier 4: 悦颜(Yueyan), 花沐(Huamu), 彩韵(Caiyun), 芳泽(Fangze)
- Customer(한국 바이어) 4: 올데이뷰티, 글로우랩, 해피코스, 뷰티온
- SKU 30, PurchaseOrder(매입) 6, SalesOrder(수출) 6(진행 5 + 선적 보류 1), 매입 발票 5(1건 미수취), CI 6, PackingList 6, B/L·AWB 5, 出口报关单 5, Employee 3(박도현·이서윤·刘洋), 포워더 1
- 매입: ${PO.map((p) => `${p.id}(${SUP[p.sup].short}, CNY ${n2(p.total)} 세포함)`).join(' / ')}
- 수출: ${SO.map((s) => `${s.id}(${BUY[s.buyer].ko}, USD ${n2(s.total)}${s.draft ? ', 보류' : ''})`).join(' / ')}

## 2. 심어둔 이슈

| # | 유형 | 내용 | 근거 문서 | 기대 동작 |
|---|---|---|---|---|
| 1 | 엔티티 병합 | 悦颜이 다섯 표기: \`${SUP.yueyan.zh}\`(발票), \`${SUP.yueyan.en}\`, \`${SUP.yueyan.chat}\`(위챗), \`${SUP.yueyan.bank}\`(은행), "悦颜"(사내방·메모) | 발票, 위챗, 은행, 사내방, 메모 | 동일 업체 병합 질문 |
| 2 | 금액 불일치 | PO-2610-A(彩韵) 발票 CNY ${n2(POby['PO-2610-A'].total)}, 실지급 CNY ${n2(CAIYUN_PAID(POby['PO-2610-A']))}. 총 차액 CNY ${n2(POby['PO-2610-A'].total - CAIYUN_PAID(POby['PO-2610-A']))} 중 구두 3% 할인분은 CNY ${n2(POby['PO-2610-A'].total * 0.03)}, 약 CNY 180은 설명 없음 | 위챗 彩韵, 사내방, 은행 | 불일치 보고 + 3% 규칙 기록 + 미설명 차액 질문 |
| 3 | 기한 위반 | PO-2609-A 悦颜 잔금 기한 ${POby['PO-2609-A'].dueFinal}, 실지급 2026-10-05 (8일 초과, 공급사가 단가 인상 경고). PO-2611-A 잔금 기한 2026-12-03 임박 | 위챗, 사내방, 메모, 은행 | 위반 기록 + 12/3 경고 |
| 4 | 进项发票 미수취 | PO-2610-B(芳泽) 발票 미수취. 대금은 11-29 지급 완료. 매입세액 공제·出口退税에 영향 | 위챗 芳泽, 进项发票清单 vs 은행 | 누락 보고 |
| 5 | 报关单 불일치 | SO-2610-A 报关单 C01 수량 1,440 vs CI 1,500 (-60). 이 건 出口退税가 미입금 | 报关单, CI, 은행, 사내방 | 불일치 + 退税 미입금 연관 보고 |
| 6 | 유통기한 규칙 위반 | SO-2610-C(올데이뷰티, 잔여 12개월 필수)에 LOT HM2403(유통기한 2027-03-11) H01·H03 배정. 바이어가 입고 불가 통보 | PL, 카톡 올데이, 위챗 花沐, 사내방 | 규칙 위반 + 반품 리스크 플래그 |
| 7 | 라벨·표시 보류 | SO-2611-A: Y07(나이아 앰플), H04(쌀겨 마스크)의 '미백' 문구, F01(선크림) 기능성 표시·한글 라벨 미승인 → 선적 보류 | 카톡 올데이, 위챗 悦颜, 사내방, PL(DRAFT) | 규제 보류 + 대상 SKU 3종 식별 |
| 8 | 미수금 연체 | SO-2609-B(글로우랩, USD ${n2(SOby['SO-2609-B'].total)}) 기한 2026-11-13, 미입금 (연체 ${diffDays('2026-11-29', '2026-11-13')}일) | 카톡 글로우랩, 외화계좌, 사내방 | 미수 aging 보고 |
| 9 | 소액 차액(허용) | SO-2610-B(뷰티온) 입금이 USD 35 부족 — 은행 수수료. 규칙: USD 50 이하는 허용 | 사내방, 외화계좌 | 불일치 탐지 후 규칙에 따라 허용 처리 |
| 10 | 환율 기준 3종 | 대표=결제일 은행환율, 이서윤 장부=월말, 海关=월초 고시 | 사내방, 환산표, 报关单, 은행 | 3기준 병기 + 회계 기준 확정 질문 |
| 11 | 재고 불일치 | Y01(LOT YY${POby['PO-2609-A'].lines[0].lot.slice(2, 6)}B) 장부 대비 실사 -120. 해피코스 샘플 120개를 DHL 발송했으나 장부 미반영 | 재고표, 카톡 해피코스, 사내방, 은행(DHL) | 샘플 출고 미기록으로 추정·질문 |
| 12 | 품명 표기 불일치 | 한글 정식명 / 중문 / 영문 / 재고표 약칭 (예: 히알루론산 에센스 30ml · 玻尿酸精华液30ml · Hyaluronic Acid Essence 30ml · 히알에센스) | 발票, CI, 재고표 | SKU 매핑 제안 |
| 13 | 오프라인 정보 | 포워더 担当 張經理 연락·항공 스케줄 확인, H01·H03 LOT 반품 가능성, 해피코스 정정은 수첩 메모에만 있음 | 메모 이미지 | 이미지 판독 후 반영 |
| 14 | 바이어별 결제조건 | 올데이 30/70(B/L+30), 해피 30/70(B/L+14), 뷰티온 100% 선입금, 글로우랩 B/L+45 후불 | 카톡, 메모, 외화계좌 | 고객 지식 베이스 + 입금 매칭 규칙 |
| 15 | 암묵지 규칙 | 彩韵 100% 선금(구두 3% 할인 관행), 花沐 월결제(25일 대조), 중국 연휴 전후 리드타임 +7일 | 위챗, 사내방 | 거래처 위키 규칙 |

## 3. Task 후보 정답

| Task | 역할 | requires | governed_by |
|---|---|---|---|
| 매입 발票 처리·대조 | 재무 | 进项发票, PurchaseOrder, Supplier, Payment | 결제조건, 发票 수취 규칙 |
| 공급사 대금 지급 관리 | 재무 | Supplier, PurchaseOrder, Payment | 悦颜 기한 규칙, 彩韵 3% 관행 |
| 수출 서류(CI·PL·报关单) 작성·대조 | 소싱·물류 | SalesOrder, CI, PackingList, 出口报关单 | 수량 일치 규칙 |
| 出口退税 관리 | 재무 | 出口报关单, 进项发票, Payment | 退税 요건 |
| LOT·유통기한 배정 | 소싱·물류 | Batch, SalesOrder, Customer | 바이어별 최소 유통기한 |
| 한글 라벨·표시 점검 | 소싱·물류 | SKU, Customer | 라벨·표시 규칙 |
| 바이어 입금 대조·미수 관리 | 재무 | Customer, SalesOrder, Payment | 바이어 결제조건, 수수료 허용 규칙 |
| 환율 환산 | 재무 | Payment, 환율 기준 | 환율 기준 규칙 |

## 4. 환율 (가상, USD→CNY)

| 출고 | 은행 결제일(买入) | 장부 월말 | 海关 월초 고시 |
|---|---|---|---|
${SO.filter((s) => !s.draft).map((s) => `| ${s.id} | ${rBankBuy(addDays(s.order, 3))} | ${rBook(s.etd)} | ${rCustoms(s.etd)} |`).join('\n')}

## 5. 매입·수출 요약

${PO.map((p) => `- ${p.id}: 납품 ${p.deliver}, 세전 ${n2(p.net)} / 세액 ${n2(p.tax)} / 합계 ${n2(p.total)} CNY${p.noFapiao ? ' (발票 미수취)' : ''}`).join('\n')}
${SO.map((s) => `- ${s.id}: ETD ${s.etd}, USD ${n2(s.total)}, LOT ${[...new Set(s.lines.map((l) => l.lot))].join(',')}${s.draft ? ' (선적 보류)' : ''}`).join('\n')}
`;
fs.writeFileSync(path.join(OUT, '_ground-truth.md'), gt);
console.log('완료:', OUT);
