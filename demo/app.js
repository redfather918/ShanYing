let currentVendor = vendors[0];
let messages = [];
let tickets = [...initialTickets];
let alerts = [...initialAlerts];
let stats = JSON.parse(JSON.stringify(initialStats));
let chartCategory = null;
let chartTrend = null;
let pendingImageData = null;

const chatEl = document.getElementById('chat-messages');
const inputEl = document.getElementById('message-input');
const vendorSelect = document.getElementById('vendor-select');
const crmCard = document.getElementById('crm-card');
const erpCard = document.getElementById('erp-card');
const insightCard = document.getElementById('insight-card');

function init() {
  vendors.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = `${v.name} (${v.phone})`;
    vendorSelect.appendChild(opt);
  });
  vendorSelect.addEventListener('change', e => {
    currentVendor = vendors.find(v => v.id === e.target.value);
    resetChat();
  });

  document.getElementById('nav-chat').addEventListener('click', () => switchView('chat'));
  document.getElementById('nav-dashboard').addEventListener('click', () => switchView('dashboard'));
  document.getElementById('nav-tickets').addEventListener('click', () => switchView('tickets'));

  document.getElementById('btn-send').addEventListener('click', sendText);
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendText();
    }
  });

  const imageInput = document.getElementById('image-input');
  document.getElementById('btn-image').addEventListener('click', () => imageInput.click());
  imageInput.addEventListener('change', handleImageSelect);

  document.getElementById('btn-voice').addEventListener('click', sendVoice);
  document.getElementById('manual-transfer').addEventListener('click', manualTransfer);

  resetChat();
  renderCRM();
  renderERP();
  renderTickets();
  renderAlerts();
  updateDashboard();
}

function switchView(view) {
  document.querySelectorAll('section[id^="view-"]').forEach(el => el.classList.add('hidden'));
  document.getElementById(`view-${view}`).classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.getElementById(`nav-${view}`).classList.add('active');

  const titles = { chat: '摊贩对话', dashboard: '运营看板', tickets: '人工工单' };
  document.getElementById('page-title').textContent = titles[view];

  if (view === 'dashboard') {
    setTimeout(updateDashboard, 50);
  }
}

function resetChat() {
  messages = [];
  chatEl.innerHTML = '';
  pendingImageData = null;
  renderCRM();
  renderERP();
  clearInsights();
  addSystemMessage(`已切换至 ${currentVendor.name}，开始模拟 WhatsApp 售后对话。`);
  setTimeout(() => {
    addAIMessage(`您好，${currentVendor.name}！我是您的售后助手，请问今天有什么可以帮您？您可以发送文字、图片或语音。`);
  }, 400);
}

function renderCRM() {
  crmCard.innerHTML = `
    <div class="data-card-line"><span>客户编号</span><span>${currentVendor.customerNo}</span></div>
    <div class="data-card-line"><span>店铺名称</span><span>${currentVendor.store}</span></div>
    <div class="data-card-line"><span>手机号</span><span>${currentVendor.phone}</span></div>
    <div class="data-card-line"><span>合作等级</span><span>${currentVendor.level}</span></div>
    <div class="data-card-line"><span>历史记录</span><span>${currentVendor.history}</span></div>
  `;
}

function renderERP() {
  const o = currentVendor.order;
  erpCard.innerHTML = `
    <div class="data-card-line"><span>订单号</span><span>${o.orderNo}</span></div>
    <div class="data-card-line"><span>货品明细</span><span>${o.items}</span></div>
    <div class="data-card-line"><span>计划/实出</span><span>${o.planQty} / ${o.actualQty}</span></div>
    <div class="data-card-line"><span>发货时间</span><span>${o.shipDate}</span></div>
    <div class="data-card-line"><span>物流单号</span><span>${o.trackingNo}</span></div>
    <div class="data-card-line"><span>配送状态</span><span>${o.status}</span></div>
    <div class="data-card-line"><span>预计到达</span><span>${o.eta}</span></div>
    <div class="data-card-line"><span>批次号</span><span>${o.batch}</span></div>
  `;
}

function clearInsights() {
  insightCard.innerHTML = '<p class="text-slate-400">暂无识别结果</p>';
}

function updateInsights(category, intent) {
  insightCard.innerHTML = `
    <div class="data-card-line"><span>意图识别</span><span>${intent || '-'}</span></div>
    <div class="data-card-line"><span>问题分类</span><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 text-xs">${category}</span></div>
    <div class="data-card-line"><span>处理状态</span><span>AI 自动处理</span></div>
  `;
}

function addMessage(role, content, options = {}) {
  const div = document.createElement('div');
  div.className = `message ${role} rounded-2xl px-4 py-2.5 text-sm leading-relaxed`;

  if (options.image) {
    const img = document.createElement('img');
    img.src = options.image;
    img.alt = '用户上传图片';
    img.className = 'mb-2';
    div.appendChild(img);
  }
  if (content) {
    const text = document.createElement('div');
    text.innerHTML = content;
    div.appendChild(text);
  }

  const time = document.createElement('div');
  time.className = 'text-[10px] text-slate-400 mt-1 text-right';
  time.textContent = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  div.appendChild(time);

  const wrapper = document.createElement('div');
  wrapper.className = 'flex flex-col';
  wrapper.style.alignItems = role === 'user' ? 'flex-end' : 'flex-start';
  wrapper.appendChild(div);

  chatEl.appendChild(wrapper);
  scrollToBottom();
}

function addSystemMessage(text) {
  addMessage('system', text);
}

function addUserMessage(text, imageData) {
  addMessage('user', text, { image: imageData });
}

function addAIMessage(text) {
  addMessage('ai', text);
}

function scrollToBottom() {
  chatEl.scrollTop = chatEl.scrollHeight;
}

function sendText() {
  const text = inputEl.value.trim();
  if (!text && !pendingImageData) return;
  addUserMessage(text || '[图片]', pendingImageData);
  inputEl.value = '';
  const img = pendingImageData;
  pendingImageData = null;
  processMessage(text, img);
}

function handleImageSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    pendingImageData = ev.target.result;
    addUserMessage('[图片]', pendingImageData);
    processMessage('', pendingImageData);
    pendingImageData = null;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function sendVoice() {
  addMessage('user', '<div class="flex items-center gap-2">🎤 语音消息（3 秒）</div>');
  setTyping(true, '正在转写语音...');
  setTimeout(() => {
    setTyping(false);
    const sampleTexts = ['我的货怎么还没到啊', '这次少了两箱鸡腿', '鸡腿变质了，你们看'];
    const text = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
    addSystemMessage(`语音转写结果："${text}"`);
    processMessage(text, null);
  }, 1500);
}

function manualTransfer() {
  addSystemMessage('用户请求转接人工客服。');
  createTicket('人工转接', '用户主动要求人工处理');
  addAIMessage('已为您转接人工客服，请稍候，客服专员将很快接手您的问题。');
  updateStats(false, true);
}

function setTyping(show, label = 'AI 正在处理...') {
  const el = document.getElementById('typing-indicator');
  el.querySelector('span').innerHTML = `<span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></span>${label}`;
  el.classList.toggle('hidden', !show);
  scrollToBottom();
}

function classifyMessage(text, imageData) {
  const t = text.toLowerCase();
  if (imageData && !text) return { category: '质量瑕疵', intent: '图片反馈质量问题' };
  if (imageData && /坏|破|变质|瑕疵|烂|发霉/.test(t)) return { category: '质量瑕疵', intent: '图片+文字反馈质量问题' };
  for (const [cat, keys] of Object.entries(categoryKeywords)) {
    if (keys.some(k => t.includes(k))) return { category: cat, intent: '用户反馈/咨询' };
  }
  return { category: '未知', intent: '无法识别' };
}

function processMessage(text, imageData) {
  const { category, intent } = classifyMessage(text || '', imageData);
  updateInsights(category, intent);

  setTyping(true, '正在识别意图...');

  setTimeout(() => setTyping(true, '正在查询 CRM/ERP...'), 900);
  setTimeout(() => {
    setTyping(false);
    if (category === '未知') {
      createTicket('未知问题', text);
      addAIMessage('抱歉，我没能完全理解您的问题，已为您转接人工客服，稍后会有专员跟进。');
      updateStats(false, true);
      return;
    }

    const reply = generateReply(category, text, imageData, currentVendor);
    addAIMessage(reply);
    updateStats(true, false);

    if (category === '数量异常' || category === '质量瑕疵') {
      maybeCreateAlert(category, currentVendor);
    }
  }, 1800);
}

function generateReply(category, text, imageData, vendor) {
  const o = vendor.order;
  switch (category) {
    case '未收到货':
      if (o.status === '待发货') {
        return `您的订单 <b>${o.orderNo}</b> 尚未发货，预计将于 <b>${o.eta}</b> 发出，我们会优先安排。`;
      }
      if (o.status === '配送中') {
        return `您的订单 <b>${o.orderNo}</b> 已于 <b>${o.shipDate}</b> 发货，当前 <b>配送中</b>，预计 <b>${o.eta}</b> 到达。物流单号：<b>${o.trackingNo}</b>，请留意配送员电话。`;
      }
      return `您的订单 <b>${o.orderNo}</b> 显示已签收，请确认是否由店员代收。如未收到，请提供现场照片，我们立即核实。`;

    case '数量异常': {
      const diff = o.planQty - o.actualQty;
      if (diff > 0) {
        return `经核对，订单 <b>${o.orderNo}</b> 计划出库 <b>${o.planQty}</b> 件，实际出库 <b>${o.actualQty}</b> 件，差异 <b>${diff}</b> 件。已为您登记补发/补差，售后专员将在 2 小时内确认具体方案。`;
      }
      return `请告知具体少了哪些货品及数量，我会立即核对 ERP 出库记录并为您处理。`;
    }

    case '质量瑕疵': {
      const imgPart = imageData ? '已识别图片中的异常，' : '';
      return `${imgPart}您的售后问题已登记，问题类型：<b>质量瑕疵</b>，关联订单 <b>${o.orderNo}</b>。品控审核时效约 <b>2 小时</b>，审核通过后将安排赔付或退换，请保持手机畅通。`;
    }

    case '订单/物流咨询':
      return `订单 <b>${o.orderNo}</b> 当前状态：<b>${o.status}</b>，发货时间 <b>${o.shipDate}</b>，预计到达 <b>${o.eta}</b>，物流单号 <b>${o.trackingNo}</b>。如需修改配送时间或地址，请告诉我。`;

    default:
      return '已收到您的反馈，正在为您处理。';
  }
}

function createTicket(category, desc) {
  const id = `TK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(tickets.length + 1).padStart(3, '0')}`;
  tickets.unshift({
    id,
    vendor: currentVendor.name,
    category,
    order: currentVendor.order.orderNo,
    status: '待处理',
    time: new Date().toLocaleString('zh-CN', { hour12: false })
  });
  renderTickets();
  showToast(`已生成人工工单：${id}`);
}

function maybeCreateAlert(category, vendor) {
  const typeMap = {
    '数量异常': '多名摊贩反馈数量不符',
    '质量瑕疵': '同一批次质量瑕疵'
  };
  const type = typeMap[category];
  if (!alerts.some(a => a.type === type && a.status !== '已关闭')) {
    alerts.unshift({
      type,
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      scope: `批次 ${vendor.order.batch}，已涉及 1+ 摊贩`,
      status: '待跟进'
    });
    renderAlerts();
    showToast(`触发异常预警：${type}`);
  }
}

function updateStats(resolved, human) {
  stats.total += 1;
  if (resolved) stats.aiResolved += 1;
  if (human) stats.pending += 1;
  updateDashboard();
}

function renderTickets() {
  const tbody = document.getElementById('tickets-table');
  tbody.innerHTML = tickets.map(t => `
    <tr class="border-b border-slate-50 hover:bg-slate-50">
      <td class="px-4 py-3 font-medium">${t.id}</td>
      <td class="px-4 py-3">${t.vendor}</td>
      <td class="px-4 py-3">${t.category}</td>
      <td class="px-4 py-3">${t.order}</td>
      <td class="px-4 py-3"><span class="px-2 py-0.5 rounded text-xs ${statusStyle(t.status)}">${t.status}</span></td>
      <td class="px-4 py-3 text-slate-500">${t.time}</td>
    </tr>
  `).join('');
}

function renderAlerts() {
  const tbody = document.getElementById('alerts-table');
  tbody.innerHTML = alerts.map(a => `
    <tr class="border-b border-slate-50 hover:bg-slate-50">
      <td class="px-4 py-3 font-medium">${a.type}</td>
      <td class="px-4 py-3 text-slate-500">${a.time}</td>
      <td class="px-4 py-3">${a.scope}</td>
      <td class="px-4 py-3"><span class="px-2 py-0.5 rounded text-xs ${statusStyle(a.status)}">${a.status}</span></td>
    </tr>
  `).join('');
}

function statusStyle(status) {
  if (status === '待处理' || status === '待跟进') return 'bg-amber-100 text-amber-700';
  if (status === '处理中') return 'bg-blue-100 text-blue-700';
  if (status === '已标记') return 'bg-purple-100 text-purple-700';
  return 'bg-emerald-100 text-emerald-700';
}

function updateDashboard() {
  document.getElementById('kpi-total').textContent = stats.total;
  document.getElementById('kpi-ai-rate').textContent = Math.round((stats.aiResolved / Math.max(1, stats.total)) * 100) + '%';
  document.getElementById('kpi-pending').textContent = stats.pending;
  document.getElementById('kpi-alerts').textContent = alerts.length;

  const ctxCat = document.getElementById('chart-category');
  const ctxTrend = document.getElementById('chart-trend');
  if (!ctxCat || !ctxTrend) return;

  if (chartCategory) chartCategory.destroy();
  chartCategory = new Chart(ctxCat, {
    type: 'doughnut',
    data: {
      labels: Object.keys(stats.category),
      datasets: [{
        data: Object.values(stats.category),
        backgroundColor: ['#34d399', '#fbbf24', '#f87171', '#60a5fa']
      }]
    },
    options: { responsive: true, plugins: { legend: { position: 'right' } } }
  });

  if (chartTrend) chartTrend.destroy();
  chartTrend = new Chart(ctxTrend, {
    type: 'line',
    data: {
      labels: ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'D-1', '今天'],
      datasets: [{
        label: '反馈量',
        data: stats.trend,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.3
      }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
  });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}

init();
