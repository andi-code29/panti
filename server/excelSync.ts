import { XMLParser } from 'fast-xml-parser';
import JSZip from 'jszip';
import type {
  ExpenseCategory,
  IncomeCategory,
  LiveSyncResponse,
  PaymentMethod,
  Transaction,
} from '../src/types/finance.ts';

const GOOGLE_SITES_URL = 'https://sites.google.com/view/baksoskemaszonac/beranda';
const DEFAULT_ONEDRIVE_EXCEL_URL =
  'https://1drv.ms/x/c/d78de54fee5cb6fe/IQBsWyclXYGITZTsPH7UX_GOAR8ZdakjLaGBJIwkWwlmJsI?e=kGLhTw';

const ALLOWED_SITES_HOSTS = new Set(['sites.google.com']);
const ALLOWED_ONEDRIVE_HOSTS = new Set([
  '1drv.ms',
  '1drv.com',
  'onedrive.live.com',
  'my.microsoftpersonalcontent.com',
]);

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const MONTH_NAME_TO_NUM: Record<string, string> = {
  JANUARI: '01',
  FEBRUARI: '02',
  MARET: '03',
  APRIL: '04',
  MEI: '05',
  JUNI: '06',
  JULI: '07',
  AGUSTUS: '08',
  SEPTEMBER: '09',
  OKTOBER: '10',
  NOVEMBER: '11',
  DESEMBER: '12',
};

const DEFAULT_MONTH_FALLBACK_DATE: Record<string, string> = {
  '2026-07': '2026-07-31',
  '2026-08': '2026-08-31',
  '2026-09': '2026-09-30',
  '2026-10': '2026-10-23',
  '2026-11': '2026-11-28',
  '2026-12': '2026-12-14',
};

let cachedSyncData: LiveSyncResponse | null = null;
let cachedAtMs = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

function assertAllowedHttpsUrl(rawUrl: string, allowlist: Set<string>): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error(`Invalid protocol: ${parsed.protocol}`);
  }
  const host = parsed.hostname.toLowerCase();
  if (!allowlist.has(host)) {
    throw new Error(`Host not in allowlist: ${host}`);
  }
  return parsed;
}

function decodeGoogleRedirectUrl(href: string): string {
  try {
    const clean = href.replace(/&amp;/g, '&');
    const url = new URL(clean);
    if (url.hostname === 'www.google.com' && url.pathname === '/url') {
      const q = url.searchParams.get('q');
      if (q) return q;
    }
    return clean;
  } catch {
    return href;
  }
}

async function fetchGoogleSitesMetadata(): Promise<{
  siteConnected: boolean;
  financialReportUrl: string;
  driveFolders: LiveSyncResponse['driveFolders'];
}> {
  const safeUrl = assertAllowedHttpsUrl(GOOGLE_SITES_URL, ALLOWED_SITES_HOSTS);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(safeUrl.toString(), {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Google Sites HTTP ${res.status}`);
    }

    const html = await res.text();

    let financialReportUrl = DEFAULT_ONEDRIVE_EXCEL_URL;
    const onedriveMatches =
      html.match(/https:\/\/www\.google\.com\/url\?q=https%3A%2F%2F1drv\.ms[^"'<>\s]+/gi) ?? [];
    for (const rawHref of onedriveMatches) {
      const decoded = decodeGoogleRedirectUrl(rawHref);
      try {
        assertAllowedHttpsUrl(decoded, ALLOWED_ONEDRIVE_HOSTS);
        financialReportUrl = decoded;
        break;
      } catch {
        // ignore invalid matches
      }
    }

    if (financialReportUrl === DEFAULT_ONEDRIVE_EXCEL_URL) {
      const directMatch = html.match(/https:\/\/1drv\.ms\/[^\s"'<>\\]+/i);
      if (directMatch) {
        try {
          assertAllowedHttpsUrl(directMatch[0], ALLOWED_ONEDRIVE_HOSTS);
          financialReportUrl = directMatch[0];
        } catch {
          // keep default
        }
      }
    }

    const driveIds = Array.from(
      new Set(
        Array.from(
          html.matchAll(/https:\/\/drive\.google\.com\/embeddedfolderview\?id=([a-zA-Z0-9_-]+)/g)
        ).map((m) => m[1])
      )
    );

    const driveFolders: LiveSyncResponse['driveFolders'] = {
      aug31: driveIds.includes('11b7mptb3sjo3IUECsP60a9THpvzMsdQZ')
        ? 'https://drive.google.com/drive/folders/11b7mptb3sjo3IUECsP60a9THpvzMsdQZ'
        : undefined,
      sep11: driveIds.includes('1UCapA98zjKhQkLPeJmSLLE03jJvnT4MC')
        ? 'https://drive.google.com/drive/folders/1UCapA98zjKhQkLPeJmSLLE03jJvnT4MC'
        : undefined,
      oct23: driveIds.includes('1gWSBj8A34Gu_73D3A538m2YCIzx9qWbe')
        ? 'https://drive.google.com/drive/folders/1gWSBj8A34Gu_73D3A538m2YCIzx9qWbe'
        : undefined,
      receipts: driveIds.includes('1ybzvBNjTL2tuHAs-89zF0nE68-Ui5oZf')
        ? 'https://drive.google.com/drive/folders/1ybzvBNjTL2tuHAs-89zF0nE68-Ui5oZf'
        : undefined,
    };

    return {
      siteConnected: true,
      financialReportUrl,
      driveFolders,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchWithCookieJar(
  startUrl: string,
  cookieMap: Map<string, string>,
  maxRedirects = 8
): Promise<{ finalUrl: string; response: Response }> {
  let currentUrl = startUrl;

  for (let i = 0; i < maxRedirects; i++) {
    assertAllowedHttpsUrl(currentUrl, ALLOWED_ONEDRIVE_HOSTS);
    const cookieHeader = Array.from(cookieMap.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(currentUrl, {
        redirect: 'manual',
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        signal: controller.signal,
      });

      const setCookies =
        typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
      for (const sc of setCookies) {
        const firstPart = sc.split(';')[0];
        const eqIdx = firstPart.indexOf('=');
        if (eqIdx > 0) {
          cookieMap.set(firstPart.slice(0, eqIdx).trim(), firstPart.slice(eqIdx + 1).trim());
        }
      }

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) {
          throw new Error(`Redirect without location at ${currentUrl}`);
        }
        currentUrl = new URL(loc, currentUrl).toString();
        continue;
      }

      return { finalUrl: currentUrl, response: res };
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error('Too many redirects fetching OneDrive Excel');
}

async function downloadOneDriveExcel(shareUrl: string): Promise<Buffer> {
  const cookieMap = new Map<string, string>();
  const { response: pageRes } = await fetchWithCookieJar(shareUrl, cookieMap);
  if (!pageRes.ok) {
    throw new Error(`OneDrive page HTTP ${pageRes.status}`);
  }

  const html = await pageRes.text();
  const dlMatch = html.match(
    /https:\/\/(?:onedrive\.live\.com|my\.microsoftpersonalcontent\.com)\/personal\/[^\s"'<>\\]+\/_layouts\/15\/download\.aspx\?UniqueId=[a-f0-9-]+/i
  );

  if (!dlMatch) {
    throw new Error('Could not locate OneDrive download link in page');
  }

  const downloadUrl = dlMatch[0].replace(/\\u0026/g, '&').replace(/&amp;/g, '&');
  const { response: fileRes } = await fetchWithCookieJar(downloadUrl, cookieMap);
  if (!fileRes.ok) {
    throw new Error(`OneDrive download HTTP ${fileRes.status}`);
  }

  const arrayBuffer = await fileRes.arrayBuffer();
  const buf = Buffer.from(arrayBuffer);
  if (buf.length < 4 || buf[0] !== 0x50 || buf[1] !== 0x4b) {
    throw new Error('Downloaded OneDrive file is not a valid XLSX archive');
  }
  return buf;
}

function excelSerialToIsoDate(val: string, periodMonth: string): string | null {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 45000 || num > 50000) {
    return null;
  }
  const baseMs = Date.UTC(1899, 11, 30);
  const dt = new Date(baseMs + Math.round(num) * 86400 * 1000);
  let iso = dt.toISOString().slice(0, 10);
  if (periodMonth.startsWith('2026-') && iso.startsWith('2027-')) {
    iso = '2026-' + iso.slice(5);
  }
  return iso;
}

function isCarryOverSaldoRow(name: string): boolean {
  const upper = name.trim().toUpperCase();
  if (upper.includes('SALDO PERTAMA')) return false;
  if (upper.includes('SISA SALDO')) return true;
  if (
    /^SALDO\s+(JANUARI|FEBRUARI|MARET|APRIL|MEI|JUNI|JULI|AGUSTUS|SEPTEMBER|SEMPTEMBER|OKTOBER|NOVEMBER|DESEMBER)/i.test(
      upper
    )
  ) {
    return true;
  }
  return false;
}

function classifyIncome(counterparty: string, buktiRaw: string): IncomeCategory {
  const cpLower = counterparty.toLowerCase();
  if (cpLower.includes('saldo pertama')) {
    return 'Saldo Awal (Pra-Juli 2026)';
  }
  if (cpLower.includes('eksternal') || buktiRaw.trim().toUpperCase() === 'CASH') {
    return 'Donasi Tunai (Cash) & Eksternal';
  }
  return 'Donatur Kemas Zona C (Transfer)';
}

function classifyExpense(description: string): ExpenseCategory {
  const d = description.toLowerCase();
  if (
    [
      'games',
      'hadiah',
      'baju anak',
      'amplop',
      'pengurus panti',
      'kertas hvs',
      'kantong belanja',
    ].some((k) => d.includes(k))
  ) {
    return 'Santunan, Baju & Kegiatan Panti';
  }
  if (
    [
      'telon',
      'kayu putih',
      'mkp',
      'pepsodent',
      'sikat gigi',
      'nuvo',
      'lifebuoy',
      'shampo',
      'shamp',
      'soffel',
      'sofell',
      'sofel',
      'sosoft',
      'rinso',
      'sunlight',
      'gentle gen',
      'merries',
      'marries',
      'mamy poko',
      'pampers',
      'o!save',
      'sabun',
      'korek kuping',
    ].some((k) => d.includes(k))
  ) {
    return 'Perlengkapan Bayi, Mandi & Kebersihan';
  }
  if (
    ['sgm', 'susu', 'bolu', 'kue', 'roma', 'superco', 'superstar', 'saltcheese', 'biskitop'].some(
      (k) => d.includes(k)
    )
  ) {
    return 'Susu, Snack & Konsumsi';
  }
  return 'Sembako & Bahan Pangan';
}

function inferIncomePaymentMethod(counterparty: string, buktiRaw: string): PaymentMethod {
  const cpLower = counterparty.toLowerCase();
  const bUpper = buktiRaw.trim().toUpperCase();
  if (bUpper === 'CASH') return 'Tunai Bendahara';
  if (cpLower.includes('saldo pertama') || cpLower.includes('eksternal')) {
    return 'Transfer Bank Mandiri';
  }
  return 'Transfer Bank BSI';
}

function extractTextFromSharedItem(si: Record<string, unknown>): string {
  if (typeof si.t === 'string') return si.t;
  if (typeof si.t === 'number') return String(si.t);
  if (si.t && typeof si.t === 'object' && '#text' in si.t) {
    return String((si.t as { '#text': unknown })['#text'] ?? '');
  }
  if (Array.isArray(si.r)) {
    return si.r
      .map((run) => {
        if (run && typeof run === 'object' && 't' in run) {
          const tVal = (run as { t: unknown }).t;
          if (typeof tVal === 'string' || typeof tVal === 'number') return String(tVal);
          if (tVal && typeof tVal === 'object' && '#text' in tVal) {
            return String((tVal as { '#text': unknown })['#text'] ?? '');
          }
        }
        return '';
      })
      .join('');
  }
  return '';
}

function asArray<T>(val: T | T[] | undefined): T[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

interface SheetColumnMap {
  startRowNum: number;
  dateCol: string;
  nameCol: string;
  incomeCol: string;
  incomeProofCol: string;
  expDescCol: string;
  expPriceCol?: string;
  expQtyCol?: string;
  expTotalCol: string;
  expProofCol: string;
}

function detectColumns(
  parsedRows: Array<{ rnum: number; cells: Record<string, string> }>,
  upperSheetName: string
): SheetColumnMap {
  const headerRow = parsedRows.find((r) => {
    const vals = Object.values(r.cells).map((v) => v.trim().toLowerCase());
    return vals.includes('nama') && vals.some((v) => v === 'kas masuk');
  });

  if (!headerRow) {
    const isLegacy = upperSheetName === 'JULI' || upperSheetName === 'AGUSTUS';
    return {
      startRowNum: 5,
      dateCol: 'B',
      nameCol: 'C',
      incomeCol: 'D',
      incomeProofCol: 'E',
      expDescCol: isLegacy ? 'F' : 'G',
      expPriceCol: isLegacy ? 'G' : 'H',
      expQtyCol: isLegacy ? 'H' : 'I',
      expTotalCol: isLegacy ? 'I' : 'J',
      expProofCol: isLegacy ? 'J' : 'K',
    };
  }

  let dateCol = 'B';
  let nameCol = 'C';
  let incomeCol = 'D';
  let incomeProofCol = 'E';
  let expDescCol = 'G';
  let expPriceCol: string | undefined = 'H';
  let expQtyCol: string | undefined = 'I';
  let expTotalCol = 'J';
  let expProofCol = 'K';

  for (const [col, labelRaw] of Object.entries(headerRow.cells)) {
    const label = labelRaw.trim().toLowerCase();
    if (label === 'tanggal') dateCol = col;
    else if (label === 'nama') nameCol = col;
    else if (label === 'kas masuk') incomeCol = col;
    else if (label.includes('bukti kas masuk')) incomeProofCol = col;
    else if (label.includes('riwayat transaksi pengeluaran')) expDescCol = col;
    else if (label.includes('harga satuan')) expPriceCol = col;
    else if (label === 'qty' || label.includes('kuantitas')) expQtyCol = col;
    else if (label.includes('jumlah kas keluar')) expTotalCol = col;
    else if (label.includes('bukti kas keluar')) expProofCol = col;
  }

  return {
    startRowNum: headerRow.rnum + 1,
    dateCol,
    nameCol,
    incomeCol,
    incomeProofCol,
    expDescCol,
    expPriceCol,
    expQtyCol,
    expTotalCol,
    expProofCol,
  };
}

export async function parseExcelBuffer(
  buffer: Buffer
): Promise<{ sheetNames: string[]; transactions: Transaction[] }> {
  const zip = await JSZip.loadAsync(buffer);
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    trimValues: false,
  });

  const sharedStrings: string[] = [];
  const ssFile = zip.file('xl/sharedStrings.xml');
  if (ssFile) {
    const ssXml = await ssFile.async('text');
    const ssParsed = parser.parse(ssXml);
    const siList = asArray(ssParsed?.sst?.si);
    for (const si of siList) {
      sharedStrings.push(extractTextFromSharedItem(si as Record<string, unknown>));
    }
  }

  const wbXml = await zip.file('xl/workbook.xml')!.async('text');
  const wbParsed = parser.parse(wbXml);
  const relsXml = await zip.file('xl/_rels/workbook.xml.rels')!.async('text');
  const relsParsed = parser.parse(relsXml);

  const relMap = new Map<string, string>();
  for (const rel of asArray(relsParsed?.Relationships?.Relationship)) {
    const r = rel as Record<string, string>;
    relMap.set(r['@_Id'], r['@_Target']);
  }

  const sheets = asArray(wbParsed?.workbook?.sheets?.sheet) as Array<Record<string, string>>;
  const includedSheetNames: string[] = [];
  const allTransactions: Transaction[] = [];
  let refCounter = 1;

  for (const sheetMeta of sheets) {
    const rawSheetName = String(sheetMeta['@_name'] ?? '').trim();
    const upperName = rawSheetName.toUpperCase();
    const monthNum = MONTH_NAME_TO_NUM[upperName];
    if (!monthNum) continue;

    const rId = sheetMeta['@_r:id'];
    const relTarget = relMap.get(rId);
    if (!relTarget) continue;

    const zipPath = relTarget.startsWith('xl/')
      ? relTarget
      : `xl/${relTarget.replace(/^\/+/, '')}`;
    const sheetFile = zip.file(zipPath);
    if (!sheetFile) continue;

    const sheetXml = await sheetFile.async('text');
    const sheetParsed = parser.parse(sheetXml);
    const rows = asArray(sheetParsed?.worksheet?.sheetData?.row) as Array<Record<string, unknown>>;

    let detectedYear = '2026';
    const parsedRows: Array<{ rnum: number; cells: Record<string, string> }> = [];

    for (const row of rows) {
      const rnum = Number(row['@_r'] ?? 0);
      const cells: Record<string, string> = {};
      for (const c of asArray(row.c) as Array<Record<string, unknown>>) {
        const refAttr = String(c['@_r'] ?? '');
        const colLetter = refAttr.replace(/[0-9]/g, '');
        const cellType = String(c['@_t'] ?? '');
        let val = '';

        if (cellType === 'inlineStr' && c.is && typeof c.is === 'object') {
          val = extractTextFromSharedItem(c.is as Record<string, unknown>);
        } else if (c.v !== undefined && c.v !== null) {
          const rawV =
            typeof c.v === 'object' && '#text' in (c.v as object)
              ? String((c.v as Record<string, unknown>)['#text'] ?? '')
              : String(c.v);
          if (cellType === 's') {
            val = sharedStrings[Number(rawV)] ?? '';
          } else {
            val = rawV;
          }
        }

        if (val !== '') {
          cells[colLetter] = val;
        }
      }

      if (rnum <= 5) {
        const yearMatch = Object.values(cells)
          .join(' ')
          .match(/202[5-9]/);
        if (yearMatch) detectedYear = yearMatch[0];
      }

      if (Object.keys(cells).length > 0) {
        parsedRows.push({ rnum, cells });
      }
    }

    const periodMonth = `${detectedYear}-${monthNum}`;
    const cols = detectColumns(parsedRows, upperName);

    const hasNumericRows = parsedRows.some((r) => {
      if (r.rnum < cols.startRowNum) return false;
      const inVal = Number(r.cells[cols.incomeCol]);
      const outVal = Number(r.cells[cols.expTotalCol]);
      return (Number.isFinite(inVal) && inVal > 0) || (Number.isFinite(outVal) && outVal > 0);
    });

    if (!hasNumericRows) {
      continue;
    }

    includedSheetNames.push(rawSheetName);

    const monthPretty = `${rawSheetName.charAt(0).toUpperCase()}${rawSheetName.slice(1).toLowerCase()} ${detectedYear}`;
    const fallbackDate = DEFAULT_MONTH_FALLBACK_DATE[periodMonth] ?? `${periodMonth}-28`;

    let lastIncomeDate = periodMonth === '2026-07' ? '2026-07-01' : fallbackDate;
    let lastExpenseDate = fallbackDate;

    const sheetTransactions: Transaction[] = [];

    for (const { rnum, cells } of parsedRows) {
      if (rnum < cols.startRowNum) continue;

      const rowDate = cells[cols.dateCol]
        ? excelSerialToIsoDate(cells[cols.dateCol], periodMonth)
        : null;
      if (rowDate) {
        lastIncomeDate = rowDate;
      }

      // 1. Parse Kas Masuk
      const nama = (cells[cols.nameCol] ?? '').trim();
      const kasMasukNum = Number(cells[cols.incomeCol]);
      const aUpper = (cells.A ?? '').trim().toUpperCase();
      const buktiMasuk = (cells[cols.incomeProofCol] ?? '').trim();

      if (
        nama &&
        Number.isFinite(kasMasukNum) &&
        kasMasukNum > 0 &&
        aUpper !== 'TOTAL' &&
        !isCarryOverSaldoRow(nama)
      ) {
        const amount = Math.round(kasMasukNum);
        const category = classifyIncome(nama, buktiMasuk);
        const paymentMethod = inferIncomePaymentMethod(nama, buktiMasuk);
        const driveProof = buktiMasuk.startsWith('https://drive.google.com')
          ? buktiMasuk
          : undefined;

        sheetTransactions.push({
          id: `excel-${periodMonth}-in-${rnum}`,
          referenceCode: `IN-${detectedYear.slice(-2)}${monthNum}-${String(refCounter++).padStart(3, '0')}`,
          date: rowDate ?? lastIncomeDate,
          periodMonth,
          type: 'pemasukan',
          category,
          description:
            category === 'Saldo Awal (Pra-Juli 2026)'
              ? `Saldo awal kas sebelum ${monthPretty}`
              : `Kas masuk donasi (${monthPretty}) — ${nama}`,
          counterparty: nama,
          amount,
          paymentMethod,
          pic: 'Bendahara Kemas Zona C',
          notes: `Sheet ${rawSheetName} · Baris ${rnum}${
            driveProof ? ' · Bukti Drive terlampir' : buktiMasuk ? ` · ${buktiMasuk}` : ''
          }`,
          attachmentUrl: driveProof,
          attachmentName: driveProof ? `Bukti Kas Masuk (${nama})` : undefined,
          source: 'excel',
        });
      }

      // 2. Parse Kas Keluar (with dynamic column indices per sheet)
      const expDesc = (cells[cols.expDescCol] ?? '').trim();
      const expAmountRaw = Number(cells[cols.expTotalCol]);

      if (
        expDesc &&
        Number.isFinite(expAmountRaw) &&
        expAmountRaw > 0 &&
        expDesc.toUpperCase() !== 'TOTAL' &&
        !isCarryOverSaldoRow(expDesc)
      ) {
        if (rowDate) {
          lastExpenseDate = rowDate;
        }
        const unitPrice = cols.expPriceCol ? Number(cells[cols.expPriceCol]) : NaN;
        const qty = cols.expQtyCol ? Number(cells[cols.expQtyCol]) : NaN;
        let amount = Math.round(expAmountRaw);
        if (
          Number.isFinite(unitPrice) &&
          Number.isFinite(qty) &&
          qty > 0 &&
          Math.abs(unitPrice * qty - expAmountRaw) < 1
        ) {
          amount = Math.round(unitPrice * qty);
        }

        const expProof = (cells[cols.expProofCol] ?? '').trim();
        const driveProof = expProof.startsWith('https://drive.google.com')
          ? expProof
          : undefined;

        sheetTransactions.push({
          id: `excel-${periodMonth}-out-${rnum}`,
          referenceCode: `OUT-${detectedYear.slice(-2)}${monthNum}-${String(refCounter++).padStart(3, '0')}`,
          date: rowDate ?? lastExpenseDate,
          periodMonth,
          type: 'pengeluaran',
          category: classifyExpense(expDesc),
          description: `${expDesc} (${monthPretty})`,
          counterparty: 'Pengadaan & Penyaluran LKSA IZMI',
          amount,
          paymentMethod: 'Tunai Bendahara',
          pic: 'Tim Baksos Kemas Zona C',
          notes: `Sheet ${rawSheetName} · Baris ${rnum}${
            Number.isFinite(qty) && qty > 0 && Number.isFinite(unitPrice)
              ? ` · ${qty} x Rp ${Math.round(unitPrice).toLocaleString('id-ID')}`
              : Number.isFinite(qty) && qty > 0
                ? ` · Qty: ${qty}`
                : ''
          }`,
          attachmentUrl: driveProof,
          attachmentName: driveProof ? `Nota / Dokumentasi Kas Keluar` : undefined,
          source: 'excel',
        });
      }
    }

    allTransactions.push(...sheetTransactions);
  }

  allTransactions.reverse();
  return { sheetNames: includedSheetNames, transactions: allTransactions };
}

export async function getLiveSyncedData(
  forceRefresh = false,
  fallbackTransactions: Transaction[]
): Promise<LiveSyncResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedSyncData && now - cachedAtMs < CACHE_TTL_MS) {
    return cachedSyncData;
  }

  let siteConnected = false;
  let financialReportUrl = DEFAULT_ONEDRIVE_EXCEL_URL;
  let driveFolders: LiveSyncResponse['driveFolders'] = {
    aug31: 'https://drive.google.com/drive/folders/11b7mptb3sjo3IUECsP60a9THpvzMsdQZ',
    sep11: 'https://drive.google.com/drive/folders/1UCapA98zjKhQkLPeJmSLLE03jJvnT4MC',
    oct23: 'https://drive.google.com/drive/folders/1gWSBj8A34Gu_73D3A538m2YCIzx9qWbe',
    receipts: 'https://drive.google.com/drive/folders/1ybzvBNjTL2tuHAs-89zF0nE68-Ui5oZf',
  };

  try {
    const meta = await fetchGoogleSitesMetadata();
    siteConnected = meta.siteConnected;
    financialReportUrl = meta.financialReportUrl;
    driveFolders = { ...driveFolders, ...meta.driveFolders };
  } catch {
    siteConnected = false;
  }

  try {
    const xlsxBuffer = await downloadOneDriveExcel(financialReportUrl);
    const { sheetNames, transactions } = await parseExcelBuffer(xlsxBuffer);
    if (transactions.length === 0) {
      throw new Error('Parsed Excel returned 0 transactions');
    }

    const result: LiveSyncResponse = {
      siteConnected,
      excelConnected: true,
      syncStatus: 'live',
      lastSyncedAt: new Date().toISOString(),
      sourceSiteUrl: GOOGLE_SITES_URL,
      financialReportUrl,
      driveFolders,
      sheetNames,
      transactions,
    };

    cachedSyncData = result;
    cachedAtMs = now;
    return result;
  } catch {
    return {
      siteConnected,
      excelConnected: false,
      syncStatus: 'fallback',
      lastSyncedAt: new Date().toISOString(),
      sourceSiteUrl: GOOGLE_SITES_URL,
      financialReportUrl,
      driveFolders,
      sheetNames: ['JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'],
      transactions: fallbackTransactions.map((t) => ({ ...t, source: 'excel' as const })),
    };
  }
}
