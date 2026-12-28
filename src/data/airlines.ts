import type { Airline } from '../types/flight';

export const AIRLINES: Airline[] = [
  // 中国大陆主要航司
  { code: 'CA', name: '中国国航', nameEn: 'Air China', color: '#E11D48', country: '中国', alliance: '星空联盟', aliases: ['国航', '中国国际航空'] },
  { code: 'MU', name: '东方航空', nameEn: 'China Eastern', color: '#DC2626', country: '中国', alliance: '天合联盟', aliases: ['东航', '中国东方航空'] },
  { code: 'CZ', name: '南方航空', nameEn: 'China Southern', color: '#0284C7', country: '中国', aliases: ['南航', '中国南方航空'] },
  { code: 'HU', name: '海南航空', nameEn: 'Hainan Airlines', color: '#D97706', country: '中国', aliases: ['海航'] },
  { code: 'ZH', name: '深圳航空', nameEn: 'Shenzhen Airlines', color: '#EF4444', country: '中国', alliance: '星空联盟', aliases: ['深航'] },
  { code: 'MF', name: '厦门航空', nameEn: 'XiamenAir', color: '#2563EB', country: '中国', alliance: '天合联盟', aliases: ['厦航'] },
  { code: '3U', name: '四川航空', nameEn: 'Sichuan Airlines', color: '#B91C1C', country: '中国', aliases: ['川航'] },
  { code: 'FM', name: '上海航空', nameEn: 'Shanghai Airlines', color: '#E11D48', country: '中国', alliance: '天合联盟', aliases: ['上航'] },
  { code: 'SC', name: '山东航空', nameEn: 'Shandong Airlines', color: '#1D4ED8', country: '中国', aliases: ['山航'] },
  { code: 'HO', name: '吉祥航空', nameEn: 'Juneyao Air', color: '#9D174D', country: '中国', alliance: '星空联盟', aliases: ['奶航', '吉祥'] },
  { code: '9C', name: '春秋航空', nameEn: 'Spring Airlines', color: '#16A34A', country: '中国', alliance: '低成本航司', aliases: ['春秋'] },
  { code: 'GS', name: '天津航空', nameEn: 'Tianjin Airlines', color: '#EA580C', country: '中国', aliases: ['天航'] },
  { code: 'KN', name: '中国联合航空', nameEn: 'China United Airlines', color: '#B45309', country: '中国', alliance: '低成本航司', aliases: ['联航', '中联航'] },
  { code: 'EU', name: '成都航空', nameEn: 'Chengdu Airlines', color: '#E11D48', country: '中国', aliases: ['成航'] },
  { code: 'GJ', name: '长龙航空', nameEn: 'Loong Air', color: '#1D4ED8', country: '中国', aliases: ['长龙'] },
  { code: 'JD', name: '首都航空', nameEn: 'Beijing Capital Airlines', color: '#DC2626', country: '中国', aliases: ['首航'] },
  { code: 'PN', name: '西部航空', nameEn: 'West Air', color: '#EA580C', country: '中国', alliance: '低成本航司', aliases: ['西航'] },
  { code: '8L', name: '祥鹏航空', nameEn: 'Lucky Air', color: '#F97316', country: '中国', alliance: '低成本航司', aliases: ['祥鹏'] },
  { code: 'G5', name: '华夏航空', nameEn: 'China Express', color: '#15803D', country: '中国', aliases: ['华夏'] },
  { code: 'TV', name: '西藏航空', nameEn: 'Tibet Airlines', color: '#B91C1C', country: '中国', aliases: ['藏航'] },
  { code: 'NS', name: '河北航空', nameEn: 'Hebei Airlines', color: '#0369A1', country: '中国', aliases: ['冀航'] },
  { code: 'KY', name: '昆明航空', nameEn: 'Kunming Airlines', color: '#CA8A04', country: '中国', aliases: ['昆航'] },
  { code: 'AQ', name: '九元航空', nameEn: '9 Air', color: '#F59E0B', country: '中国', alliance: '低成本航司', aliases: ['九元'] },
  { code: 'QW', name: '青岛航空', nameEn: 'Qingdao Airlines', color: '#0284C7', country: '中国', aliases: ['青航'] },
  { code: 'FU', name: '福州航空', nameEn: 'Fuzhou Airlines', color: '#DC2626', country: '中国', aliases: ['福航'] },
  { code: 'GX', name: '北部湾航空', nameEn: 'GX Airlines', color: '#EA580C', country: '中国' },
  { code: 'UQ', name: '乌鲁木齐航空', nameEn: 'Urumqi Air', color: '#F97316', country: '中国' },
  { code: 'DR', name: '瑞丽航空', nameEn: 'Ruili Airlines', color: '#0891B2', country: '中国' },
  { code: 'DZ', name: '东海航空', nameEn: 'Donghai Airlines', color: '#0284C7', country: '中国' },
  { code: 'BK', name: '奥凯航空', nameEn: 'Okay Airways', color: '#EA580C', country: '中国' },
  { code: 'RY', name: '江西航空', nameEn: 'Jiangxi Air', color: '#0EA5E9', country: '中国' },

  // 港澳台航司
  { code: 'CX', name: '国泰航空', nameEn: 'Cathay Pacific', color: '#0D9488', country: '中国香港', alliance: '寰宇一家', aliases: ['国泰'] },
  { code: 'HX', name: '香港航空', nameEn: 'Hong Kong Airlines', color: '#BE123C', country: '中国香港', aliases: ['港航'] },
  { code: 'UO', name: '香港快运', nameEn: 'HK Express', color: '#7C3AED', country: '中国香港', alliance: '低成本航司' },
  { code: 'NX', name: '澳门航空', nameEn: 'Air Macau', color: '#1D4ED8', country: '中国澳门', aliases: ['澳航(澳门)'] },
  { code: 'CI', name: '中华航空', nameEn: 'China Airlines', color: '#EC4899', country: '中国台湾', alliance: '天合联盟', aliases: ['华航'] },
  { code: 'BR', name: '长荣航空', nameEn: 'EVA Air', color: '#15803D', country: '中国台湾', alliance: '星空联盟', aliases: ['长荣'] },
  { code: 'JX', name: '星宇航空', nameEn: 'STARLUX Airlines', color: '#B45309', country: '中国台湾', aliases: ['星宇'] },

  // 东南亚 & 大洋洲
  { code: 'VZ', name: '越捷航空', nameEn: 'Thai VietJet Air', color: '#EA580C', country: '泰国/越南', alliance: '低成本航司', aliases: ['泰越捷航空', '越捷'] },
  { code: 'VJ', name: '越捷航空', nameEn: 'VietJet Air', color: '#EA580C', country: '越南', alliance: '低成本航司', aliases: ['越捷'] },
  { code: 'MH', name: '马来西亚航空', nameEn: 'Malaysia Airlines', color: '#2563EB', country: '马来西亚', alliance: '寰宇一家', aliases: ['马航'] },
  { code: 'AK', name: '亚洲航空', nameEn: 'AirAsia', color: '#DC2626', country: '马来西亚', alliance: '低成本航司', aliases: ['亚航'] },
  { code: 'D7', name: '亚航长途', nameEn: 'AirAsia X', color: '#DC2626', country: '马来西亚', alliance: '低成本航司', aliases: ['亚航X'] },
  { code: 'FD', name: '泰国亚洲航空', nameEn: 'Thai AirAsia', color: '#DC2626', country: '泰国', alliance: '低成本航司', aliases: ['泰亚航'] },
  { code: 'TG', name: '泰国国际航空', nameEn: 'Thai Airways', color: '#7E22CE', country: '泰国', alliance: '星空联盟', aliases: ['泰航'] },
  { code: 'PG', name: '曼谷航空', nameEn: 'Bangkok Airways', color: '#0284C7', country: '泰国' },
  { code: 'SL', name: '泰国狮子航空', nameEn: 'Thai Lion Air', color: '#DC2626', country: '泰国', alliance: '低成本航司', aliases: ['泰狮航'] },
  { code: 'SQ', name: '新加坡航空', nameEn: 'Singapore Airlines', color: '#D97706', country: '新加坡', alliance: '星空联盟', aliases: ['新航'] },
  { code: 'TR', name: '酷航', nameEn: 'Scoot', color: '#EAB308', country: '新加坡', alliance: '低成本航司' },
  { code: 'QF', name: '澳洲航空', nameEn: 'Qantas', color: '#E11D48', country: '澳大利亚', alliance: '寰宇一家', aliases: ['澳航', '昆达士'] },
  { code: 'VA', name: '维珍澳洲航空', nameEn: 'Virgin Australia', color: '#DC2626', country: '澳大利亚', aliases: ['维珍澳洲'] },
  { code: 'JQ', name: '捷星航空', nameEn: 'Jetstar', color: '#F97316', country: '澳大利亚', alliance: '低成本航司', aliases: ['捷星'] },
  { code: 'NZ', name: '新西兰航空', nameEn: 'Air New Zealand', color: '#14B8A6', country: '新西兰', alliance: '星空联盟' },
  { code: 'VN', name: '越南航空', nameEn: 'Vietnam Airlines', color: '#0E7490', country: '越南', alliance: '天合联盟', aliases: ['越航'] },
  { code: 'GA', name: '印尼鹰航', nameEn: 'Garuda Indonesia', color: '#0284C7', country: '印度尼西亚', alliance: '天合联盟' },
  { code: 'PR', name: '菲律宾航空', nameEn: 'Philippine Airlines', color: '#1D4ED8', country: '菲律宾' },

  // 日韩
  { code: 'JL', name: '日本航空', nameEn: 'Japan Airlines', color: '#DC2626', country: '日本', alliance: '寰宇一家', aliases: ['日航'] },
  { code: 'NH', name: '全日空', nameEn: 'All Nippon Airways', color: '#1D4ED8', country: '日本', alliance: '星空联盟', aliases: ['ANA'] },
  { code: 'MM', name: '乐桃航空', nameEn: 'Peach Aviation', color: '#DB2777', country: '日本', alliance: '低成本航司', aliases: ['乐桃'] },
  { code: 'IJ', name: '春秋航空日本', nameEn: 'Spring Japan', color: '#16A34A', country: '日本', alliance: '低成本航司', aliases: ['春秋日本', '春秋航空'] },
  { code: 'KE', name: '大韩航空', nameEn: 'Korean Air', color: '#0EA5E9', country: '韩国', alliance: '天合联盟', aliases: ['大韩'] },
  { code: 'OZ', name: '韩亚航空', nameEn: 'Asiana Airlines', color: '#B91C1C', country: '韩国', alliance: '星空联盟', aliases: ['韩亚'] },
  { code: '7C', name: '济州航空', nameEn: 'Jeju Air', color: '#F97316', country: '韩国', alliance: '低成本航司' },

  // 中东 & 欧美
  { code: 'EK', name: '阿联酋航空', nameEn: 'Emirates', color: '#DC2626', country: '阿联酋', aliases: ['阿航'] },
  { code: 'QR', name: '卡塔尔航空', nameEn: 'Qatar Airways', color: '#881337', country: '卡塔尔', alliance: '寰宇一家', aliases: ['卡航'] },
  { code: 'EY', name: '阿提哈德航空', nameEn: 'Etihad Airways', color: '#CA8A04', country: '阿联酋' },
  { code: 'TK', name: '土耳其航空', nameEn: 'Turkish Airlines', color: '#DC2626', country: '土耳其', alliance: '星空联盟', aliases: ['土航'] },
  { code: 'LH', name: '汉莎航空', nameEn: 'Lufthansa', color: '#1E3A8A', country: '德国', alliance: '星空联盟', aliases: ['汉莎'] },
  { code: 'AF', name: '法国航空', nameEn: 'Air France', color: '#1D4ED8', country: '法国', alliance: '天合联盟', aliases: ['法航'] },
  { code: 'KL', name: '荷兰皇家航空', nameEn: 'KLM', color: '#0EA5E9', country: '荷兰', alliance: '天合联盟', aliases: ['荷航'] },
  { code: 'BA', name: '英国航空', nameEn: 'British Airways', color: '#1E40AF', country: '英国', alliance: '寰宇一家', aliases: ['英航'] },
  { code: 'LX', name: '瑞士国际航空', nameEn: 'SWISS', color: '#DC2626', country: '瑞士', alliance: '星空联盟', aliases: ['瑞航'] },
  { code: 'AY', name: '芬兰航空', nameEn: 'Finnair', color: '#1E3A8A', country: '芬兰', alliance: '寰宇一家', aliases: ['芬航'] },
  { code: 'SK', name: '北欧航空', nameEn: 'SAS', color: '#1D4ED8', country: '北欧', alliance: '天合联盟' },
  { code: 'IB', name: '伊比利亚航空', nameEn: 'Iberia', color: '#DC2626', country: '西班牙', alliance: '寰宇一家' },
  { code: 'AZ', name: 'ITA 航空', nameEn: 'ITA Airways', color: '#0284C7', country: '意大利', alliance: '天合联盟' },
  { code: 'UA', name: '美国联合航空', nameEn: 'United Airlines', color: '#2563EB', country: '美国', alliance: '星空联盟', aliases: ['美联航'] },
  { code: 'AA', name: '美国航空', nameEn: 'American Airlines', color: '#0284C7', country: '美国', alliance: '寰宇一家', aliases: ['美航'] },
  { code: 'DL', name: '达美航空', nameEn: 'Delta Air Lines', color: '#1E3A8A', country: '美国', alliance: '天合联盟', aliases: ['达美'] },
  { code: 'AC', name: '加拿大航空', nameEn: 'Air Canada', color: '#DC2626', country: '加拿大', alliance: '星空联盟', aliases: ['加航'] },
];

export const AIRLINE_MAP: Record<string, Airline> = Object.fromEntries(
  AIRLINES.map((a) => [a.code, a])
);

export function extractAirlineCodeFromFlightNumber(flightNumber: string): string {
  const cleaned = flightNumber.trim().toUpperCase().replace(/\s+/g, '');
  const match = cleaned.match(/^([A-Z0-9]{2})\d+/);
  return match ? match[1] : '';
}

export function resolveAirline(code?: string, fallbackName?: string): Airline {
  const normCode = (code ?? '').trim().toUpperCase();
  if (normCode && AIRLINE_MAP[normCode]) {
    return AIRLINE_MAP[normCode];
  }

  if (fallbackName) {
    const q = fallbackName.trim().toLowerCase();
    const matched = AIRLINES.find(
      (a) =>
        a.name.toLowerCase() === q ||
        a.nameEn.toLowerCase() === q ||
        (a.aliases ?? []).some((al) => al.toLowerCase() === q)
    );
    if (matched) return matched;
  }

  return {
    code: normCode || 'XX',
    name: fallbackName?.trim() || (normCode ? `${normCode} 航空` : '未知航司'),
    nameEn: fallbackName?.trim() || normCode || 'Unknown Airline',
    color: '#64748B',
    country: '未知',
  };
}
