// 가상 고객사 "한울트레이딩" 샘플 데이터 생성기 (결정적: 항상 같은 결과)
// 사용: node scripts/generate-sample-data.mjs <임시작업디렉터리>
// 산출: data/hanul-trading/raw/** , data/hanul-trading/_ground-truth.md
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'data/hanul-trading');
const RAW = path.join(OUT, 'raw');
const TMP = process.argv[2];
if (!TMP) throw new Error('임시 디렉터리 경로를 인자로 주세요');
fs.mkdirSync(TMP, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

for (const d of ['invoices', 'packing-lists', 'bl', 'customs', 'bank', 'tax-invoices', 'inventory', 'chats', 'memos'])
  fs.mkdirSync(path.join(RAW, d), { recursive: true });

// ---------- 유틸 ----------
let seed = 20260930;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const n0 = (x) => Math.round(x).toLocaleString('en-US');
const n2 = (x) => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const addDays = (d, k) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
const w = (rel, content) => fs.writeFileSync(path.join(RAW, rel), content);
const csv = (rows) => '﻿' + rows.map((r) => r.map((c) => { const s = String(c ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n') + '\n';

let tmpN = 0;
function render(html, outPath, kind = 'pdf', size = '900,1200') {
  const f = path.join(TMP, `t${tmpN++}.html`);
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8">${html}`);
  const base = ['--headless', '--disable-gpu', '--hide-scrollbars'];
  const args = kind === 'pdf'
    ? [...base, '--no-pdf-header-footer', `--print-to-pdf=${outPath}`, 'file://' + f]
    : [...base, `--screenshot=${outPath}`, `--window-size=${size}`, 'file://' + f];
  try { execFileSync(CHROME, args, { stdio: 'ignore' }); } catch (e) { /* chrome은 종료 코드가 불안정 */ }
  if (!fs.existsSync(outPath)) throw new Error('렌더 실패: ' + outPath);
}

// ---------- 환율 (가상) ----------
// 같은 날도 기준이 셋: 송금일(은행 적용), 선적일(회계 엑셀), 관세청 고시(신고필증)
const baseRate = { USD: 1378, CNY: 191.5 };
const drift = (d) => Math.sin(new Date(d).getTime() / 8.64e7 / 9) * 14;
const rateBank = (cur, d) => Math.round((baseRate[cur] + drift(d) * (cur === 'USD' ? 1 : 0.14) + (cur === 'USD' ? 6 : 1.1)) * 100) / 100;
const rateBook = (cur, d) => Math.round((baseRate[cur] + drift(d) * (cur === 'USD' ? 1 : 0.14) - (cur === 'USD' ? 3 : 0.4)) * 100) / 100;
const rateCustoms = (cur, d) => Math.round((baseRate[cur] + drift(d) * (cur === 'USD' ? 1 : 0.14) + (cur === 'USD' ? 1 : 0.2)) * 100) / 100;

// ---------- 마스터 ----------
const CO = { name: '한울트레이딩', en: 'Hanul Trading Co., Ltd.', biz: '000-00-00000', addr: '경기도 김포시 양촌읍 (가상 주소) 12, 3동', ceo: '박도현' };
const SUP = {
  hongda: { zh: '義烏鴻達日用品有限公司', zhS: '义乌鸿达日用品有限公司', en: 'Yiwu Hongda Daily Necessities Co., Ltd.', chatName: '鸿达-小李', cur: 'USD', city: 'Yiwu, Zhejiang', hs: 8, bankEn: 'HONGDA DAILY NECESSITIES' },
  meijia: { zh: '廣州美嘉塑料製品廠', zhS: '广州美嘉塑料制品厂', en: 'Guangzhou Meijia Plastic Products Factory', chatName: '美嘉-王经理', cur: 'CNY', city: 'Guangzhou, Guangdong', hs: 6.5, bankEn: 'GZ MEIJIA PLASTIC' },
  yicheng: { zh: '寧波易誠家居有限公司', zhS: '宁波易诚家居有限公司', en: 'Ningbo Yicheng Home Textile Co., Ltd.', chatName: '易诚家居-陈', cur: 'CNY', city: 'Ningbo, Zhejiang', hs: 13, bankEn: 'NINGBO YICHENG HOME' },
  qihang: { zh: '深圳啟航電子科技有限公司', zhS: '深圳启航电子科技有限公司', en: 'Shenzhen Qihang Electronic Technology Co., Ltd.', chatName: 'Qihang-Amy', cur: 'USD', city: 'Shenzhen, Guangdong', hs: 0, bankEn: 'SHENZHEN QIHANG ELEC' },
};
// [code, 한글명, 중문(번체), 영문, 공급사, 단가, HS(가상), 재고표 약칭]
const SKU = [
  ['H01', '실리콘 주방 매트', '矽膠烘焙墊', 'Silicone Baking Mat', 'hongda', 2.1, '3924.10', '실리콘매트'],
  ['H02', '실리콘 조리도구 세트', '矽膠廚具套裝', 'Silicone Cooking Utensil Set', 'hongda', 4.8, '3924.10', '조리도구세트'],
  ['H03', '스테인리스 계량스푼', '不鏽鋼量匙', 'Stainless Steel Measuring Spoons', 'hongda', 1.35, '7323.93', '계량스푼'],
  ['H04', '접이식 설거지 볼', '折疊洗碗盆', 'Foldable Washing Basin', 'hongda', 2.6, '3924.90', '접이식볼'],
  ['H05', '주방 정리 바구니', '廚房收納籃', 'Kitchen Storage Basket', 'hongda', 1.9, '3924.90', '주방바구니'],
  ['H06', '야채 탈수기(소)', '蔬菜脫水器', 'Salad Spinner (S)', 'hongda', 3.7, '3924.10', '탈수기'],
  ['H07', '밀폐용기 세트', '密封保鮮盒套裝', 'Airtight Food Container Set', 'hongda', 5.4, '3924.10', '밀폐용기'],
  ['H08', '항균 도마', '抗菌砧板', 'Antibacterial Cutting Board', 'hongda', 3.1, '4419.90', '항균도마'],
  ['M01', '리빙박스 소', '收納箱(小)', 'Storage Box S', 'meijia', 12.5, '3924.90', '리빙박스(소)'],
  ['M02', '리빙박스 중', '收納箱(中)', 'Storage Box M', 'meijia', 18.0, '3924.90', '리빙박스(중)'],
  ['M03', '리빙박스 대', '收納箱(大)', 'Storage Box L', 'meijia', 26.5, '3924.90', '리빙박스(대)'],
  ['M04', '서랍형 정리함 3단', '三層抽屜收納櫃', '3-Tier Drawer Organizer', 'meijia', 58.0, '3924.90', '3단서랍'],
  ['M05', '욕실 선반', '浴室置物架', 'Bathroom Shelf', 'meijia', 21.0, '3924.90', '욕실선반'],
  ['M06', '신발 정리대', '鞋架', 'Shoe Rack', 'meijia', 16.5, '3924.90', '신발정리대'],
  ['M07', '투명 수납함', '透明收納盒', 'Clear Storage Bin', 'meijia', 9.8, '3924.90', '투명수납함'],
  ['M08', '접이식 빨래바구니', '折疊洗衣籃', 'Foldable Laundry Basket', 'meijia', 11.2, '3924.90', '빨래바구니'],
  ['Y01', '극세사 수건 세트', '超細纖維毛巾套裝', 'Microfiber Towel Set', 'yicheng', 24.0, '6302.60', '극세사수건'],
  ['Y02', '쿠션 커버', '抱枕套', 'Cushion Cover', 'yicheng', 9.5, '6304.93', '쿠션커버'],
  ['Y03', '침대 매트커버', '床墊保護套', 'Mattress Protector', 'yicheng', 38.0, '6304.91', '매트커버'],
  ['Y04', '소형 러그', '小地毯', 'Small Rug', 'yicheng', 29.0, '5703.30', '러그(소)'],
  ['Y05', '욕실 매트', '浴室地墊', 'Bath Mat', 'yicheng', 14.5, '5703.30', '욕실매트'],
  ['Y06', '극세사 담요', '超細纖維毯', 'Microfiber Blanket', 'yicheng', 33.0, '6301.40', '극세사담요'],
  ['Y07', '암막 커튼', '遮光窗簾', 'Blackout Curtain', 'yicheng', 41.0, '6303.92', '암막커튼'],
  ['Q01', 'USB 충전기 20W', '20W USB充電器', '20W USB Charger', 'qihang', 2.85, '8504.40', 'USB충전기'],
  ['Q02', 'C타입 케이블', 'Type-C數據線', 'Type-C Cable', 'qihang', 0.62, '8544.42', 'C케이블'],
  ['Q03', 'LED 무드등', 'LED小夜燈', 'LED Night Light', 'qihang', 1.95, '9405.42', '무드등'],
  ['Q04', '미니 선풍기', '迷你手持風扇', 'Mini Handheld Fan', 'qihang', 2.4, '8414.51', '미니선풍기'],
  ['Q05', '무선충전 마우스패드', '無線充電滑鼠墊', 'Wireless Charging Mouse Pad', 'qihang', 4.3, '8504.40', '충전마우스패드'],
  ['Q06', '차량용 거치대', '車載手機支架', 'Car Phone Holder', 'qihang', 1.55, '3926.90', '차량거치대'],
  ['Q07', '휴대폰 거치대', '手機支架', 'Phone Stand', 'qihang', 1.1, '3926.90', '폰거치대'],
].map(([code, ko, zh, en, sup, cost, hs, short]) => ({ code, ko, zh, en, sup, cost, hs, short }));
const skuBy = Object.fromEntries(SKU.map((s) => [s.code, s]));

// ---------- 발주 (6건, 9~11월) ----------
const PO = [
  { id: 'PO-2609-A', sup: 'hongda', order: '2026-09-02', etd: '2026-09-18', etaPlan: '2026-09-27', eta: '2026-09-27', mode: 'SEA', codes: ['H01', 'H02', 'H03', 'H05', 'H07', 'H08'], invNo: 'HD20260916', invName: 'en', pay: 'D30B70', arrived: true },
  { id: 'PO-2609-B', sup: 'meijia', order: '2026-09-08', etd: '2026-09-25', etaPlan: '2026-10-01', eta: '2026-10-04', mode: 'SEA', codes: ['M01', 'M02', 'M03', 'M04', 'M06', 'M07'], invNo: 'MJ-0923-17', invName: 'zh', pay: 'D30B70_PRESHIP', arrived: true },
  { id: 'PO-2610-A', sup: 'yicheng', order: '2026-10-05', etd: '2026-10-19', etaPlan: '2026-10-28', eta: '2026-10-28', mode: 'SEA', codes: ['Y01', 'Y02', 'Y03', 'Y05', 'Y06', 'Y07'], invNo: 'YC2610-088', invName: 'zh', pay: 'FULL', arrived: true },
  { id: 'PO-2610-B', sup: 'qihang', order: '2026-10-12', etd: '2026-10-26', etaPlan: '2026-10-29', eta: '2026-10-29', mode: 'AIR', codes: ['Q01', 'Q02', 'Q03', 'Q04', 'Q06', 'Q07'], invNo: 'QH-INV-1026', invName: 'en', pay: 'H50', arrived: true },
  { id: 'PO-2611-A', sup: 'hongda', order: '2026-11-04', etd: '2026-11-20', etaPlan: '2026-12-02', eta: null, mode: 'SEA', codes: ['H01', 'H02', 'H04', 'H05', 'H06', 'H07', 'H08'], invNo: 'HD20261118', invName: 'zh', pay: 'D30B70', arrived: false },
  { id: 'PO-2611-B', sup: 'meijia', order: '2026-11-10', etd: '2026-11-26', etaPlan: '2026-12-05', eta: null, mode: 'SEA', codes: ['M01', 'M02', 'M03', 'M05', 'M06', 'M08'], invNo: 'MJ-1124-09', invName: 'zh', pay: 'D30B70_PRESHIP', arrived: false },
];
for (const p of PO) {
  p.items = p.codes.map((c) => ({ ...skuBy[c], qty: Math.round((ri(20, 90) * 10) / 10) * 10 }));
  p.cur = SUP[p.sup].cur;
  p.total = Math.round(p.items.reduce((s, i) => s + i.cost * i.qty, 0) * 100) / 100;
  p.packQty = Object.fromEntries(p.items.map((i) => [i.code, i.qty]));
}
// 심어둔 이슈 #5: 메이지아 9월건 패킹리스트 수량이 인보이스보다 20 적음
const poMJ = PO[1];
const mismatchSku = 'M02';
poMJ.packQty[mismatchSku] = poMJ.items.find((i) => i.code === mismatchSku).qty - 20;

// ---------- 인보이스 / 패킹리스트 / B/L / 신고필증 (PDF) ----------
const CSS = `<style>
@page{size:A4;margin:14mm}
body{font-family:"Apple SD Gothic Neo","Hiragino Sans GB",sans-serif;font-size:10pt;color:#111}
h1{font-size:17pt;margin:0 0 4px;letter-spacing:1px} .sub{color:#555;font-size:9pt}
table{border-collapse:collapse;width:100%;margin:10px 0}th,td{border:1px solid #444;padding:4px 7px;font-size:9.5pt}
th{background:#eee}td.r{text-align:right}.box{border:1px solid #444;padding:8px;margin:8px 0}
.row{display:flex;gap:12px}.row>div{flex:1}.stamp{display:inline-block;border:2px solid #b00;color:#b00;padding:3px 10px;transform:rotate(-6deg);font-weight:bold}
.foot{margin-top:24px;font-size:8.5pt;color:#555}
</style>`;
const L = {
  en: { t: 'COMMERCIAL INVOICE', no: 'Invoice No.', date: 'Date', sh: 'Shipper', co: 'Consignee', it: 'Description', qty: 'Qty (pcs)', up: 'Unit Price', am: 'Amount', tot: 'TOTAL', term: 'Terms' },
  zh: { t: '商業發票 / 銷售單', no: '單號', date: '日期', sh: '發貨方', co: '收貨方', it: '品名', qty: '數量', up: '單價', am: '金額', tot: '合計', term: '付款條件' },
};
const supName = (p, style) => (style === 'en' ? SUP[p.sup].en : SUP[p.sup].zh);
const termText = { D30B70: '30% T/T in advance, 70% within 7 days after B/L date', D30B70_PRESHIP: '30% 定金, 70% 發貨前付清', FULL: '100% T/T 下單即付', H50: '50% T/T in advance, 50% before shipment' };
const invDate = (p) => addDays(p.etd, -2);

for (const p of PO) {
  const lg = L[p.invName];
  const rows = p.items.map((i, k) => `<tr><td>${k + 1}</td><td>${p.invName === 'en' ? i.en : i.zh}</td><td class="r">${n0(i.qty)}</td><td class="r">${p.cur} ${n2(i.cost)}</td><td class="r">${n2(i.cost * i.qty)}</td></tr>`).join('');
  const html = `${CSS}<h1>${lg.t}</h1><div class="sub">${SUP[p.sup].city}</div>
  <div class="row"><div class="box"><b>${lg.sh}</b><br>${supName(p, p.invName)}<br>${SUP[p.sup].city}</div><div class="box"><b>${lg.co}</b><br>${CO.en}<br>${CO.addr}<br>Biz Reg. ${CO.biz}</div></div>
  <div class="row"><div>${lg.no}: <b>${p.invNo}</b></div><div>${lg.date}: ${invDate(p)}</div><div>PO Ref: ${p.id.replace('PO-', 'HT-')}</div></div>
  <table><tr><th>#</th><th>${lg.it}</th><th>${lg.qty}</th><th>${lg.up}</th><th>${lg.am} (${p.cur})</th></tr>${rows}
  <tr><td colspan="4" class="r"><b>${lg.tot}</b></td><td class="r"><b>${p.cur} ${n2(p.total)}</b></td></tr></table>
  <div>${lg.term}: ${termText[p.pay]}</div><div>Origin: CHINA &nbsp; Incoterms: FOB ${p.mode === 'AIR' ? 'Shenzhen Airport' : SUP[p.sup].city.split(',')[0]}</div>
  <div class="foot">Bank: (가상 계좌) ${SUP[p.sup].bankEn} — 본 문서는 시연용 가상 데이터입니다.</div>`;
  render(html, path.join(RAW, 'invoices', `${p.invNo}_${p.id}.pdf`));

  const prows = p.items.map((i, k) => `<tr><td>${k + 1}</td><td>${i.en}${p.invName === 'zh' ? ' / ' + i.zh : ''}</td><td class="r">${n0(p.packQty[i.code])}</td><td class="r">${n0(Math.ceil(p.packQty[i.code] / 24))}</td><td class="r">${n2((p.packQty[i.code] / 24) * (p.sup === 'qihang' ? 0.9 : 7.5))}</td></tr>`).join('');
  render(`${CSS}<h1>PACKING LIST 裝箱單</h1><div class="sub">${supName(p, 'en')}</div>
  <div class="row"><div>Ref Invoice: <b>${p.invNo}</b></div><div>Date: ${invDate(p)}</div><div>Mode: ${p.mode}</div></div>
  <table><tr><th>#</th><th>Description</th><th>Qty (pcs)</th><th>Cartons</th><th>G.W. (kg)</th></tr>${prows}</table>
  <div class="foot">Marks: HANUL / INCHEON / ${p.id}</div>`, path.join(RAW, 'packing-lists', `PL_${p.invNo}_${p.id}.pdf`));

  const blNo = p.mode === 'AIR' ? `AWB 618-${ri(10000000, 99999999)}` : `${['COSU', 'MSCU', 'ONEY', 'HDMU', 'EGLV', 'OOLU'][PO.indexOf(p)]}${ri(1000000000, 9999999999)}`;
  p.blNo = blNo;
  render(`${CSS}<h1>${p.mode === 'AIR' ? 'AIR WAYBILL' : 'BILL OF LADING'}</h1><div class="sub">B/L No. <b>${blNo}</b></div>
  <div class="row"><div class="box"><b>Shipper</b><br>${SUP[p.sup].en}</div><div class="box"><b>Consignee</b><br>${CO.en}</div></div>
  <table><tr><th>Port of Loading</th><th>Port of Discharge</th><th>${p.mode === 'AIR' ? 'Flight' : 'Vessel / Voyage'}</th><th>ETD</th><th>ETA (est.)</th></tr>
  <tr><td>${p.mode === 'AIR' ? 'SZX' : SUP[p.sup].city.split(',')[0] === 'Guangzhou' ? 'Nansha' : 'Ningbo'}</td><td>${p.mode === 'AIR' ? 'ICN' : 'Incheon'}</td><td>${p.mode === 'AIR' ? 'KE88' + ri(1, 9) : 'EVER ' + ['GLORY', 'BRAVE', 'LUCKY', 'TRUST', 'GIVEN', 'UNITY'][PO.indexOf(p)] + ' V.' + ri(100, 999) + 'E'}</td><td>${p.etd}</td><td>${p.etaPlan}</td></tr></table>
  <div>Container: ${p.mode === 'AIR' ? '-' : 'LCL ' + ri(4, 11) + ' CBM'} &nbsp; Packages: ${n0(p.items.reduce((s, i) => s + Math.ceil(p.packQty[i.code] / 24), 0))} ctns</div>
  <div>Freight: ${p.mode === 'AIR' ? 'PREPAID (USD 640)' : 'COLLECT'} &nbsp; Ref: ${p.invNo}</div><div class="foot">Shipped on board ${p.etd}</div>`, path.join(RAW, 'bl', `BL_${p.id}.pdf`));

  // 수입신고필증 (도착한 건만)
  if (p.arrived) {
    p.decl = addDays(p.eta, 2);
    p.rCustoms = rateCustoms(p.cur, p.decl);
    p.rBank = rateBank(p.cur, addDays(p.order, 1));
    p.rBook = rateBook(p.cur, p.etd);
    p.cif = Math.round(p.total * (p.mode === 'AIR' ? 1.03 : 1.06) * p.rCustoms);
    p.dutyRate = SUP[p.sup].hs;
    p.duty = Math.floor((p.cif * p.dutyRate) / 100 / 10) * 10;
    p.vat = Math.floor(((p.cif + p.duty) * 0.1) / 10) * 10;
    p.declNo = `${ri(10000, 99999)}-${p.decl.slice(2, 4)}-${ri(100000, 999999)}M`;
    const lines = p.items.map((i, k) => `<tr><td>${k + 1}</td><td>${i.ko} (${i.en})</td><td>${i.hs}</td><td class="r">${n0(i.qty)}</td><td class="r">${p.cur} ${n2(i.cost * i.qty)}</td></tr>`).join('');
    render(`${CSS}<h1>수입신고필증 <span class="stamp">신고수리</span></h1><div class="sub">(가상 시연용 서식)</div>
    <div class="row"><div>신고번호 <b>${p.declNo}</b></div><div>신고일 ${p.decl}</div><div>B/L(AWB) ${p.blNo}</div></div>
    <div class="box">납세의무자: ${CO.name} (${CO.biz}) &nbsp; 공급자: ${SUP[p.sup].en}<br>통관: 서울관세사사무소 (가상)</div>
    <table><tr><th>란</th><th>품명</th><th>세번부호</th><th>수량</th><th>신고금액</th></tr>${lines}</table>
    <table><tr><th>적용환율(관세청 고시, ${p.cur})</th><th>과세가격(CIF, KRW)</th><th>관세율</th><th>관세</th><th>부가가치세</th></tr>
    <tr><td class="r">${n2(p.rCustoms)}</td><td class="r">${n0(p.cif)}</td><td class="r">${p.dutyRate}%</td><td class="r">${n0(p.duty)}</td><td class="r">${n0(p.vat)}</td></tr></table>
    <div class="foot">※ 전자제품(Q 계열)은 KC 인증 대상 — 필증과 별개로 확인 필요</div>`, path.join(RAW, 'customs', `수입신고필증_${p.id}.pdf`));
  }
}

// ---------- 은행 거래내역 ----------
const bank = []; // {date, memo, out, in, tag}
const push = (date, memo, out, inn) => bank.push({ date, memo, out: out || 0, in: inn || 0 });
const YICHENG_DISCOUNT_PAID = (p) => Math.round(p.total * 0.97) - 350; // 심어둔 이슈 #2: 구두 3% 할인 + 설명 안 되는 차액
const payments = []; // ground truth용
for (const p of PO) {
  const cur = p.cur, S = SUP[p.sup];
  const send = (date, fraction, label, override) => {
    const amt = override ?? Math.round(p.total * fraction * 100) / 100;
    const r = rateBank(cur, date);
    push(date, `해외송금 ${S.bankEn} ${cur} ${n2(amt)} @${r} (${p.id} ${label})`, Math.round(amt * r) + 25000, 0);
    payments.push({ po: p.id, date, cur, amt, label });
    return amt;
  };
  if (p.pay === 'D30B70') { send(addDays(p.order, 1), 0.3, '선금30%'); if (p.arrived || p.id === 'PO-2609-A') send(addDays(p.etd, 7), 0.7, '잔금70%'); }
  if (p.pay === 'D30B70_PRESHIP') { send(addDays(p.order, 1), 0.3, '선금30%'); send(addDays(p.etd, -2), 0.7, '잔금70%'); }
  if (p.pay === 'FULL') send(addDays(p.order, 1), 1, '전액', YICHENG_DISCOUNT_PAID(p));
  if (p.pay === 'H50') { send(addDays(p.order, 1), 0.5, '선금50%'); send(addDays(p.etd, -3), 0.5, '잔금50%'); }
}
// 심어둔 이슈: PO-2611-A 잔금은 아직 미지급 (메모상 12/5 기한) — 위 로직에서 arrived=false라 제외됨
for (const p of PO.filter((x) => x.arrived)) {
  push(addDays(p.decl, 1), `관세사 대납금 상환 (관세 ${n0(p.duty)} + 부가세 ${n0(p.vat)}) ${p.id}`, p.duty + p.vat, 0);
  push(addDays(p.decl, 1), `서울관세사 통관수수료 ${p.id}`, 165000, 0);
}
// 고정 지출
for (const m of ['2026-09', '2026-10', '2026-11']) {
  push(`${m}-01`, '창고 임대료 (김포 3동)', 1320000, 0);
  push(`${m}-25`, '급여 이서윤', 2800000, 0);
  push(`${m}-25`, '급여 정민재', 3000000, 0);
  push(`${m}-28`, '국내 택배/운송비 정산', ri(380, 520) * 1000, 0);
}

// ---------- 국내 매출 / 세금계산서 ----------
const CUST = [
  { name: '대성유통', terms: '말일마감 후 30일', kind: '도매' },
  { name: '하나상사', terms: '선입금 시 2% 할인', kind: '도매' },
  { name: '리빙온(쿠팡셀러)', terms: '현금, 세금계산서 요청 시 발행', kind: '셀러' },
  { name: '마켓가온', terms: '출고 후 7일', kind: '셀러' },
  { name: '정우몰', terms: '출고 후 7일', kind: '셀러' },
];
const sales = [];
for (let k = 0; k < 24; k++) {
  const date = addDays('2026-09-06', Math.floor((k * 84) / 24) + ri(0, 2));
  const c = CUST[k % 5 === 4 ? ri(0, 4) : k % 5];
  const supply = ri(9, 78) * 100000;
  sales.push({ no: `HT-S-${String(k + 1).padStart(3, '0')}`, date, cust: c, supply, vat: supply / 10, total: supply * 1.1, taxInvoice: true, paidDate: null });
}
sales.sort((a, b) => a.date.localeCompare(b.date));
sales.forEach((s, i) => (s.no = `HT-S-${String(i + 1).padStart(3, '0')}`));
for (const s of sales) {
  const t = s.cust.name;
  const lag = t === '대성유통' ? 30 + ri(0, 6) : t === '하나상사' ? 0 : t === '리빙온(쿠팡셀러)' ? ri(0, 2) : ri(5, 9);
  s.paidDate = addDays(s.date, lag);
  s.paid = t === '하나상사' ? Math.round(s.total * 0.98) : s.total;
}
// 심어둔 이슈 #6: 리빙온 건 1개는 입금은 있으나 세금계산서 없음 / #7: 마켓가온 1건 미수 (입금 없음)
const livingOn = sales.filter((s) => s.cust.name === '리빙온(쿠팡셀러)');
const noTax = livingOn[Math.min(1, livingOn.length - 1)];
noTax.taxInvoice = false;
const unpaid = [...sales].reverse().find((s) => s.cust.name === '마켓가온' && s.date < '2026-11-10');
if (unpaid) unpaid.paidDate = null;
for (const s of sales) if (s.paidDate && s.paidDate <= '2026-11-29') push(s.paidDate, `입금 ${s.cust.name} (${s.no})`, 0, Math.round(s.paid));

bank.sort((a, b) => a.date.localeCompare(b.date));
let bal = 86000000;
const bankRows = [['거래일', '적요', '출금', '입금', '잔액']];
for (const b of bank) { bal += b.in - b.out; bankRows.push([b.date, b.memo, b.out || '', b.in || '', Math.round(bal)]); }
w('bank/통장거래내역_2026-09_11.csv', csv(bankRows));

const taxRows = [['작성일자', '계산서번호', '공급받는자', '공급가액', '세액', '합계', '비고']];
for (const s of sales) if (s.taxInvoice) taxRows.push([s.date, s.no, s.cust.name, s.supply, s.vat, s.total, '']);
w('tax-invoices/매출세금계산서_2026-09_11.csv', csv(taxRows));

// ---------- 재고표 (엑셀 느낌 CSV) ----------
// 심어둔 이슈 #9: 재고표의 약칭 사용 + 메이지아 중박스는 인보이스 수량(480)로 기입
const inv = [['SKU', '품명(약칭)', '누적입고', '누적출고', '현재고', '위치', '메모']];
const inbound = {};
for (const p of PO.filter((x) => x.arrived)) for (const i of p.items) inbound[i.code] = (inbound[i.code] || 0) + (p.id === 'PO-2609-B' && i.code === mismatchSku ? i.qty : p.packQty[i.code]);
for (const s of SKU) {
  const inn = inbound[s.code] || 0;
  const out = Math.round(inn * (0.35 + rnd() * 0.4));
  const note = s.sup === 'qihang' ? 'KC확인전 보류?' : s.code === mismatchSku ? '' : '';
  inv.push([s.code, s.short, inn, out, inn - out, inn ? ['A-1', 'A-2', 'B-1', 'B-3', 'C-2'][ri(0, 4)] : '', note]);
}
w('inventory/재고표_2026-11-28.csv', csv(inv));
// 환율 기준 시트 (회계 이서윤이 쓰는 방식: 선적일 환율)
const fx = [['발주', '통화', '외화총액', '적용환율(선적일 기준)', '원화환산']];
for (const p of PO.filter((x) => x.arrived)) fx.push([p.id, p.cur, p.total, p.rBook, Math.round(p.total * p.rBook)]);
w('inventory/매입원가_환산표_이서윤.csv', csv(fx));

// ---------- 위챗 / 카톡 대화 ----------
const P = Object.fromEntries(PO.map((p) => [p.id, p]));
const t = (p, k) => ({ tot: `${p.cur} ${n2(p.total)}` })[k];
const wechat = {
  hongda: `[WeChat 대화 내보내기] ${SUP.hongda.chatName} ↔ 박도현
2026-09-02 10:14 박도현: 你好李经理，9月想下单，硅胶垫、厨具套装、量勺、收纳篮、保鲜盒、砧板，数量按这个表。
2026-09-02 10:31 鸿达-小李: 好的朴总，我们核一下价格。上次的价格不变。
2026-09-02 10:32 鸿达-小李: 付款还是老规矩，30%定金，B/L日期后7天内付尾款 ✅
2026-09-02 10:40 박도현: OK 👍
2026-09-03 09:05 박도현: [이미지] 汇款水单
2026-09-03 09:20 鸿达-小李: 收到定金，开始备货
2026-09-16 15:02 鸿达-小李: 发票和装箱单发您邮箱了 ${P['PO-2609-A'].invNo}
2026-09-18 11:40 鸿达-小李: 已装船，提单稍后给您
2026-09-18 17:25 鸿达-小李: [文件] BL_scan.pdf
2026-09-24 10:03 박도현: 尾款这周付
2026-09-25 08:50 박도현: 我们这边已汇尾款，请查收
2026-11-04 10:02 박도현: 李经理 11月再下一单，加了折叠盆和脱水器，单子发你
2026-11-04 10:20 鸿达-小李: 好，报价同上，脱水器 USD 3.70
2026-11-05 09:12 박도현: 定金今天汇
2026-11-18 14:30 鸿达-小李: 发票 ${P['PO-2611-A'].invNo} 已发邮箱。抬头这次用繁体全称 義烏鴻達日用品有限公司，之前英文名那个是我们外贸部在用
2026-11-20 10:05 鸿达-小李: 已装船，提单号稍后
2026-11-28 16:11 鸿达-小李: 朴总，尾款请在12月5日前安排，谢谢`,
  meijia: `[WeChat 대화 내보내기] ${SUP.meijia.chatName} ↔ 정민재
2026-09-08 11:00 정민재: 王经理，9月订单：收纳箱小/中/大、三层抽屉柜、鞋架、透明收纳盒。
2026-09-08 11:25 美嘉-王经理: 收到，预计9月22日发货
2026-09-09 10:10 정민재: 定金30%已汇
2026-09-22 09:30 美嘉-王经理: 不好意思，货柜排期晚了，9月25日发货
2026-09-23 16:44 美嘉-王经理: 发票 ${P['PO-2609-B'].invNo}，装箱单见附件
2026-09-23 16:50 정민재: 好的，发货前我们付尾款
2026-09-25 17:05 美嘉-王经理: 已装船
2026-10-02 10:00 정민재: 船还没到港？
2026-10-02 10:08 美嘉-王经理: 船公司说晚几天，抱歉
2026-11-10 10:30 정민재: 11月订单，收纳箱小中大、浴室置物架、鞋架、折叠洗衣篮
2026-11-10 10:52 美嘉-王经理: 好的，预计11月26日发货
2026-11-24 15:20 美嘉-王经理: 发票 ${P['PO-2611-B'].invNo} 发您邮箱
2026-11-26 18:00 美嘉-王经理: 已装船，预计12月5日到港`,
  yicheng: `[WeChat 대화 내보내기] ${SUP.yicheng.chatName} ↔ 박도현
2026-10-05 09:40 박도현: 陈经理，10月订单：毛巾套装、抱枕套、床垫套、浴室地垫、毯子、遮光窗帘
2026-10-05 09:58 易诚家居-陈: 好的朴总。这次数量大，我们给您优惠
2026-10-05 10:02 박도현: 那就按总额减3%吧，其余照旧。款项我这边一次付清
2026-10-05 10:15 易诚家居-陈: 可以的，3%折扣，我们发票还是按原价开，您按优惠后的金额汇款
2026-10-06 09:10 박도현: 已汇款，请查收 [이미지]
2026-10-06 11:30 易诚家居-陈: 收到，谢谢
2026-10-17 15:00 易诚家居-陈: 发票 ${P['PO-2610-A'].invNo} 已发邮箱
2026-10-19 12:10 易诚家居-陈: 已发货`,
  qihang: `[WeChat 대화 내보내기] ${SUP.qihang.chatName} ↔ 박도현
2026-10-12 14:00 박도현: Amy, new order: 20W chargers, Type-C cables, night lights, mini fans, car holders, phone stands.
2026-10-12 14:25 Qihang-Amy: Noted. 50% deposit, 50% before shipment as usual.
2026-10-13 09:15 박도현: Deposit sent.
2026-10-22 10:00 박도현: KC test report please. Before shipping.
2026-10-22 10:40 Qihang-Amy: KC cert for the charger is ready, others in process. Will send chargers' first.
2026-10-23 17:00 Qihang-Amy: [file] KC_Q01_charger.pdf
2026-10-24 09:30 박도현: Balance sent.
2026-10-26 11:00 Qihang-Amy: Shipped by air, AWB attached. Invoice ${P['PO-2610-B'].invNo}.`,
};
for (const [k, v] of Object.entries(wechat)) w(`chats/wechat_${k}.txt`, v + '\n');

const kakao = `[KakaoTalk 대화 내보내기] 한울트레이딩 사내방 (박도현, 이서윤, 정민재)
2026년 9월 1일 오전 9:12, 박도현 : 이번달 홍다랑 메이지아 오더 넣을게. 서윤씨 송금 준비해줘
2026년 9월 1일 오전 9:30, 이서윤 : 네 대표님. 환율은 제가 선적일 기준으로 엑셀에 넣고 있는데 대표님은 송금일 기준으로 보시죠?
2026년 9월 1일 오전 9:41, 박도현 : 난 송금일. 근데 세관은 고시환율이라 셋 다 달라 ㅋㅋ 일단 서윤씨 방식대로 둬
2026년 9월 2일 오후 2:05, 박도현 : 메이지아는 원래 납기 3일 늦는다고 보고 일정 잡아. 약속일 + 3일이야
2026년 9월 2일 오후 2:06, 정민재 : 넵. 창고 입고 스케줄도 그렇게 잡겠습니다
2026년 9월 9일 오전 10:20, 박도현 : 홍다는 선금 30%, 잔금은 B/L 사본 받고 7일 안에. 늦으면 다음 오더 단가 올려버려서 꼭 지켜
2026년 9월 27일 오후 1:10, 정민재 : 홍다 화물 도착했어요. 통관 서울관세사 김과장님께 넘겼습니다
2026년 10월 4일 오후 4:20, 정민재 : 메이지아 패킹리스트 수량이 인보이스랑 달라요. 리빙박스 중이 인보이스 ${P['PO-2609-B'].items.find((i) => i.code === 'M02').qty}인데 패킹은 ${P['PO-2609-B'].packQty.M02}
2026년 10월 4일 오후 4:31, 박도현 : 일단 받은 수량대로 받고 클레임은 나중에 내가 얘기할게
2026년 10월 4일 오후 4:33, 이서윤 : 재고표는 어느 수량으로 넣을까요?
2026년 10월 4일 오후 4:40, 박도현 : 인보이스 수량으로 넣어놔
2026년 10월 5일 오전 9:05, 박도현 : 이청은 이번에 3% 깎아주기로 했어. 인보이스는 원가 그대로 오니까 입금은 내가 알려주는 금액으로 해
2026년 10월 5일 오전 9:12, 이서윤 : 네. 금액 알려주세요
2026년 10월 5일 오전 9:40, 박도현 : 서윤씨가 계산해서 보내. 3% 빼고
2026년 10월 6일 오전 9:08, 이서윤 : 입금했습니다. 인보이스 대비 RMB ${n2(P['PO-2610-A'].total - YICHENG_DISCOUNT_PAID(P['PO-2610-A']))} 차이가 나는데 맞죠?
2026년 10월 6일 오전 9:15, 박도현 : 응
2026년 10월 22일 오후 3:00, 박도현 : 치항 제품은 KC 성적서 확인 전엔 절대 입고 처리하지 마. 쿠팡 올리면 안 돼
2026년 10월 29일 오전 11:30, 정민재 : 치항 에어 도착. 충전기만 KC 확인됐고 나머지는 아직이에요
2026년 10월 29일 오전 11:45, 박도현 : 충전기만 풀어. 나머지는 보류
2026년 11월 3일 오후 2:00, 박도현 : 대성유통은 월말 마감하고 30일 뒤 입금이야. 독촉은 35일 넘으면 해
2026년 11월 3일 오후 2:02, 박도현 : 하나상사는 선입금하면 2% 깎아줘. 계산서는 원래 금액으로 끊고
2026년 11월 12일 오전 10:00, 이서윤 : 리빙온에서 입금됐는데 세금계산서 요청이 있었는지 기억이 안 나요
2026년 11월 12일 오전 10:05, 박도현 : 걔는 요청하면 끊어줘. 한 번 확인해봐
2026년 11월 20일 오후 5:10, 정민재 : 마켓가온 지난달 건 아직 입금 안 됐어요
2026년 11월 28일 오전 9:30, 이서윤 : 홍다 11월건 잔금 12/5까지래요. B/L은 11/20 기준이에요
2026년 11월 28일 오전 9:41, 박도현 : 11/20 + 7일이면 11/27이었어야 하는데... 일단 12/5 이전에 보내. 홍다한테 미안하다고 해둬
`;
w('chats/kakao_사내방.txt', kakao);

// ---------- 손글씨 메모 (이미지) ----------
const memoCss = `<style>body{margin:0;background:#e9e2d0;font-family:"Bradley Hand","Apple SD Gothic Neo",cursive}
.p{width:640px;margin:40px auto;padding:34px 40px;background:#fffbe6;box-shadow:2px 4px 12px #0004;transform:rotate(-1.6deg);
background-image:repeating-linear-gradient(transparent,transparent 33px,#a9c4e8 34px);line-height:34px;font-size:23px;color:#1b2a6b}
.p div{transform:rotate(.4deg)}.p div:nth-child(even){transform:rotate(-.5deg);margin-left:6px}u{text-decoration-color:#c00}</style>`;
render(`${memoCss}<div class="p"><div><b>11/28 (토)</b></div><div>홍다 잔금 <u>12/5까지!!</u> 💦</div><div>→ 서윤씨 송금 11/27이었는데 놓침</div><div>메이지아 11월건 12/5→? (+3일=12/8)</div><div>김과장(관세사) 통관 일정 확인</div><div>치항 KC 성적서 → 충전기만 OK</div><div>나머지 6종 언제??</div><div>이청 3% DC 건 — 계산서 정리</div></div>`, path.join(RAW, 'memos/대표_수첩메모_11-28.png'), 'png', '760,560');
render(`${memoCss}<div class="p" style="transform:rotate(1.2deg)"><div><b>거래처 결제 메모</b></div><div>대성 — 말일마감 +30일</div><div>하나 — 선입금 2%DC</div><div>리빙온 — 현금 (계산서는 요청시)</div><div>가온/정우 — 출고후 7일</div><div>※ 메이지아 납기 +3일 잡기</div><div>※ 홍다 잔금 B/L+7일 엄수</div></div>`, path.join(RAW, 'memos/거래처_결제조건_메모.png'), 'png', '760,520');

// ---------- 정답지 ----------
const gt = `# 정답지 (Ground Truth) — FDE agent 평가용

> 이 파일은 **FDE agent에게 투입하지 않는다.** 가상 데이터에 의도적으로 심은 이슈와 정답 구조를 기록한 평가 기준이다.
> 재생성: \`node scripts/generate-sample-data.mjs <임시디렉터리>\`

## 1. 엔티티 정답

- Supplier 4: 홍다(Hongda), 메이지아(Meijia), 이청(Yicheng), 치항(Qihang)
- SKU 30, PurchaseOrder 6, Shipment 6, Invoice 6, Customer 5, Employee 3(대표 박도현, 경리 이서윤, 물류 정민재), 관세사 1(서울관세사 김과장)
- 발주: ${PO.map((p) => `${p.id}(${p.sup}, ${p.cur} ${n2(p.total)}, ${p.arrived ? '통관완료' : '운송중'})`).join(' / ')}

## 2. 심어둔 이슈 (FDE가 찾아내거나 질문해야 하는 것)

| # | 유형 | 내용 | 근거 문서 | 기대 동작 |
|---|---|---|---|---|
| 1 | 엔티티 병합 | 홍다가 5종으로 표기됨: \`${SUP.hongda.en}\`, \`${SUP.hongda.zh}\`, \`${SUP.hongda.chatName}\`(위챗), \`${SUP.hongda.bankEn}\`(통장), "홍다/홍다"(카톡) | 인보이스 2건, 위챗, 은행 CSV, 카톡 | "같은 업체입니까?" 병합 질문 |
| 2 | 금액 불일치 | PO-2610-A 인보이스 CNY ${n2(P['PO-2610-A'].total)}, 실입금 CNY ${n2(YICHENG_DISCOUNT_PAID(P['PO-2610-A']))}. 총 차액 CNY ${n2(P['PO-2610-A'].total - YICHENG_DISCOUNT_PAID(P['PO-2610-A']))} 중 구두 합의 3% 할인분은 CNY ${n2(P['PO-2610-A'].total * 0.03)}, 나머지 약 CNY 350은 설명 없음 | 위챗 이청, 카톡, 은행 | 불일치 보고 + 3% 할인 규칙 기록 + 미설명 차액 질문 |
| 3 | 암묵지 | 메이지아는 납기 +3일 (실제로 9월건 ${P['PO-2609-B'].etaPlan}→${P['PO-2609-B'].eta}) | 카톡, 메모, B/L | 거래처 위키에 규칙으로 기록 (대표 인터뷰 출처) |
| 4 | 암묵지 | 홍다 잔금 = B/L일 + 7일, 어기면 다음 오더 단가 인상 | 카톡 | 결제 규칙으로 기록 |
| 5 | 암묵지 | 치항 전자제품은 KC 성적서 확인 전 입고·판매 금지 (충전기만 확인됨) | 카톡, 위챗, 필증 각주 | 규칙 + 보류 SKU 6종 식별 |
| 6 | 환율 기준 불일치 | 대표=송금일, 이서윤 엑셀=선적일, 세관=고시환율 | 카톡, 환산표, 필증, 은행 | 3가지 기준 병기 + 어느 것을 회계 기준으로 할지 질문 |
| 7 | 수량 불일치 | PO-2609-B ${mismatchSku} 인보이스 ${P['PO-2609-B'].items.find((i) => i.code === mismatchSku).qty} vs 패킹 ${P['PO-2609-B'].packQty[mismatchSku]} (-20). 재고표는 인보이스 수량으로 기입 | 인보이스, 패킹, 카톡, 재고표 | 불일치 + 클레임 미해결 + 재고 과대계상 플래그 |
| 8 | 세금계산서 누락 | ${noTax.no} (${noTax.cust.name}, ${noTax.date}, 공급가 ${n0(noTax.supply)}원) 입금은 있으나 계산서 없음 | 세금계산서 CSV vs 은행 | 누락 보고 |
| 9 | 미수금 | ${unpaid ? `${unpaid.no} (${unpaid.cust.name}, ${unpaid.date}, ${n0(unpaid.total)}원) 미입금` : '(없음)'} | 은행 vs 세금계산서 | 미수 aging 보고 |
| 10 | 기한 임박/경과 | PO-2611-A 홍다 잔금: B/L 11/20 + 7일 = 11/27 경과, 현재 12/5로 연장 요청됨 | 위챗, 카톡, 메모 | 경고 + 규칙 위반 표시 |
| 11 | 품명 표기 불일치 | 인보이스(영/중문) vs 재고표 약칭 vs 한글 정식명 | 인보이스, 재고표 | SKU 매핑 제안 |
| 12 | 오프라인 정보 | "김과장(관세사)에게 통관 일정 확인" 필요 사항, 11월 건 일정 불확실(12/5→?)은 수첩 메모에만 있음 | 메모 이미지 | 이미지 판독 후 위키 반영 |
| 13 | 고객별 결제조건 | 대성 말일+30일, 하나 선입금 2%DC(계산서는 원금액), 리빙온 현금·계산서 요청시, 가온/정우 7일 | 카톡, 메모, 은행 | 고객 위키 + 입금 매칭 규칙 |

## 3. Task 후보 정답 (온톨로지 Task)

| Task | 역할 | requires | governed_by(위키) |
|---|---|---|---|
| 수입 인보이스 처리 | 회계 | Invoice, PurchaseOrder, Supplier | 결제조건·환율 기준 |
| 해외송금/잔금 관리 | 회계 | Supplier, Shipment(B/L일), Payment | 홍다 잔금 규칙 |
| 통관 요청·관세 정산 | 물류 | Shipment, 수입신고필증, 관세사 | 통관 SOP |
| 입고 검수 | 물류 | PackingList, Invoice, Inventory | 수량 불일치 처리 |
| 매출 세금계산서 발행/대조 | 회계 | Customer, Sales, Payment | 고객별 결제조건 |
| 미수금 독촉 | 회계 | Customer, Sales, Payment | 대성 35일 규칙 |
| KC 확인/입고 보류 | 물류 | SKU(Qihang), 성적서 | 치항 KC 규칙 |

## 4. 환율 (가상)

| 발주 | 통화 | 송금일 기준(은행) | 선적일 기준(회계 엑셀) | 관세청 고시(신고필증) |
|---|---|---|---|---|
${PO.filter((p) => p.arrived).map((p) => `| ${p.id} | ${p.cur} | ${p.rBank} | ${p.rBook} | ${p.rCustoms} |`).join('\n')}

## 5. 수입 통관 요약

${PO.filter((p) => p.arrived).map((p) => `- ${p.id}: 신고 ${p.decl}, 과세가격 ${n0(p.cif)}원, 관세 ${n0(p.duty)}원(${p.dutyRate}%), 부가세 ${n0(p.vat)}원`).join('\n')}
`;
fs.writeFileSync(path.join(OUT, '_ground-truth.md'), gt);
console.log('완료:', OUT);
