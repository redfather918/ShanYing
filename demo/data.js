const vendors = [
  {
    id: 'v001',
    name: '老王生鲜摊',
    phone: '+86-138-0000-1234',
    store: '老王生鲜摊（朝阳市场）',
    level: 'A 级合作',
    customerNo: 'CK-2023-001',
    history: '近 30 天反馈 3 次，均自动解决',
    order: {
      orderNo: 'SO-20260725-001',
      items: '鸡腿 10 箱、猪肋排 5 箱、青菜 8 箱',
      planQty: 23,
      actualQty: 23,
      shipDate: '2026-07-25',
      trackingNo: 'LX-20260725-BJ-8892',
      status: '配送中',
      eta: '2026-07-28',
      batch: 'B-20260725-A'
    }
  },
  {
    id: 'v002',
    name: '张记卤味',
    phone: '+86-139-1111-5678',
    store: '张记卤味（东直门店）',
    level: 'B 级合作',
    customerNo: 'CK-2023-056',
    history: '近 30 天反馈 1 次',
    order: {
      orderNo: 'SO-20260724-018',
      items: '鸭脖 6 箱、鸭翅 4 箱、卤料 2 包',
      planQty: 12,
      actualQty: 10,
      shipDate: '2026-07-24',
      trackingNo: 'LX-20260724-BJ-1023',
      status: '已签收',
      eta: '2026-07-26',
      batch: 'B-20260724-B'
    }
  },
  {
    id: 'v003',
    name: '李姐早点铺',
    phone: '+86-137-2222-9999',
    store: '李姐早点铺（西单店）',
    level: 'A 级合作',
    customerNo: 'CK-2023-112',
    history: '近 30 天反馈 5 次，2 次转人工',
    order: {
      orderNo: 'SO-20260726-007',
      items: '速冻包子 15 袋、豆浆粉 3 箱',
      planQty: 18,
      actualQty: 18,
      shipDate: '2026-07-26',
      trackingNo: 'LX-20260726-BJ-3301',
      status: '待发货',
      eta: '2026-07-29',
      batch: 'B-20260726-C'
    }
  }
];

const categoryKeywords = {
  '未收到货': ['没收到', '还没到', '未收到', '货在哪', '怎么还没到', '没有收到'],
  '数量异常': ['少了', '数量不对', '缺', '多', '不够', '漏发', '多发', '差'],
  '质量瑕疵': ['坏了', '破损', '变质', '异味', '烂', '发霉', '不新鲜', '瑕疵'],
  '订单/物流咨询': ['什么时候发货', '发货', '物流', '订单', '到哪了', '配送', '查询']
};

const initialStats = {
  total: 127,
  aiResolved: 108,
  pending: 5,
  alerts: 3,
  category: { '未收到货': 32, '数量异常': 28, '质量瑕疵': 41, '订单/物流咨询': 26 },
  trend: [12, 18, 15, 22, 19, 24, 17]
};

const initialAlerts = [
  { type: '同一批次质量瑕疵', time: '2026-07-27 09:12', scope: '批次 B-20260725-A，3 家摊贩', status: '处理中' },
  { type: '多名摊贩数量不符', time: '2026-07-26 16:45', scope: '批次 B-20260724-B，5 家摊贩', status: '待跟进' },
  { type: '高频投诉摊贩', time: '2026-07-25 11:30', scope: '李姐早点铺（近 7 天 4 次）', status: '已标记' }
];

const initialTickets = [
  { id: 'TK-20260727-001', vendor: '李姐早点铺', category: '质量纠纷', order: 'SO-20260726-007', status: '待处理', time: '2026-07-27 08:30' },
  { id: 'TK-20260726-003', vendor: '张记卤味', category: '数量异常', order: 'SO-20260724-018', status: '处理中', time: '2026-07-26 14:20' }
];
