const episodeLibrary = [
  ['NVDA', '英伟达 NVIDIA'], ['AAPL', '苹果 Apple'], ['MSFT', '微软 Microsoft'], ['AMZN', '亚马逊 Amazon'],
  ['GOOGL', '谷歌 Alphabet'], ['META', 'Meta Platforms'], ['TSLA', '特斯拉 Tesla'], ['NFLX', '奈飞 Netflix'],
  ['AMD', 'AMD 超威半导体'], ['INTC', '英特尔 Intel'], ['AVGO', '博通 Broadcom'], ['QCOM', '高通 Qualcomm'],
  ['SNDK', '闪迪 SanDisk'],
  ['ORCL', '甲骨文 Oracle'], ['CRM', 'Salesforce'], ['ADBE', 'Adobe'], ['IBM', 'IBM'],
  ['CSCO', '思科 Cisco'], ['TXN', '德州仪器 TI'], ['MU', '美光 Micron'], ['AMAT', '应用材料 Applied Materials'],
  ['TSM', '台积电 TSMC'], ['ASML', '阿斯麦 ASML'], ['SHOP', 'Shopify'], ['UBER', 'Uber'],
  ['ABNB', 'Airbnb'], ['PYPL', 'PayPal'], ['SQ', 'Block'], ['COIN', 'Coinbase'],
  ['PLTR', 'Palantir'], ['SNOW', 'Snowflake'], ['NOW', 'ServiceNow'], ['PANW', 'Palo Alto Networks'],
  ['CRWD', 'CrowdStrike'], ['NET', 'Cloudflare'], ['DDOG', 'Datadog'], ['MDB', 'MongoDB'],
  ['V', 'Visa'], ['MA', '万事达 Mastercard'], ['JPM', '摩根大通 JPMorgan'], ['BAC', '美国银行 Bank of America'],
  ['GS', '高盛 Goldman Sachs'], ['MS', '摩根士丹利 Morgan Stanley'], ['BRK-B', '伯克希尔 Berkshire'], ['WMT', '沃尔玛 Walmart'],
  ['COST', 'Costco'], ['HD', '家得宝 Home Depot'], ['NKE', '耐克 Nike'], ['SBUX', '星巴克 Starbucks'],
  ['MCD', '麦当劳 McDonald\'s'], ['KO', '可口可乐 Coca-Cola'], ['PEP', '百事 PepsiCo'], ['PG', '宝洁 P&G'],
  ['DIS', '迪士尼 Disney'], ['CMCSA', '康卡斯特 Comcast'], ['T', 'AT&T'], ['VZ', 'Verizon'],
  ['XOM', '埃克森美孚 Exxon'], ['CVX', '雪佛龙 Chevron'], ['COP', 'ConocoPhillips'], ['SLB', '斯伦贝谢 SLB'],
  ['UNH', '联合健康 UnitedHealth'], ['JNJ', '强生 Johnson & Johnson'], ['PFE', '辉瑞 Pfizer'], ['MRK', '默沙东 Merck'],
  ['ABBV', '艾伯维 AbbVie'], ['LLY', '礼来 Eli Lilly'], ['TMO', '赛默飞 Thermo Fisher'], ['NVO', '诺和诺德 Novo Nordisk'],
  ['BA', '波音 Boeing'], ['CAT', '卡特彼勒 Caterpillar'], ['GE', '通用电气 GE'], ['F', '福特 Ford'],
  ['GM', '通用汽车 GM'], ['TM', '丰田 Toyota'], ['LMT', '洛克希德马丁'], ['RTX', 'RTX'],
  ['DE', '迪尔 Deere'], ['LIN', '林德 Linde'], ['NEE', 'NextEra Energy'], ['ENPH', 'Enphase Energy'],
  ['FSLR', 'First Solar'], ['SPY', '标普500 ETF SPY'], ['QQQ', '纳指100 ETF QQQ'], ['DIA', '道指 ETF DIA'],
  ['IWM', '罗素2000 ETF IWM'], ['VOO', '先锋标普500 ETF'], ['VTI', '美国全市场 ETF VTI'], ['ARKK', 'ARK 创新 ETF'],
  ['GLD', '黄金 ETF GLD'], ['SLV', '白银 ETF SLV'], ['TLT', '长期美债 ETF TLT'], ['HYG', '高收益债 ETF HYG'],
  ['BTC-USD', '比特币 Bitcoin'], ['ETH-USD', '以太坊 Ethereum'], ['BABA', '阿里巴巴 Alibaba'], ['JD', '京东 JD.com'],
  ['PDD', '拼多多 PDD'], ['BIDU', '百度 Baidu'], ['MELI', 'MercadoLibre'], ['SE', 'Sea Limited']
].map(([symbol, name], index) => ({ episode: index + 1, symbol, name }));

const elements = {
  assetName: document.querySelector('#assetName'),
  initialInvestment: document.querySelector('#initialInvestment'),
  startYear: document.querySelector('#startYear'),
  stockNameSelect: document.querySelector('#stockNameSelect'),
  episodeSelect: document.querySelector('#episodeSelect'),
  symbolInput: document.querySelector('#symbolInput'),
  dataStatus: document.querySelector('#dataStatus'),
  csvInput: document.querySelector('#csvInput'),
  canvas: document.querySelector('#chartCanvas'),
  tickerCard: document.querySelector('#tickerCard'),
  tickerDate: document.querySelector('#tickerDate'),
  tickerValue: document.querySelector('#tickerValue'),
  tickerPrice: document.querySelector('#tickerPrice'),
  heroFinalValue: document.querySelector('#heroFinalValue'),
  heroReturn: document.querySelector('#heroReturn'),
  titleMoney: document.querySelector('#titleMoney'),
  titleAsset: document.querySelector('#titleAsset'),
  titleFinal: document.querySelector('#titleFinal'),
  statStartPrice: document.querySelector('#statStartPrice'),
  statEndPrice: document.querySelector('#statEndPrice'),
  statMultiple: document.querySelector('#statMultiple'),
  statCagr: document.querySelector('#statCagr'),
  playButton: document.querySelector('#playButton')
};

const ctx = elements.canvas.getContext('2d');
let rows = generateSyntheticRowsFromYear(new Date().getFullYear() - 20);
let rawRows = rows;
let animationFrame = 0;
let playStart = 0;
let progress = 1;
let currentEpisodeIndex = 0;
const samplesPerSegment = 18;
const defaultPlaybackDuration = 14000;
const finalVideoHoldDuration = 2200;

function formatCurrency(value) {
  if (value >= 100000000) return `${(value / 100000000).toFixed(2)} 亿`;
  if (value >= 10000) return `${(value / 10000).toFixed(2)} 万`;
  return value.toLocaleString('zh-CN', { maximumFractionDigits: 0 });
}

function formatMoneyInput(value) {
  if (value >= 10000 && value % 10000 === 0) return `${value / 10000} 万`;
  return formatCurrency(value);
}

function parseCsv(text) {
  const parsed = text.split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const [date, priceText] = line.split(/[,，\t ]+/);
      const price = Number(priceText);
      return { date, price };
    })
    .filter(item => item.date && Number.isFinite(item.price) && item.price > 0);
  return parsed.length >= 2 ? parsed : rows;
}

function parseYahooChart(jsonText) {
  const payload = JSON.parse(jsonText);
  const error = payload.chart?.error;
  if (error) throw new Error(error.description || error.code || 'Yahoo 返回错误');
  const result = payload.chart?.result?.[0];
  const timestamps = result?.timestamp || [];
  const quote = result?.indicators?.adjclose?.[0]?.adjclose || result?.indicators?.quote?.[0]?.close || [];

  return timestamps.map((timestamp, index) => {
    const price = Number(quote[index]);
    const date = new Date(timestamp * 1000);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    return { date: `${year}-${month}`, price };
  }).filter(item => /^\d{4}-\d{2}$/.test(item.date) && Number.isFinite(item.price) && item.price > 0);
}

async function fetchTextWithCorsFallback(url) {
  const urls = [
    `/api/yahoo?symbol=${encodeURIComponent(elements.symbolInput.value.trim().toUpperCase())}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
  ];

  const errors = [];
  for (const nextUrl of urls) {
    try {
      const response = await fetch(nextUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      errors.push(error.message);
    }
  }
  throw new Error(errors.join(' / '));
}

function rowsToCsv(sourceRows) {
  return sourceRows.map(item => `${item.date},${item.price}`).join('\n');
}

function smoothStep(value) {
  return value * value * (3 - 2 * value);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function mix(from, to, ratio) {
  return from + (to - from) * ratio;
}

function formatInterpolatedDate(fromDate, toDate, ratio) {
  const fromMonth = dateToMonthIndex(fromDate);
  const toMonth = dateToMonthIndex(toDate);
  if (Number.isFinite(fromMonth) && Number.isFinite(toMonth)) {
    return monthIndexToDate(mix(fromMonth, toMonth, ratio));
  }
  return ratio < 0.5 ? fromDate : toDate;
}

function dateToMonthIndex(dateText) {
  const [yearText, monthText = '1'] = String(dateText).split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return NaN;
  return year * 12 + month - 1;
}

function monthIndexToDate(monthIndex) {
  const rounded = Math.round(monthIndex);
  const year = Math.floor(rounded / 12);
  const month = String((rounded % 12) + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function getYearValue(dateText) {
  const year = Number(String(dateText).slice(0, 4));
  return Number.isFinite(year) ? year : NaN;
}

function getCurrentYearMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getYearSpan(startDate, endDate, fallbackCount) {
  const startMonth = dateToMonthIndex(startDate);
  const endMonth = dateToMonthIndex(endDate);
  if (Number.isFinite(startMonth) && Number.isFinite(endMonth) && endMonth > startMonth) {
    return (endMonth - startMonth) / 12;
  }
  return Math.max(1, fallbackCount - 1);
}

function densifyRows(sourceRows) {
  const dense = [];
  const segmentSamples = sourceRows.length > 120 ? 3 : samplesPerSegment;
  for (let index = 0; index < sourceRows.length - 1; index += 1) {
    const current = sourceRows[index];
    const next = sourceRows[index + 1];
    for (let sample = 0; sample < segmentSamples; sample += 1) {
      const ratio = sample / segmentSamples;
      const eased = smoothStep(ratio);
      const logPrice = Math.log(current.price) + (Math.log(next.price) - Math.log(current.price)) * eased;
      dense.push({
        date: formatInterpolatedDate(current.date, next.date, ratio),
        price: Math.exp(logPrice),
        sourceIndex: index + ratio
      });
    }
  }
  const last = sourceRows[sourceRows.length - 1];
  dense.push({ ...last, sourceIndex: sourceRows.length - 1 });
  return dense;
}

function getDerivedData() {
  const investment = Math.max(1, Number(elements.initialInvestment.value) || 100000);
  const startPrice = rows[0].price;
  const shares = investment / startPrice;
  const data = densifyRows(rows).map(item => ({ ...item, value: shares * item.price }));
  const labelData = rows.map(item => ({ ...item, value: shares * item.price }));
  const final = data[data.length - 1];
  const years = getYearSpan(rows[0].date, rows[rows.length - 1].date, rows.length);
  const multiple = final.value / investment;
  const cagr = Math.pow(multiple, 1 / years) - 1;
  const storyBeats = buildStoryBeats(labelData, investment, multiple);
  return { data, labelData, investment, startPrice, final, multiple, cagr, storyBeats };
}

function findMaxDrawdown(data) {
  let peak = data[0];
  let worst = { item: data[0], drawdown: 0 };
  data.forEach(item => {
    if (item.value > peak.value) peak = item;
    const drawdown = item.value / peak.value - 1;
    if (drawdown < worst.drawdown) worst = { item, drawdown };
  });
  return worst;
}

function findFirstMultiple(data, investment, targetMultiple) {
  return data.find(item => item.value >= investment * targetMultiple);
}

function getMilestoneMultiples() {
  return [1, 2, 10, 100, ...Array.from({ length: 9 }, (_, index) => (index + 2) * 100)];
}

function getMilestoneCopy(multiple, date) {
  if (multiple === 1) return { title: '1 倍起点', text: `${date} 本金正式上车，故事从 1 倍开始。` };
  if (multiple === 2) return { title: '首次翻倍', text: `${date} 账户第一次突破 2 倍。` };
  if (multiple === 10) return { title: '10 倍时刻', text: `${date} 进入 10 倍区间，曲线开始不像普通存款。` };
  if (multiple === 100) return { title: '100 倍拐点', text: `${date} 突破 100 倍，真正的指数感出现了。` };
  if (multiple === 1000) return { title: '1000 倍封神', text: `${date} 突破 1000 倍，这已经是时代级别的复利故事。` };
  return { title: `${multiple} 倍里程碑`, text: `${date} 账户突破 ${multiple} 倍，长期持有的威力继续放大。` };
}

function progressForDate(data, targetDate) {
  const index = data.findIndex(item => item.date === targetDate);
  return index < 0 ? 0 : index / Math.max(1, data.length - 1);
}

function buildStoryBeats(data, investment, finalMultiple) {
  const start = data[0];
  const final = data[data.length - 1];
  const worst = findMaxDrawdown(data);
  const beats = [{
    progress: 0,
    title: '1 倍起点',
    text: `${start.date} 买入，第一笔本金变成这条曲线的起点。`
  }];

  if (worst.drawdown < -0.18) {
    beats.push({
      progress: progressForDate(data, worst.item.date),
      title: '最大考验',
      text: `最难时从高点回撤 ${(Math.abs(worst.drawdown) * 100).toFixed(0)}%，很多人会在这里下车。`
    });
  }
  getMilestoneMultiples().slice(1).forEach(multiple => {
    const milestone = findFirstMultiple(data, investment, multiple);
    if (!milestone) return;
    const copy = getMilestoneCopy(multiple, milestone.date);
    beats.push({
      progress: progressForDate(data, milestone.date),
      title: copy.title,
      text: copy.text
    });
  });
  beats.push(
    { progress: 0.96, title: '镜头拉远', text: '全部月份跑完，整条长期曲线终于露出来。' },
    { progress: 0.99, title: '最终答案', text: `${final.date} 收官约 ${finalMultiple.toFixed(1)} 倍，关键是拿住整段。` }
  );
  return beats.sort((left, right) => left.progress - right.progress);
}

function pointFor(item, index, data, bounds, minValue, maxValue) {
  const x = bounds.left + (index / Math.max(1, data.length - 1)) * bounds.width;
  const normalized = (Math.log(item.value) - Math.log(minValue)) / (Math.log(maxValue) - Math.log(minValue));
  const y = bounds.top + (1 - normalized) * bounds.height;
  return { x, y };
}

function drawGrid(bounds) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.075)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i += 1) {
    const y = bounds.top + (bounds.height / 6) * i;
    ctx.beginPath();
    ctx.moveTo(bounds.left, y);
    ctx.lineTo(bounds.left + bounds.width, y);
    ctx.stroke();
  }
  for (let i = 0; i <= 10; i += 1) {
    const x = bounds.left + (bounds.width / 10) * i;
    ctx.beginPath();
    ctx.moveTo(x, bounds.top);
    ctx.lineTo(x, bounds.top + bounds.height);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCurve(points, visibleCount) {
  const active = points.slice(0, visibleCount);
  if (active.length < 2) return;

  const gradients = [
    { width: 22, alpha: 0.13 },
    { width: 12, alpha: 0.28 },
    { width: 5, alpha: 1 }
  ];

  gradients.forEach(layer => {
    const gradient = ctx.createLinearGradient(120, 0, elements.canvas.width - 120, 0);
    gradient.addColorStop(0, `rgba(39,232,255,${layer.alpha})`);
    gradient.addColorStop(0.55, `rgba(255,61,242,${layer.alpha})`);
    gradient.addColorStop(1, `rgba(92,255,157,${layer.alpha})`);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = layer.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    active.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else {
        const previous = active[index - 1];
        const midX = (previous.x + point.x) / 2;
        ctx.quadraticCurveTo(previous.x, previous.y, midX, (previous.y + point.y) / 2);
      }
    });
    const last = active[active.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  });
}

function getCamera(activePoint, width, height, currentProgress) {
  const followZoom = currentProgress < 0.16 ? mix(1.16, 1.82, currentProgress / 0.16) : 1.82;
  const revealStart = 0.96;
  const revealRatio = currentProgress > revealStart ? smoothStep((currentProgress - revealStart) / (1 - revealStart)) : 0;
  const zoom = mix(followZoom, 1, revealRatio);
  const followOffsetX = width * 0.52 / followZoom - activePoint.x;
  const followOffsetY = height * 0.46 / followZoom - activePoint.y;
  const offsetX = mix(followOffsetX, 0, revealRatio);
  const offsetY = mix(followOffsetY, 0, revealRatio);
  return { zoom, offsetX, offsetY, revealRatio };
}

function applyCamera(camera) {
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(camera.offsetX, camera.offsetY);
}

function drawLabels(labelData, bounds) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '24px Inter, sans-serif';
  [0, Math.floor(labelData.length / 2), labelData.length - 1].forEach(index => {
    const x = bounds.left + (index / Math.max(1, labelData.length - 1)) * bounds.width;
    ctx.fillText(labelData[index].date, x - 28, bounds.top + bounds.height + 52);
  });
  ctx.restore();
}

function roundRect(x, y, width, height, radius) {
  const corner = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + corner, y);
  ctx.arcTo(x + width, y, x + width, y + height, corner);
  ctx.arcTo(x + width, y + height, x, y + height, corner);
  ctx.arcTo(x, y + height, x, y, corner);
  ctx.arcTo(x, y, x + width, y, corner);
  ctx.closePath();
}

function getCurrentEpisode() {
  return episodeLibrary[currentEpisodeIndex];
}

function getDisplayYear(dateText) {
  return String(dateText).slice(0, 4);
}

function drawCanvasTitle(assetName, investment, currentValue, startDate) {
  const startYear = getDisplayYear(startDate);
  ctx.save();
  ctx.fillStyle = 'rgba(156,168,200,0.95)';
  ctx.font = '38px Inter, sans-serif';
  ctx.fillText(`如果 ${startYear} 年你用 ${formatMoneyInput(investment)} 买了`, 70, 110);
  ctx.fillStyle = '#f8fbff';
  ctx.font = '900 92px Inter, sans-serif';
  drawFittedText(ctx, assetName || '某只股票', 70, 220, 940, 92, 48, 900);
  ctx.fillStyle = 'rgba(156,168,200,0.95)';
  ctx.font = '38px Inter, sans-serif';
  ctx.fillText('现在大约会变成', 70, 306);
  ctx.fillStyle = '#5cff9d';
  ctx.shadowColor = '#5cff9d';
  ctx.shadowBlur = 24;
  ctx.font = '900 72px Inter, sans-serif';
  drawFittedText(ctx, formatCurrency(currentValue), 410, 310, 600, 72, 44, 900);
  ctx.restore();
}

function drawFittedText(targetCtx, text, x, y, maxWidth, startSize, minSize, weight = 900) {
  let fontSize = startSize;
  do {
    targetCtx.font = `${weight} ${fontSize}px Inter, sans-serif`;
    if (targetCtx.measureText(text).width <= maxWidth || fontSize <= minSize) break;
    fontSize -= 2;
  } while (fontSize > minSize);
  targetCtx.fillText(text, x, y);
}

function toScreenPoint(point, camera) {
  return {
    x: (point.x + camera.offsetX) * camera.zoom,
    y: (point.y + camera.offsetY) * camera.zoom
  };
}

function drawCanvasTicker(activeItem, screenPoint, width) {
  const cardWidth = 280;
  const cardHeight = 116;
  const x = Math.min(width - cardWidth - 54, Math.max(54, screenPoint.x - cardWidth / 2));
  const y = Math.max(124, screenPoint.y - cardHeight - 36);

  ctx.save();
  ctx.shadowColor = 'rgba(39,232,255,0.56)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = 'rgba(2,8,20,0.82)';
  ctx.strokeStyle = 'rgba(39,232,255,0.55)';
  ctx.lineWidth = 2;
  roundRect(x, y, cardWidth, cardHeight, 22);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(156,168,200,0.95)';
  ctx.font = '24px Inter, sans-serif';
  ctx.fillText(activeItem.date, x + 22, y + 34);
  ctx.fillStyle = '#5cff9d';
  ctx.font = '900 34px Inter, sans-serif';
  ctx.fillText(formatCurrency(activeItem.value), x + 22, y + 75);
  ctx.fillStyle = '#ffd166';
  ctx.font = '22px Inter, sans-serif';
  ctx.fillText(`价格 ${activeItem.price.toFixed(3)}`, x + 22, y + 104);
  ctx.restore();
}

function getStoryBeat(currentProgress, activeItem, investment, storyBeats) {
  const beat = storyBeats.reduce((selected, item) => (
    currentProgress >= item.progress ? item : selected
  ), storyBeats[0]);
  const multiple = activeItem.value / investment;
  return {
    title: beat.title,
    text: beat.text,
    footer: `${activeItem.date} · 账户约 ${formatCurrency(activeItem.value)} · ${multiple.toFixed(1)} 倍`
  };
}

function drawStoryCard(activeItem, investment, currentProgress, width, height, screenPoint, storyBeats) {
  const story = getStoryBeat(currentProgress, activeItem, investment, storyBeats);
  const cardWidth = 560;
  const cardHeight = 136;
  const preferredRight = screenPoint.x + 36;
  const preferredLeft = screenPoint.x - cardWidth - 36;
  const preferredTop = screenPoint.y - cardHeight - 36;
  const preferredBottom = screenPoint.y + 36;
  const x = preferredRight + cardWidth < width - 42 ? preferredRight : Math.max(42, preferredLeft);
  const y = preferredTop > 350 ? preferredTop : Math.min(height - cardHeight - 430, preferredBottom);
  const anchorX = clamp(screenPoint.x, x + 28, x + cardWidth - 28);
  const anchorY = preferredTop > 286 ? y + cardHeight : y;

  ctx.save();
  ctx.shadowColor = 'rgba(255,61,242,0.34)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = 'rgba(7,10,26,0.84)';
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  roundRect(x, y, cardWidth, cardHeight, 26);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,209,102,0.46)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(screenPoint.x, screenPoint.y);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 27px Inter, sans-serif';
  ctx.fillText(story.title, x + 26, y + 42);
  ctx.fillStyle = 'rgba(248,251,255,0.92)';
  ctx.font = '20px Inter, sans-serif';
  drawWrappedText(ctx, story.text, x + 26, y + 72, cardWidth - 52, 24, 2);
  ctx.fillStyle = '#27e8ff';
  ctx.font = '21px Inter, sans-serif';
  ctx.fillText(story.footer, x + 26, y + 116);
  ctx.restore();
}

function drawCanvasStats(activeItem, stats, width, height) {
  const panelX = 58;
  const panelY = height - 430;
  const panelWidth = width - panelX * 2;
  const cardGap = 18;
  const cardWidth = (panelWidth - cardGap) / 2;
  const cards = [
    ['最大回撤', `${(stats.maxDrawdown * 100).toFixed(1)}%`, '#ffd166'],
    ['当前价格', activeItem.price.toFixed(3), '#5cff9d'],
    ['涨幅倍数', `${stats.activeMultiple.toFixed(1)}x`, '#5cff9d'],
    ['当前年化', `${(stats.activeCagr * 100).toFixed(1)}%`, '#27e8ff']
  ];

  ctx.save();
  ctx.fillStyle = 'rgba(8,13,29,0.84)';
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  roundRect(panelX - 18, panelY - 34, panelWidth + 36, 390, 34);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(156,168,200,0.96)';
  ctx.font = '28px Inter, sans-serif';
  ctx.fillText('当前资产', panelX, panelY);
  ctx.fillStyle = '#5cff9d';
  ctx.shadowColor = '#5cff9d';
  ctx.shadowBlur = 20;
  drawFittedText(ctx, formatCurrency(activeItem.value), panelX, panelY + 78, panelWidth, 74, 46, 900);
  ctx.shadowBlur = 0;

  cards.forEach(([label, value, color], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = panelX + column * (cardWidth + cardGap);
    const y = panelY + 118 + row * 118;
    ctx.fillStyle = 'rgba(255,255,255,0.085)';
    roundRect(x, y, cardWidth, 98, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(156,168,200,0.95)';
    ctx.font = '22px Inter, sans-serif';
    ctx.fillText(label, x + 24, y + 35);
    ctx.fillStyle = color;
    drawFittedText(ctx, value, x + 24, y + 78, cardWidth - 48, 40, 28, 900);
  });

  ctx.fillStyle = '#27e8ff';
  ctx.font = '24px Inter, sans-serif';
  ctx.fillText(`时间点：${activeItem.date}`, panelX, height - 52);
  ctx.restore();
}

function drawWrappedText(targetCtx, text, x, y, maxWidth, lineHeight, maxLines) {
  let line = '';
  let lines = 0;
  for (const char of text) {
    const testLine = line + char;
    if (targetCtx.measureText(testLine).width > maxWidth && line) {
      targetCtx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      line = char;
      if (lines >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lines < maxLines) {
    targetCtx.fillText(line, x, y + lines * lineHeight);
  }
}

function drawChart() {
  const { data, labelData, investment, startPrice, final, multiple, cagr, storyBeats } = getDerivedData();
  const width = elements.canvas.width;
  const height = elements.canvas.height;
  const bounds = { left: 82, top: 430, width: width - 164, height: height - 900 };
  const minValue = Math.min(...data.map(item => item.value)) * 0.72;
  const maxValue = Math.max(...data.map(item => item.value)) * 1.22;
  const points = data.map((item, index) => pointFor(item, index, data, bounds, minValue, maxValue));
  const curveProgress = progress < 1 ? smoothStep(progress) : 1;
  const visibleCount = Math.max(2, Math.ceil(curveProgress * data.length));
  const activeIndex = Math.min(data.length - 1, visibleCount - 1);
  const activePoint = points[activeIndex];
  const activeItem = data[activeIndex];
  const stats = getActiveStats(data, investment, activeItem);
  const camera = getCamera(activePoint, width, height, progress);
  const screenPoint = toScreenPoint(activePoint, camera);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#0b1024';
  ctx.fillRect(0, 0, width, height);

  const bg = ctx.createRadialGradient(width * 0.72, height * 0.28, 10, width * 0.72, height * 0.28, 700);
  bg.addColorStop(0, 'rgba(255,61,242,0.22)');
  bg.addColorStop(0.45, 'rgba(39,232,255,0.08)');
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  drawCanvasTitle(elements.assetName.value, investment, activeItem.value, data[0].date);

  ctx.save();
  applyCamera(camera);
  drawGrid(bounds);
  drawCurve(points, visibleCount);
  drawLabels(labelData, bounds);

  ctx.save();
  ctx.shadowColor = '#5cff9d';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#5cff9d';
  ctx.beginPath();
  ctx.arc(activePoint.x, activePoint.y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(92,255,157,0.28)';
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(activePoint.x, activePoint.y);
  ctx.lineTo(activePoint.x, bounds.top + bounds.height);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  drawCanvasTicker(activeItem, screenPoint, width);
  drawStoryCard(activeItem, investment, progress, width, height, screenPoint, storyBeats);
  drawCanvasStats(activeItem, stats, width, height);

  updateText({ data, investment, startPrice, final, multiple, cagr, activeItem, activePoint: screenPoint });
}

function updateText({ data, investment, startPrice, final, multiple, cagr, activeItem, activePoint }) {
  const stats = getActiveStats(data, investment, activeItem);
  const activeMultiple = stats.activeMultiple;
  const activeCagr = stats.activeCagr;
  const maxDrawdown = stats.maxDrawdown;
  
  elements.heroFinalValue.textContent = formatCurrency(activeItem.value);
  elements.heroReturn.textContent = progress < 1
    ? `${activeMultiple.toFixed(1)} 倍 · 年化 ${(activeCagr * 100).toFixed(1)}%`
    : `${multiple.toFixed(1)} 倍 · 年化 ${(cagr * 100).toFixed(1)}%`;
  elements.titleMoney.textContent = formatMoneyInput(investment);
  elements.titleAsset.textContent = elements.assetName.value || '某只股票';
  elements.titleFinal.textContent = formatCurrency(activeItem.value);
  elements.statStartPrice.textContent = `${(maxDrawdown * 100).toFixed(1)}%`;
  elements.statEndPrice.textContent = activeItem.price.toFixed(3);
  elements.statMultiple.textContent = `${activeMultiple.toFixed(1)}x`;
  elements.statCagr.textContent = `${(activeCagr * 100).toFixed(1)}%`;
  elements.tickerDate.textContent = activeItem.date;
  elements.tickerValue.textContent = formatCurrency(activeItem.value);
  elements.tickerPrice.textContent = `价格 ${activeItem.price.toFixed(3)}`;

  const rect = elements.canvas.getBoundingClientRect();
  const scaleX = rect.width / elements.canvas.width;
  const scaleY = rect.height / elements.canvas.height;
  elements.tickerCard.style.left = `${activePoint.x * scaleX}px`;
  elements.tickerCard.style.top = `${activePoint.y * scaleY}px`;
}

function getActiveStats(data, investment, activeItem) {
  const activeMultiple = activeItem.value / investment;
  const activeYears = getYearSpan(data[0].date, activeItem.date, data.length);
  const activeCagr = activeYears > 0 ? Math.pow(activeMultiple, 1 / activeYears) - 1 : 0;
  let peakValue = data[0].value;
  let maxDrawdown = 0;
  for (const item of data) {
    if (dateToMonthIndex(item.date) > dateToMonthIndex(activeItem.date)) break;
    peakValue = Math.max(peakValue, item.value);
    maxDrawdown = Math.min(maxDrawdown, item.value / peakValue - 1);
  }
  return { activeMultiple, activeCagr, maxDrawdown };
}

function play() {
  cancelAnimationFrame(animationFrame);
  playStart = performance.now();
  const duration = defaultPlaybackDuration;
  function tick(now) {
    const elapsed = now - playStart;
    progress = Math.min(1, elapsed / duration);
    drawChart();
    if (progress < 1) animationFrame = requestAnimationFrame(tick);
  }
  animationFrame = requestAnimationFrame(tick);
}

function drawExportFrame(exportCtx, data, investment, activeItem, storyBeats, width, height) {
  exportCtx.save();
  exportCtx.drawImage(elements.canvas, 0, 0, elements.canvas.width, elements.canvas.height, 0, 0, width, height);
  const progressWidth = width - 116;
  exportCtx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRectFor(exportCtx, 58, height - 24, progressWidth, 10, 8);
  exportCtx.fill();
  const progressGradient = exportCtx.createLinearGradient(58, 0, 58 + progressWidth, 0);
  progressGradient.addColorStop(0, '#27e8ff');
  progressGradient.addColorStop(1, '#5cff9d');
  exportCtx.fillStyle = progressGradient;
  roundRectFor(exportCtx, 58, height - 24, progressWidth * progress, 10, 8);
  exportCtx.fill();
  exportCtx.restore();
}

function roundRectFor(targetCtx, x, y, width, height, radius) {
  const corner = Math.min(radius, width / 2, height / 2);
  targetCtx.beginPath();
  targetCtx.moveTo(x + corner, y);
  targetCtx.arcTo(x + width, y, x + width, y + height, corner);
  targetCtx.arcTo(x + width, y + height, x, y + height, corner);
  targetCtx.arcTo(x, y + height, x, y, corner);
  targetCtx.arcTo(x, y, x + width, y, corner);
  targetCtx.closePath();
}

function waitForNextFrame() {
  return new Promise(resolve => requestAnimationFrame(resolve));
}

function wait(ms) {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

function getVideoFormat() {
  const candidates = [
    { mimeType: 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/mp4;codecs="avc1.42E01E"', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/mp4;codecs="avc1.4D401E"', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/mp4;codecs="avc1.640028"', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/mp4;codecs=h264', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/mp4', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm', label: 'WebM' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm', label: 'WebM' },
    { mimeType: 'video/webm', extension: 'webm', label: 'WebM' }
  ];
  return candidates.find(candidate => MediaRecorder.isTypeSupported(candidate.mimeType));
}

async function downloadVideo() {
  if (!('MediaRecorder' in window)) {
    setDataStatus('当前浏览器不支持 MediaRecorder，建议使用 Chrome/Edge 下载视频。');
    return;
  }

  const button = document.querySelector('#downloadVideo');
  let recorder;
  let timeoutId;
  try {
    button.disabled = true;
    button.textContent = '准备录制...';
    setDataStatus('正在生成视频，请不要切换标签页...');

    const derived = getDerivedData();
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 1080;
    exportCanvas.height = 1920;
    const exportCtx = exportCanvas.getContext('2d', { alpha: false });
    const stream = exportCanvas.captureStream(0);
    const [videoTrack] = stream.getVideoTracks();
    const videoFormat = getVideoFormat();
    if (!videoFormat) throw new Error('当前浏览器不支持 MP4/WebM 录制，建议使用最新版 Chrome 或 Edge。');
    recorder = new MediaRecorder(stream, { mimeType: videoFormat.mimeType, videoBitsPerSecond: 6000000 });
    const chunks = [];
    recorder.ondataavailable = event => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    const finished = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = event => reject(event.error || new Error('录制失败'));
    });

    cancelAnimationFrame(animationFrame);
    recorder.start();
    const fps = 24;
    const totalFrames = Math.round(defaultPlaybackDuration / 1000 * fps);
    const holdFrames = Math.round(finalVideoHoldDuration / 1000 * fps);
    const recordingFrames = totalFrames + holdFrames;
    const frameDuration = 1000 / fps;
    button.textContent = '录制中 0%';

    timeoutId = window.setTimeout(() => {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
    }, defaultPlaybackDuration + finalVideoHoldDuration + 10000);

    for (let frame = 0; frame <= recordingFrames; frame += 1) {
      progress = Math.min(1, frame / totalFrames);
      drawChart();
      const curveProgress = progress < 1 ? smoothStep(progress) : 1;
      const activeIndex = Math.min(derived.data.length - 1, Math.max(1, Math.ceil(curveProgress * derived.data.length) - 1));
      const activeItem = derived.data[activeIndex];
      drawExportFrame(exportCtx, derived.data, derived.investment, activeItem, derived.storyBeats, exportCanvas.width, exportCanvas.height);
      if (videoTrack.requestFrame) videoTrack.requestFrame();
      if (frame % 12 === 0) {
        const percent = Math.round(frame / recordingFrames * 100);
        button.textContent = `录制中 ${percent}%`;
        setDataStatus(progress >= 1 ? `最终画面停留中：${percent}%` : `正在生成视频：${percent}%`);
        await waitForNextFrame();
      }
      await wait(frameDuration);
    }

    if (recorder.state !== 'inactive') recorder.stop();
    await finished;
    const blob = new Blob(chunks, { type: videoFormat.mimeType });
    if (blob.size === 0) throw new Error('视频数据为空');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${elements.assetName.value || 'stock'}-investment-video.${videoFormat.extension}`;
    link.click();
    URL.revokeObjectURL(url);
    const formatNote = videoFormat.extension === 'mp4' ? 'MP4 更适合直接上传抖音。' : '当前浏览器不支持直接录制 MP4，已回退为 WebM，可用剪映/格式工厂转 MP4 后上传抖音。';
    setDataStatus(`${videoFormat.label} 视频已生成并开始下载。${formatNote}`);
  } catch (error) {
    setDataStatus(`视频生成失败：${error.message}`);
  } finally {
    if (timeoutId) window.clearTimeout(timeoutId);
    progress = 1;
    drawChart();
    button.disabled = false;
    button.textContent = '下载视频（MP4优先）';
  }
}

function applyRows(nextRows) {
  rawRows = nextRows;
  applyStartYearFilter({ resetStartYear: true });
}

function applyStartYearFilter({ resetStartYear = false } = {}) {
  const firstYear = getYearValue(rawRows[0].date);
  if (resetStartYear) elements.startYear.value = firstYear || '';
  const selectedYear = Number(elements.startYear.value) || firstYear;
  const filteredRows = rawRows.filter(item => getYearValue(item.date) >= selectedYear);
  rows = filteredRows.length >= 2 ? filteredRows : rawRows;
  progress = 1;
  elements.csvInput.value = rowsToCsv(rows);
  drawChart();
}

function setDataStatus(message) {
  elements.dataStatus.textContent = message;
}

async function fetchSymbolData(symbol, displayName) {
  const normalizedSymbol = symbol.trim().toUpperCase();
  if (!normalizedSymbol) return;
  const fetchButton = document.querySelector('#fetchSymbol');

  setDataStatus(`正在拉取 ${normalizedSymbol} 的公开行情数据...`);
  if (fetchButton) {
    fetchButton.disabled = true;
    fetchButton.textContent = '拉取中...';
  }
  try {
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(normalizedSymbol)}?range=max&interval=1mo&events=history&includeAdjustedClose=true`;
    const text = await fetchTextWithCorsFallback(yahooUrl);
    const parsedRows = parseYahooChart(text);
    if (parsedRows.length < 2) throw new Error('没有解析到足够的历史价格');

    const matchedEpisode = episodeLibrary.find(item => item.symbol === normalizedSymbol);
    if (matchedEpisode) syncStockSelectBySymbol(normalizedSymbol);
    elements.symbolInput.value = normalizedSymbol;
    elements.assetName.value = displayName || matchedEpisode?.name || normalizedSymbol.toUpperCase();
    applyRows(parsedRows);
    setDataStatus(`已载入 ${normalizedSymbol}：${parsedRows[0].date} - ${parsedRows[parsedRows.length - 1].date}，共 ${parsedRows.length} 个月度点。`);
  } catch (error) {
    setDataStatus(`拉取 ${normalizedSymbol} 失败：${error.message}。请确认 Yahoo Finance 是否支持该代码；例如美股直接输入 SNDK，港股常见格式为 0700.HK。`);
    drawChart();
  } finally {
    if (fetchButton) {
      fetchButton.disabled = false;
      fetchButton.textContent = '拉取行情';
    }
  }
}

function renderEpisodeOptions() {
  elements.episodeSelect.innerHTML = episodeLibrary.map(item => (
    `<option value="${item.episode - 1}">第 ${String(item.episode).padStart(3, '0')} 期 · ${item.symbol} · ${item.name}</option>`
  )).join('');
  elements.episodeSelect.value = String(currentEpisodeIndex);
}

function renderStockNameOptions() {
  elements.stockNameSelect.innerHTML = episodeLibrary.map(item => (
    `<option value="${item.episode - 1}" data-symbol="${item.symbol}" data-name="${item.name}">${item.name} · ${item.symbol}</option>`
  )).join('');
  elements.stockNameSelect.value = String(currentEpisodeIndex);
}

function syncSelectedStock(index) {
  const normalizedIndex = (index + episodeLibrary.length) % episodeLibrary.length;
  currentEpisodeIndex = normalizedIndex;
  const episode = getCurrentEpisode();
  elements.episodeSelect.value = String(normalizedIndex);
  elements.stockNameSelect.value = String(normalizedIndex);
  elements.symbolInput.value = episode.symbol;
  elements.assetName.value = episode.name;
  return episode;
}

function syncStockSelectBySymbol(symbol) {
  const normalizedSymbol = symbol.trim().toUpperCase();
  const index = episodeLibrary.findIndex(item => item.symbol === normalizedSymbol);
  if (index < 0) return;
  currentEpisodeIndex = index;
  elements.episodeSelect.value = String(index);
  elements.stockNameSelect.value = String(index);
}

function loadEpisode(index) {
  const episode = syncSelectedStock(index);
  fetchSymbolData(episode.symbol, episode.name);
}

function generateSyntheticRows() {
  const startYear = Number(elements.startYear.value) || new Date().getFullYear() - 20;
  return generateSyntheticRowsFromYear(startYear);
}

function generateSyntheticRowsFromYear(startYear) {
  const currentYear = new Date().getFullYear();
  const count = Math.max(3, currentYear - startYear + 1);
  let price = 1;
  return Array.from({ length: count }, (_, index) => {
    const momentum = 1 + index / count * 0.48;
    const wave = 1 + Math.sin(index * 1.37) * 0.18 + Math.cos(index * 0.61) * 0.08;
    price *= Math.max(0.64, momentum * wave);
    return { date: String(startYear + index), price: Number(price.toFixed(3)) };
  });
}

function exportImage() {
  const link = document.createElement('a');
  link.download = `${elements.assetName.value || 'stock'}-curve.png`;
  link.href = elements.canvas.toDataURL('image/png');
  link.click();
}

document.querySelector('#loadPreset').addEventListener('click', () => applyStartYearFilter({ resetStartYear: true }));
document.querySelector('#applyCsv').addEventListener('click', () => applyRows(parseCsv(elements.csvInput.value)));
document.querySelector('#generateSynthetic').addEventListener('click', () => applyRows(generateSyntheticRows()));
document.querySelector('#exportButton').addEventListener('click', exportImage);
document.querySelector('#downloadVideo').addEventListener('click', downloadVideo);
document.querySelector('#fetchSymbol').addEventListener('click', () => fetchSymbolData(elements.symbolInput.value));
elements.symbolInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') fetchSymbolData(elements.symbolInput.value);
});
elements.symbolInput.addEventListener('input', () => {
  elements.symbolInput.value = elements.symbolInput.value.trim().toUpperCase();
});
document.querySelector('#prevEpisode').addEventListener('click', () => loadEpisode(currentEpisodeIndex - 1));
document.querySelector('#nextEpisode').addEventListener('click', () => loadEpisode(currentEpisodeIndex + 1));
document.querySelector('#randomEpisode').addEventListener('click', () => loadEpisode(Math.floor(Math.random() * episodeLibrary.length)));
elements.episodeSelect.addEventListener('change', () => loadEpisode(Number(elements.episodeSelect.value)));
elements.stockNameSelect.addEventListener('change', () => loadEpisode(Number(elements.stockNameSelect.value)));
document.querySelectorAll('[data-symbol]').forEach(button => {
  button.addEventListener('click', () => {
    elements.symbolInput.value = button.dataset.symbol;
    syncStockSelectBySymbol(button.dataset.symbol);
    fetchSymbolData(button.dataset.symbol, button.dataset.name);
  });
});
elements.playButton.addEventListener('click', play);
elements.startYear.addEventListener('input', () => applyStartYearFilter());
['assetName', 'initialInvestment'].forEach(key => elements[key].addEventListener('input', drawChart));
window.addEventListener('resize', drawChart);

renderEpisodeOptions();
renderStockNameOptions();
loadEpisode(0);
