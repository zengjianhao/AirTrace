import type { Airport } from '../types/flight';

export const AIRPORTS: Airport[] = [
  // ==================== 中国大陆 · 华北 ====================
  { iata: 'PEK', name: '北京首都国际机场', nameEn: 'Beijing Capital', city: '北京', cityEn: 'Beijing', country: '中国', countryCode: 'CN', lat: 40.0799, lon: 116.6031, aliases: ['北京首都', '首都机场', '首都'] },
  { iata: 'PKX', name: '北京大兴国际机场', nameEn: 'Beijing Daxing', city: '北京', cityEn: 'Beijing', country: '中国', countryCode: 'CN', lat: 39.5098, lon: 116.4105, aliases: ['北京大兴', '大兴机场', '大兴'] },
  { iata: 'TSN', name: '天津滨海国际机场', nameEn: 'Tianjin Binhai', city: '天津', cityEn: 'Tianjin', country: '中国', countryCode: 'CN', lat: 39.1244, lon: 117.3462, aliases: ['天津滨海', '滨海机场'] },
  { iata: 'SJW', name: '石家庄正定国际机场', nameEn: 'Shijiazhuang Zhengding', city: '石家庄', cityEn: 'Shijiazhuang', country: '中国', countryCode: 'CN', lat: 38.2807, lon: 114.6973, aliases: ['石家庄正定'] },
  { iata: 'TYN', name: '太原武宿国际机场', nameEn: 'Taiyuan Wusu', city: '太原', cityEn: 'Taiyuan', country: '中国', countryCode: 'CN', lat: 37.7469, lon: 112.6284, aliases: ['太原武宿'] },
  { iata: 'HET', name: '呼和浩特白塔国际机场', nameEn: 'Hohhot Baita', city: '呼和浩特', cityEn: 'Hohhot', country: '中国', countryCode: 'CN', lat: 40.8514, lon: 111.8241, aliases: ['呼和浩特白塔'] },
  { iata: 'HLD', name: '呼伦贝尔海拉尔机场', nameEn: 'Hulunbuir Hailar', city: '呼伦贝尔', cityEn: 'Hailar', country: '中国', countryCode: 'CN', lat: 49.205, lon: 119.825, aliases: ['海拉尔'] },

  // ==================== 中国大陆 · 华东 ====================
  { iata: 'SHA', name: '上海虹桥国际机场', nameEn: 'Shanghai Hongqiao', city: '上海', cityEn: 'Shanghai', country: '中国', countryCode: 'CN', lat: 31.1979, lon: 121.3363, aliases: ['上海虹桥', '虹桥机场', '虹桥'] },
  { iata: 'PVG', name: '上海浦东国际机场', nameEn: 'Shanghai Pudong', city: '上海', cityEn: 'Shanghai', country: '中国', countryCode: 'CN', lat: 31.1443, lon: 121.8083, aliases: ['上海浦东', '浦东机场', '浦东'] },
  { iata: 'HGH', name: '杭州萧山国际机场', nameEn: 'Hangzhou Xiaoshan', city: '杭州', cityEn: 'Hangzhou', country: '中国', countryCode: 'CN', lat: 30.2295, lon: 120.4344, aliases: ['杭州萧山', '萧山机场'] },
  { iata: 'NKG', name: '南京禄口国际机场', nameEn: 'Nanjing Lukou', city: '南京', cityEn: 'Nanjing', country: '中国', countryCode: 'CN', lat: 31.742, lon: 118.862, aliases: ['南京禄口', '禄口机场'] },
  { iata: 'NGB', name: '宁波栎社国际机场', nameEn: 'Ningbo Lishe', city: '宁波', cityEn: 'Ningbo', country: '中国', countryCode: 'CN', lat: 29.8267, lon: 121.4619, aliases: ['宁波栎社'] },
  { iata: 'WNZ', name: '温州龙湾国际机场', nameEn: 'Wenzhou Longwan', city: '温州', cityEn: 'Wenzhou', country: '中国', countryCode: 'CN', lat: 27.9122, lon: 120.8519, aliases: ['温州龙湾'] },
  { iata: 'WUX', name: '无锡硕放国际机场', nameEn: 'Wuxi Shuofang', city: '无锡', cityEn: 'Wuxi', country: '中国', countryCode: 'CN', lat: 31.4944, lon: 120.4294, aliases: ['无锡硕放', '苏南硕放'] },
  { iata: 'CZX', name: '常州奔牛国际机场', nameEn: 'Changzhou Benniu', city: '常州', cityEn: 'Changzhou', country: '中国', countryCode: 'CN', lat: 31.9197, lon: 119.7789, aliases: ['常州奔牛'] },
  { iata: 'NTG', name: '南通兴东国际机场', nameEn: 'Nantong Xingdong', city: '南通', cityEn: 'Nantong', country: '中国', countryCode: 'CN', lat: 32.0708, lon: 120.9756, aliases: ['南通兴东'] },
  { iata: 'YTY', name: '扬州泰州国际机场', nameEn: 'Yangzhou Taizhou', city: '扬州', cityEn: 'Yangzhou', country: '中国', countryCode: 'CN', lat: 32.5633, lon: 119.7197, aliases: ['扬州泰州'] },
  { iata: 'XUZ', name: '徐州观音国际机场', nameEn: 'Xuzhou Guanyin', city: '徐州', cityEn: 'Xuzhou', country: '中国', countryCode: 'CN', lat: 34.0594, lon: 117.5547, aliases: ['徐州观音'] },
  { iata: 'YIW', name: '义乌机场', nameEn: 'Yiwu', city: '义乌', cityEn: 'Yiwu', country: '中国', countryCode: 'CN', lat: 29.3447, lon: 120.0322, aliases: ['义乌'] },
  { iata: 'HSN', name: '舟山普陀山机场', nameEn: 'Zhoushan Putuoshan', city: '舟山', cityEn: 'Zhoushan', country: '中国', countryCode: 'CN', lat: 29.9342, lon: 122.3619, aliases: ['舟山普陀山'] },
  { iata: 'HFE', name: '合肥新桥国际机场', nameEn: 'Hefei Xinqiao', city: '合肥', cityEn: 'Hefei', country: '中国', countryCode: 'CN', lat: 31.9872, lon: 116.9758, aliases: ['合肥新桥'] },
  { iata: 'TXN', name: '黄山屯溪国际机场', nameEn: 'Huangshan Tunxi', city: '黄山', cityEn: 'Huangshan', country: '中国', countryCode: 'CN', lat: 29.7333, lon: 118.2561, aliases: ['黄山屯溪'] },
  { iata: 'XMN', name: '厦门高崎国际机场', nameEn: 'Xiamen Gaoqi', city: '厦门', cityEn: 'Xiamen', country: '中国', countryCode: 'CN', lat: 24.544, lon: 118.1277, aliases: ['厦门高崎'] },
  { iata: 'FOC', name: '福州长乐国际机场', nameEn: 'Fuzhou Changle', city: '福州', cityEn: 'Fuzhou', country: '中国', countryCode: 'CN', lat: 25.9351, lon: 119.6633, aliases: ['福州长乐'] },
  { iata: 'JJN', name: '泉州晋江国际机场', nameEn: 'Quanzhou Jinjiang', city: '泉州', cityEn: 'Quanzhou', country: '中国', countryCode: 'CN', lat: 24.7964, lon: 118.5897, aliases: ['泉州晋江'] },
  { iata: 'KHN', name: '南昌昌北国际机场', nameEn: 'Nanchang Changbei', city: '南昌', cityEn: 'Nanchang', country: '中国', countryCode: 'CN', lat: 28.865, lon: 115.9, aliases: ['南昌昌北'] },
  { iata: 'TNA', name: '济南遥墙国际机场', nameEn: 'Jinan Yaoqiang', city: '济南', cityEn: 'Jinan', country: '中国', countryCode: 'CN', lat: 36.8572, lon: 117.216, aliases: ['济南遥墙'] },
  { iata: 'TAO', name: '青岛胶东国际机场', nameEn: 'Qingdao Jiaodong', city: '青岛', cityEn: 'Qingdao', country: '中国', countryCode: 'CN', lat: 36.3661, lon: 120.0889, aliases: ['青岛胶东', '青岛流亭'] },
  { iata: 'YNT', name: '烟台蓬莱国际机场', nameEn: 'Yantai Penglai', city: '烟台', cityEn: 'Yantai', country: '中国', countryCode: 'CN', lat: 37.6589, lon: 120.9869, aliases: ['烟台蓬莱'] },
  { iata: 'WEH', name: '威海大水泊国际机场', nameEn: 'Weihai Dashuibo', city: '威海', cityEn: 'Weihai', country: '中国', countryCode: 'CN', lat: 37.1871, lon: 122.2288, aliases: ['威海大水泊'] },

  // ==================== 中国大陆 · 中南 ====================
  { iata: 'CAN', name: '广州白云国际机场', nameEn: 'Guangzhou Baiyun', city: '广州', cityEn: 'Guangzhou', country: '中国', countryCode: 'CN', lat: 23.3924, lon: 113.2988, aliases: ['广州白云', '白云机场'] },
  { iata: 'SZX', name: '深圳宝安国际机场', nameEn: 'Shenzhen Baoan', city: '深圳', cityEn: 'Shenzhen', country: '中国', countryCode: 'CN', lat: 22.6393, lon: 113.8107, aliases: ['深圳宝安', '宝安机场'] },
  { iata: 'ZUH', name: '珠海金湾机场', nameEn: 'Zhuhai Jinwan', city: '珠海', cityEn: 'Zhuhai', country: '中国', countryCode: 'CN', lat: 22.0064, lon: 113.3761, aliases: ['珠海金湾'] },
  { iata: 'SWA', name: '揭阳潮汕国际机场', nameEn: 'Jieyang Chaoshan', city: '揭阳', cityEn: 'Jieyang', country: '中国', countryCode: 'CN', lat: 23.552, lon: 116.5033, aliases: ['揭阳潮汕', '潮汕机场', '汕头'] },
  { iata: 'WUH', name: '武汉天河国际机场', nameEn: 'Wuhan Tianhe', city: '武汉', cityEn: 'Wuhan', country: '中国', countryCode: 'CN', lat: 30.7838, lon: 114.2081, aliases: ['武汉天河', '天河机场'] },
  { iata: 'CSX', name: '长沙黄花国际机场', nameEn: 'Changsha Huanghua', city: '长沙', cityEn: 'Changsha', country: '中国', countryCode: 'CN', lat: 28.1892, lon: 113.2196, aliases: ['长沙黄花', '黄花机场'] },
  { iata: 'DYG', name: '张家界荷花国际机场', nameEn: 'Zhangjiajie Hehua', city: '张家界', cityEn: 'Zhangjiajie', country: '中国', countryCode: 'CN', lat: 29.1028, lon: 110.4431, aliases: ['张家界荷花'] },
  { iata: 'CGO', name: '郑州新郑国际机场', nameEn: 'Zhengzhou Xinzheng', city: '郑州', cityEn: 'Zhengzhou', country: '中国', countryCode: 'CN', lat: 34.5197, lon: 113.8409, aliases: ['郑州新郑'] },
  { iata: 'HAK', name: '海口美兰国际机场', nameEn: 'Haikou Meilan', city: '海口', cityEn: 'Haikou', country: '中国', countryCode: 'CN', lat: 19.9349, lon: 110.459, aliases: ['海口美兰'] },
  { iata: 'SYX', name: '三亚凤凰国际机场', nameEn: 'Sanya Phoenix', city: '三亚', cityEn: 'Sanya', country: '中国', countryCode: 'CN', lat: 18.3029, lon: 109.4123, aliases: ['三亚凤凰'] },
  { iata: 'NNG', name: '南宁吴圩国际机场', nameEn: 'Nanning Wuxu', city: '南宁', cityEn: 'Nanning', country: '中国', countryCode: 'CN', lat: 22.6083, lon: 108.1724, aliases: ['南宁吴圩'] },
  { iata: 'KWL', name: '桂林两江国际机场', nameEn: 'Guilin Liangjiang', city: '桂林', cityEn: 'Guilin', country: '中国', countryCode: 'CN', lat: 25.2181, lon: 110.0392, aliases: ['桂林两江'] },
  { iata: 'BHY', name: '北海福成机场', nameEn: 'Beihai Fucheng', city: '北海', cityEn: 'Beihai', country: '中国', countryCode: 'CN', lat: 21.5394, lon: 109.2939, aliases: ['北海福成'] },

  // ==================== 中国大陆 · 西南 ====================
  { iata: 'CTU', name: '成都双流国际机场', nameEn: 'Chengdu Shuangliu', city: '成都', cityEn: 'Chengdu', country: '中国', countryCode: 'CN', lat: 30.5785, lon: 103.9471, aliases: ['成都双流', '双流机场'] },
  { iata: 'TFU', name: '成都天府国际机场', nameEn: 'Chengdu Tianfu', city: '成都', cityEn: 'Chengdu', country: '中国', countryCode: 'CN', lat: 30.3125, lon: 104.4414, aliases: ['成都天府', '天府机场'] },
  { iata: 'CKG', name: '重庆江北国际机场', nameEn: 'Chongqing Jiangbei', city: '重庆', cityEn: 'Chongqing', country: '中国', countryCode: 'CN', lat: 29.7192, lon: 106.6417, aliases: ['重庆江北', '江北机场'] },
  { iata: 'KWE', name: '贵阳龙洞堡国际机场', nameEn: 'Guiyang Longdongbao', city: '贵阳', cityEn: 'Guiyang', country: '中国', countryCode: 'CN', lat: 26.5385, lon: 106.8007, aliases: ['贵阳龙洞堡'] },
  { iata: 'KMG', name: '昆明长水国际机场', nameEn: 'Kunming Changshui', city: '昆明', cityEn: 'Kunming', country: '中国', countryCode: 'CN', lat: 25.1019, lon: 102.9292, aliases: ['昆明长水'] },
  { iata: 'LJG', name: '丽江三义国际机场', nameEn: 'Lijiang Sanyi', city: '丽江', cityEn: 'Lijiang', country: '中国', countryCode: 'CN', lat: 26.6792, lon: 100.2461, aliases: ['丽江三义'] },
  { iata: 'JHG', name: '西双版纳嘎洒国际机场', nameEn: 'Xishuangbanna Gasa', city: '西双版纳', cityEn: 'Xishuangbanna', country: '中国', countryCode: 'CN', lat: 21.9739, lon: 100.7597, aliases: ['西双版纳嘎洒', '版纳机场'] },
  { iata: 'DLU', name: '大理凤仪机场', nameEn: 'Dali Fengyi', city: '大理', cityEn: 'Dali', country: '中国', countryCode: 'CN', lat: 25.6494, lon: 100.3194, aliases: ['大理凤仪'] },
  { iata: 'LXA', name: '拉萨贡嘎国际机场', nameEn: 'Lhasa Gonggar', city: '拉萨', cityEn: 'Lhasa', country: '中国', countryCode: 'CN', lat: 29.2978, lon: 90.9119, aliases: ['拉萨贡嘎'] },

  // ==================== 中国大陆 · 西北 & 东北 ====================
  { iata: 'XIY', name: '西安咸阳国际机场', nameEn: 'Xian Xianyang', city: '西安', cityEn: 'Xian', country: '中国', countryCode: 'CN', lat: 34.4471, lon: 108.7516, aliases: ['西安咸阳', '咸阳机场'] },
  { iata: 'LHW', name: '兰州中川国际机场', nameEn: 'Lanzhou Zhongchuan', city: '兰州', cityEn: 'Lanzhou', country: '中国', countryCode: 'CN', lat: 36.5152, lon: 103.6205, aliases: ['兰州中川'] },
  { iata: 'INC', name: '银川河东国际机场', nameEn: 'Yinchuan Hedong', city: '银川', cityEn: 'Yinchuan', country: '中国', countryCode: 'CN', lat: 38.3217, lon: 106.3925, aliases: ['银川河东'] },
  { iata: 'XNN', name: '西宁曹家堡国际机场', nameEn: 'Xining Caojiabao', city: '西宁', cityEn: 'Xining', country: '中国', countryCode: 'CN', lat: 36.5275, lon: 102.0428, aliases: ['西宁曹家堡'] },
  { iata: 'URC', name: '乌鲁木齐地窝堡国际机场', nameEn: 'Urumqi Diwopu', city: '乌鲁木齐', cityEn: 'Urumqi', country: '中国', countryCode: 'CN', lat: 43.9071, lon: 87.4742, aliases: ['乌鲁木齐地窝堡', '乌鲁木齐天山'] },
  { iata: 'KHG', name: '喀什徕宁国际机场', nameEn: 'Kashgar Laining', city: '喀什', cityEn: 'Kashgar', country: '中国', countryCode: 'CN', lat: 39.5429, lon: 76.02, aliases: ['喀什徕宁', '喀什'] },
  { iata: 'YIN', name: '伊宁机场', nameEn: 'Yining', city: '伊宁', cityEn: 'Yining', country: '中国', countryCode: 'CN', lat: 43.9558, lon: 81.3303, aliases: ['伊宁'] },
  { iata: 'AAT', name: '阿勒泰雪都机场', nameEn: 'Altay Xuedu', city: '阿勒泰', cityEn: 'Altay', country: '中国', countryCode: 'CN', lat: 47.7504, lon: 88.0861, aliases: ['阿勒泰雪都'] },
  { iata: 'DNH', name: '敦煌莫高国际机场', nameEn: 'Dunhuang Mogao', city: '敦煌', cityEn: 'Dunhuang', country: '中国', countryCode: 'CN', lat: 40.1611, lon: 94.8092, aliases: ['敦煌莫高'] },
  { iata: 'SHE', name: '沈阳桃仙国际机场', nameEn: 'Shenyang Taoxian', city: '沈阳', cityEn: 'Shenyang', country: '中国', countryCode: 'CN', lat: 41.6398, lon: 123.4834, aliases: ['沈阳桃仙'] },
  { iata: 'DLC', name: '大连周水子国际机场', nameEn: 'Dalian Zhoushuizi', city: '大连', cityEn: 'Dalian', country: '中国', countryCode: 'CN', lat: 38.9657, lon: 121.5386, aliases: ['大连周水子'] },
  { iata: 'CGQ', name: '长春龙嘉国际机场', nameEn: 'Changchun Longjia', city: '长春', cityEn: 'Changchun', country: '中国', countryCode: 'CN', lat: 43.9962, lon: 125.6849, aliases: ['长春龙嘉'] },
  { iata: 'HRB', name: '哈尔滨太平国际机场', nameEn: 'Harbin Taiping', city: '哈尔滨', cityEn: 'Harbin', country: '中国', countryCode: 'CN', lat: 45.6234, lon: 126.2503, aliases: ['哈尔滨太平'] },
  { iata: 'NBS', name: '长白山机场', nameEn: 'Changbaishan', city: '白山', cityEn: 'Baishan', country: '中国', countryCode: 'CN', lat: 42.0669, lon: 127.6064, aliases: ['长白山'] },
  { iata: 'YNJ', name: '延吉朝阳川国际机场', nameEn: 'Yanji Chaoyangchuan', city: '延吉', cityEn: 'Yanji', country: '中国', countryCode: 'CN', lat: 42.8828, lon: 129.4513, aliases: ['延吉朝阳川'] },

  // ==================== 港澳台 ====================
  { iata: 'HKG', name: '香港国际机场', nameEn: 'Hong Kong International', city: '香港', cityEn: 'Hong Kong', country: '中国香港', countryCode: 'HK', lat: 22.308, lon: 113.9185, aliases: ['香港', '赤鱲角'] },
  { iata: 'MFM', name: '澳门国际机场', nameEn: 'Macau International', city: '澳门', cityEn: 'Macau', country: '中国澳门', countryCode: 'MO', lat: 22.1496, lon: 113.5915, aliases: ['澳门'] },
  { iata: 'TPE', name: '台北桃园国际机场', nameEn: 'Taiwan Taoyuan', city: '台北', cityEn: 'Taipei', country: '中国台湾', countryCode: 'TW', lat: 25.0777, lon: 121.2328, aliases: ['台北桃园', '桃园机场'] },
  { iata: 'TSA', name: '台北松山机场', nameEn: 'Taipei Songshan', city: '台北', cityEn: 'Taipei', country: '中国台湾', countryCode: 'TW', lat: 25.0694, lon: 121.5525, aliases: ['台北松山'] },
  { iata: 'KHH', name: '高雄小港国际机场', nameEn: 'Kaohsiung International', city: '高雄', cityEn: 'Kaohsiung', country: '中国台湾', countryCode: 'TW', lat: 22.5771, lon: 120.35, aliases: ['高雄小港', '高雄'] },

  // ==================== 日韩 ====================
  { iata: 'NRT', name: '东京成田国际机场', nameEn: 'Tokyo Narita', city: '东京', cityEn: 'Tokyo', country: '日本', countryCode: 'JP', lat: 35.772, lon: 140.3929, aliases: ['东京成田', '成田机场'] },
  { iata: 'HND', name: '东京羽田国际机场', nameEn: 'Tokyo Haneda', city: '东京', cityEn: 'Tokyo', country: '日本', countryCode: 'JP', lat: 35.5494, lon: 139.7798, aliases: ['东京羽田', '羽田机场'] },
  { iata: 'KIX', name: '大阪关西国际机场', nameEn: 'Osaka Kansai', city: '大阪', cityEn: 'Osaka', country: '日本', countryCode: 'JP', lat: 34.4347, lon: 135.244, aliases: ['大阪关西', '关西机场'] },
  { iata: 'ITM', name: '大阪伊丹机场', nameEn: 'Osaka Itami', city: '大阪', cityEn: 'Osaka', country: '日本', countryCode: 'JP', lat: 34.7855, lon: 135.4382, aliases: ['大阪伊丹'] },
  { iata: 'NGO', name: '名古屋中部国际机场', nameEn: 'Nagoya Chubu Centrair', city: '名古屋', cityEn: 'Nagoya', country: '日本', countryCode: 'JP', lat: 34.8584, lon: 136.8054, aliases: ['名古屋中部', '名古屋'] },
  { iata: 'FUK', name: '福冈机场', nameEn: 'Fukuoka', city: '福冈', cityEn: 'Fukuoka', country: '日本', countryCode: 'JP', lat: 33.5859, lon: 130.4507, aliases: ['福冈'] },
  { iata: 'CTS', name: '札幌新千岁机场', nameEn: 'Sapporo New Chitose', city: '札幌', cityEn: 'Sapporo', country: '日本', countryCode: 'JP', lat: 42.7752, lon: 141.6923, aliases: ['札幌新千岁', '新千岁', '札幌'] },
  { iata: 'OKA', name: '冲绳那霸机场', nameEn: 'Okinawa Naha', city: '冲绳', cityEn: 'Okinawa', country: '日本', countryCode: 'JP', lat: 26.1958, lon: 127.6459, aliases: ['冲绳那霸', '那霸', '冲绳'] },
  { iata: 'ICN', name: '首尔仁川国际机场', nameEn: 'Seoul Incheon', city: '首尔', cityEn: 'Seoul', country: '韩国', countryCode: 'KR', lat: 37.4602, lon: 126.4407, aliases: ['首尔仁川', '仁川机场'] },
  { iata: 'GMP', name: '首尔金浦国际机场', nameEn: 'Seoul Gimpo', city: '首尔', cityEn: 'Seoul', country: '韩国', countryCode: 'KR', lat: 37.5583, lon: 126.7906, aliases: ['首尔金浦', '金浦机场'] },
  { iata: 'PUS', name: '釜山金海国际机场', nameEn: 'Busan Gimhae', city: '釜山', cityEn: 'Busan', country: '韩国', countryCode: 'KR', lat: 35.1796, lon: 128.9382, aliases: ['釜山金海', '釜山'] },
  { iata: 'CJU', name: '济州国际机场', nameEn: 'Jeju International', city: '济州', cityEn: 'Jeju', country: '韩国', countryCode: 'KR', lat: 33.5113, lon: 126.493, aliases: ['济州', '济州岛'] },

  // ==================== 东南亚 ====================
  { iata: 'BKK', name: '曼谷素万那普国际机场', nameEn: 'Bangkok Suvarnabhumi', city: '曼谷', cityEn: 'Bangkok', country: '泰国', countryCode: 'TH', lat: 13.69, lon: 100.7501, aliases: ['曼谷素万那普', '素万那普', '曼谷新机场'] },
  { iata: 'DMK', name: '曼谷廊曼国际机场', nameEn: 'Bangkok Don Mueang', city: '曼谷', cityEn: 'Bangkok', country: '泰国', countryCode: 'TH', lat: 13.9126, lon: 100.6067, aliases: ['曼谷廊曼', '廊曼机场'] },
  { iata: 'HKT', name: '普吉国际机场', nameEn: 'Phuket International', city: '普吉', cityEn: 'Phuket', country: '泰国', countryCode: 'TH', lat: 8.1132, lon: 98.3169, aliases: ['普吉岛', '普吉'] },
  { iata: 'CNX', name: '清迈国际机场', nameEn: 'Chiang Mai International', city: '清迈', cityEn: 'Chiang Mai', country: '泰国', countryCode: 'TH', lat: 18.7668, lon: 98.9626, aliases: ['清迈'] },
  { iata: 'KBV', name: '甲米国际机场', nameEn: 'Krabi International', city: '甲米', cityEn: 'Krabi', country: '泰国', countryCode: 'TH', lat: 8.0991, lon: 98.9862, aliases: ['甲米'] },
  { iata: 'USM', name: '苏梅国际机场', nameEn: 'Samui International', city: '苏梅岛', cityEn: 'Koh Samui', country: '泰国', countryCode: 'TH', lat: 9.5478, lon: 100.0623, aliases: ['苏梅岛', '苏梅'] },
  { iata: 'SIN', name: '新加坡樟宜国际机场', nameEn: 'Singapore Changi', city: '新加坡', cityEn: 'Singapore', country: '新加坡', countryCode: 'SG', lat: 1.3644, lon: 103.9915, aliases: ['新加坡樟宜', '樟宜机场', '新加坡'] },
  { iata: 'KUL', name: '吉隆坡国际机场', nameEn: 'Kuala Lumpur International', city: '吉隆坡', cityEn: 'Kuala Lumpur', country: '马来西亚', countryCode: 'MY', lat: 2.7456, lon: 101.7099, aliases: ['吉隆坡', 'KLIA', '雪邦'] },
  { iata: 'PEN', name: '槟城国际机场', nameEn: 'Penang International', city: '槟城', cityEn: 'Penang', country: '马来西亚', countryCode: 'MY', lat: 5.2971, lon: 100.2769, aliases: ['槟城'] },
  { iata: 'BKI', name: '亚庇国际机场', nameEn: 'Kota Kinabalu International', city: '亚庇', cityEn: 'Kota Kinabalu', country: '马来西亚', countryCode: 'MY', lat: 5.9372, lon: 116.0512, aliases: ['亚庇', '沙巴', '哥打京那巴鲁'] },
  { iata: 'LGK', name: '兰卡威国际机场', nameEn: 'Langkawi International', city: '兰卡威', cityEn: 'Langkawi', country: '马来西亚', countryCode: 'MY', lat: 6.3297, lon: 99.7287, aliases: ['兰卡威'] },
  { iata: 'HAN', name: '河内内排国际机场', nameEn: 'Hanoi Noi Bai', city: '河内', cityEn: 'Hanoi', country: '越南', countryCode: 'VN', lat: 21.2212, lon: 105.8072, aliases: ['河内内排', '河内'] },
  { iata: 'SGN', name: '胡志明新山一国际机场', nameEn: 'Ho Chi Minh Tan Son Nhat', city: '胡志明市', cityEn: 'Ho Chi Minh City', country: '越南', countryCode: 'VN', lat: 10.8188, lon: 106.6519, aliases: ['胡志明', '新山一', '西贡'] },
  { iata: 'DAD', name: '岘港国际机场', nameEn: 'Da Nang International', city: '岘港', cityEn: 'Da Nang', country: '越南', countryCode: 'VN', lat: 16.0439, lon: 108.1994, aliases: ['岘港'] },
  { iata: 'CXR', name: '芽庄金兰国际机场', nameEn: 'Nha Trang Cam Ranh', city: '芽庄', cityEn: 'Nha Trang', country: '越南', countryCode: 'VN', lat: 11.9982, lon: 109.2194, aliases: ['芽庄金兰', '芽庄'] },
  { iata: 'PQC', name: '富国岛国际机场', nameEn: 'Phu Quoc International', city: '富国岛', cityEn: 'Phu Quoc', country: '越南', countryCode: 'VN', lat: 10.1698, lon: 103.9931, aliases: ['富国岛'] },
  { iata: 'DPS', name: '巴厘岛伍拉·赖国际机场', nameEn: 'Bali Ngurah Rai', city: '巴厘岛', cityEn: 'Denpasar', country: '印度尼西亚', countryCode: 'ID', lat: -8.7482, lon: 115.1672, aliases: ['巴厘岛', '登巴萨'] },
  { iata: 'CGK', name: '雅加达苏加诺-哈达国际机场', nameEn: 'Jakarta Soekarno-Hatta', city: '雅加达', cityEn: 'Jakarta', country: '印度尼西亚', countryCode: 'ID', lat: -6.1256, lon: 106.6559, aliases: ['雅加达'] },
  { iata: 'MNL', name: '马尼拉尼诺伊·阿基诺国际机场', nameEn: 'Manila Ninoy Aquino', city: '马尼拉', cityEn: 'Manila', country: '菲律宾', countryCode: 'PH', lat: 14.5086, lon: 121.0194, aliases: ['马尼拉'] },
  { iata: 'CEB', name: '宿务麦克坦国际机场', nameEn: 'Mactan-Cebu International', city: '宿务', cityEn: 'Cebu', country: '菲律宾', countryCode: 'PH', lat: 10.3075, lon: 123.9794, aliases: ['宿务'] },
  { iata: 'PNH', name: '金边国际机场', nameEn: 'Phnom Penh International', city: '金边', cityEn: 'Phnom Penh', country: '柬埔寨', countryCode: 'KH', lat: 11.5466, lon: 104.8441, aliases: ['金边'] },
  { iata: 'VTE', name: '万象瓦岱国际机场', nameEn: 'Vientiane Wattay', city: '万象', cityEn: 'Vientiane', country: '老挝', countryCode: 'LA', lat: 17.9883, lon: 102.5633, aliases: ['万象'] },

  // ==================== 大洋洲 ====================
  { iata: 'SYD', name: '悉尼金斯福德·史密斯国际机场', nameEn: 'Sydney Kingsford Smith', city: '悉尼', cityEn: 'Sydney', country: '澳大利亚', countryCode: 'AU', lat: -33.9461, lon: 151.1772, aliases: ['悉尼金斯福德史密斯', '悉尼机场', '悉尼'] },
  { iata: 'MEL', name: '墨尔本图拉马林国际机场', nameEn: 'Melbourne Tullamarine', city: '墨尔本', cityEn: 'Melbourne', country: '澳大利亚', countryCode: 'AU', lat: -37.669, lon: 144.841, aliases: ['墨尔本', '墨尔本机场'] },
  { iata: 'BNE', name: '布里斯班国际机场', nameEn: 'Brisbane International', city: '布里斯班', cityEn: 'Brisbane', country: '澳大利亚', countryCode: 'AU', lat: -27.3842, lon: 153.1175, aliases: ['布里斯班'] },
  { iata: 'PER', name: '珀斯国际机场', nameEn: 'Perth International', city: '珀斯', cityEn: 'Perth', country: '澳大利亚', countryCode: 'AU', lat: -31.9403, lon: 115.9669, aliases: ['珀斯'] },
  { iata: 'ADL', name: '阿德莱德机场', nameEn: 'Adelaide', city: '阿德莱德', cityEn: 'Adelaide', country: '澳大利亚', countryCode: 'AU', lat: -34.945, lon: 138.5306, aliases: ['阿德莱德'] },
  { iata: 'OOL', name: '黄金海岸机场', nameEn: 'Gold Coast', city: '黄金海岸', cityEn: 'Gold Coast', country: '澳大利亚', countryCode: 'AU', lat: -28.1644, lon: 153.5047, aliases: ['黄金海岸'] },
  { iata: 'CNS', name: '凯恩斯国际机场', nameEn: 'Cairns International', city: '凯恩斯', cityEn: 'Cairns', country: '澳大利亚', countryCode: 'AU', lat: -16.8858, lon: 145.7553, aliases: ['凯恩斯'] },
  { iata: 'HBA', name: '霍巴特国际机场', nameEn: 'Hobart International', city: '霍巴特', cityEn: 'Hobart', country: '澳大利亚', countryCode: 'AU', lat: -42.8361, lon: 147.5103, aliases: ['霍巴特'] },
  { iata: 'CBR', name: '堪培拉机场', nameEn: 'Canberra', city: '堪培拉', cityEn: 'Canberra', country: '澳大利亚', countryCode: 'AU', lat: -35.3069, lon: 149.195, aliases: ['堪培拉'] },
  { iata: 'AKL', name: '奥克兰国际机场', nameEn: 'Auckland International', city: '奥克兰', cityEn: 'Auckland', country: '新西兰', countryCode: 'NZ', lat: -37.0082, lon: 174.785, aliases: ['奥克兰'] },
  { iata: 'CHC', name: '基督城国际机场', nameEn: 'Christchurch International', city: '基督城', cityEn: 'Christchurch', country: '新西兰', countryCode: 'NZ', lat: -43.4894, lon: 172.5322, aliases: ['基督城'] },
  { iata: 'ZQN', name: '皇后镇机场', nameEn: 'Queenstown', city: '皇后镇', cityEn: 'Queenstown', country: '新西兰', countryCode: 'NZ', lat: -45.0211, lon: 168.7392, aliases: ['皇后镇'] },

  // ==================== 中东 & 南亚 ====================
  { iata: 'DXB', name: '迪拜国际机场', nameEn: 'Dubai International', city: '迪拜', cityEn: 'Dubai', country: '阿联酋', countryCode: 'AE', lat: 25.2532, lon: 55.3657, aliases: ['迪拜'] },
  { iata: 'AUH', name: '阿布扎比国际机场', nameEn: 'Abu Dhabi Zayed', city: '阿布扎比', cityEn: 'Abu Dhabi', country: '阿联酋', countryCode: 'AE', lat: 24.433, lon: 54.6511, aliases: ['阿布扎比'] },
  { iata: 'DOH', name: '多哈哈马德国际机场', nameEn: 'Doha Hamad', city: '多哈', cityEn: 'Doha', country: '卡塔尔', countryCode: 'QA', lat: 25.2731, lon: 51.6081, aliases: ['多哈', '哈马德'] },
  { iata: 'IST', name: '伊斯坦布尔国际机场', nameEn: 'Istanbul International', city: '伊斯坦布尔', cityEn: 'Istanbul', country: '土耳其', countryCode: 'TR', lat: 41.2753, lon: 28.7519, aliases: ['伊斯坦布尔'] },
  { iata: 'DEL', name: '德里英迪拉·甘地国际机场', nameEn: 'Delhi Indira Gandhi', city: '新德里', cityEn: 'Delhi', country: '印度', countryCode: 'IN', lat: 28.5562, lon: 77.1, aliases: ['德里', '新德里'] },
  { iata: 'BOM', name: '孟买贾特拉帕蒂国际机场', nameEn: 'Mumbai Chhatrapati Shivaji', city: '孟买', cityEn: 'Mumbai', country: '印度', countryCode: 'IN', lat: 19.0896, lon: 72.8656, aliases: ['孟买'] },
  { iata: 'MLE', name: '马累维拉纳国际机场', nameEn: 'Male Velana', city: '马累', cityEn: 'Male', country: '马尔代夫', countryCode: 'MV', lat: 4.1918, lon: 73.5291, aliases: ['马累', '马尔代夫'] },
  { iata: 'CMB', name: '科伦坡班达拉奈克国际机场', nameEn: 'Colombo Bandaranaike', city: '科伦坡', cityEn: 'Colombo', country: '斯里兰卡', countryCode: 'LK', lat: 7.1808, lon: 79.8841, aliases: ['科伦坡'] },

  // ==================== 欧洲 ====================
  { iata: 'LHR', name: '伦敦希思罗国际机场', nameEn: 'London Heathrow', city: '伦敦', cityEn: 'London', country: '英国', countryCode: 'GB', lat: 51.47, lon: -0.4543, aliases: ['伦敦希思罗', '希思罗'] },
  { iata: 'LGW', name: '伦敦盖特威克机场', nameEn: 'London Gatwick', city: '伦敦', cityEn: 'London', country: '英国', countryCode: 'GB', lat: 51.1537, lon: -0.1821, aliases: ['伦敦盖特威克'] },
  { iata: 'MAN', name: '曼彻斯特机场', nameEn: 'Manchester', city: '曼彻斯特', cityEn: 'Manchester', country: '英国', countryCode: 'GB', lat: 53.3537, lon: -2.275, aliases: ['曼彻斯特'] },
  { iata: 'EDI', name: '爱丁堡机场', nameEn: 'Edinburgh', city: '爱丁堡', cityEn: 'Edinburgh', country: '英国', countryCode: 'GB', lat: 55.95, lon: -3.3725, aliases: ['爱丁堡'] },
  { iata: 'CDG', name: '巴黎夏尔·戴高乐国际机场', nameEn: 'Paris Charles de Gaulle', city: '巴黎', cityEn: 'Paris', country: '法国', countryCode: 'FR', lat: 49.0097, lon: 2.5479, aliases: ['巴黎戴高乐', '戴高乐', '巴黎'] },
  { iata: 'ORY', name: '巴黎奥利机场', nameEn: 'Paris Orly', city: '巴黎', cityEn: 'Paris', country: '法国', countryCode: 'FR', lat: 48.7262, lon: 2.3652, aliases: ['巴黎奥利'] },
  { iata: 'FRA', name: '法兰克福国际机场', nameEn: 'Frankfurt am Main', city: '法兰克福', cityEn: 'Frankfurt', country: '德国', countryCode: 'DE', lat: 50.0379, lon: 8.5622, aliases: ['法兰克福'] },
  { iata: 'MUC', name: '慕尼黑国际机场', nameEn: 'Munich International', city: '慕尼黑', cityEn: 'Munich', country: '德国', countryCode: 'DE', lat: 48.3537, lon: 11.775, aliases: ['慕尼黑'] },
  { iata: 'BER', name: '柏林勃兰登堡机场', nameEn: 'Berlin Brandenburg', city: '柏林', cityEn: 'Berlin', country: '德国', countryCode: 'DE', lat: 52.3667, lon: 13.5033, aliases: ['柏林'] },
  { iata: 'AMS', name: '阿姆斯特丹史基浦国际机场', nameEn: 'Amsterdam Schiphol', city: '阿姆斯特丹', cityEn: 'Amsterdam', country: '荷兰', countryCode: 'NL', lat: 52.3105, lon: 4.7683, aliases: ['阿姆斯特丹', '史基浦'] },
  { iata: 'ZRH', name: '苏黎世国际机场', nameEn: 'Zurich International', city: '苏黎世', cityEn: 'Zurich', country: '瑞士', countryCode: 'CH', lat: 47.4647, lon: 8.5492, aliases: ['苏黎世'] },
  { iata: 'GVA', name: '日内瓦国际机场', nameEn: 'Geneva International', city: '日内瓦', cityEn: 'Geneva', country: '瑞士', countryCode: 'CH', lat: 46.2381, lon: 6.109, aliases: ['日内瓦'] },
  { iata: 'VIE', name: '维也纳国际机场', nameEn: 'Vienna International', city: '维也纳', cityEn: 'Vienna', country: '奥地利', countryCode: 'AT', lat: 48.1103, lon: 16.5697, aliases: ['维也纳'] },
  { iata: 'FCO', name: '罗马菲乌米奇诺国际机场', nameEn: 'Rome Fiumicino', city: '罗马', cityEn: 'Rome', country: '意大利', countryCode: 'IT', lat: 41.8003, lon: 12.2389, aliases: ['罗马'] },
  { iata: 'MXP', name: '米兰马尔彭萨国际机场', nameEn: 'Milan Malpensa', city: '米兰', cityEn: 'Milan', country: '意大利', countryCode: 'IT', lat: 45.6301, lon: 8.7255, aliases: ['米兰'] },
  { iata: 'MAD', name: '马德里巴拉哈斯国际机场', nameEn: 'Madrid Barajas', city: '马德里', cityEn: 'Madrid', country: '西班牙', countryCode: 'ES', lat: 40.4983, lon: -3.5676, aliases: ['马德里'] },
  { iata: 'BCN', name: '巴塞罗那埃尔普拉特国际机场', nameEn: 'Barcelona El Prat', city: '巴塞罗那', cityEn: 'Barcelona', country: '西班牙', countryCode: 'ES', lat: 41.2974, lon: 2.0833, aliases: ['巴塞罗那'] },
  { iata: 'LIS', name: '里斯本国际机场', nameEn: 'Lisbon Humberto Delgado', city: '里斯本', cityEn: 'Lisbon', country: '葡萄牙', countryCode: 'PT', lat: 38.7813, lon: -9.1359, aliases: ['里斯本'] },
  { iata: 'ATH', name: '雅典国际机场', nameEn: 'Athens International', city: '雅典', cityEn: 'Athens', country: '希腊', countryCode: 'GR', lat: 37.9364, lon: 23.9445, aliases: ['雅典'] },
  { iata: 'HEL', name: '赫尔辛基万塔国际机场', nameEn: 'Helsinki Vantaa', city: '赫尔辛基', cityEn: 'Helsinki', country: '芬兰', countryCode: 'FI', lat: 60.3172, lon: 24.9633, aliases: ['赫尔辛基'] },
  { iata: 'CPH', name: '哥本哈根凯斯楚普国际机场', nameEn: 'Copenhagen Kastrup', city: '哥本哈根', cityEn: 'Copenhagen', country: '丹麦', countryCode: 'DK', lat: 55.618, lon: 12.6508, aliases: ['哥本哈根'] },
  { iata: 'ARN', name: '斯德哥尔摩阿兰达国际机场', nameEn: 'Stockholm Arlanda', city: '斯德哥尔摩', cityEn: 'Stockholm', country: '瑞典', countryCode: 'SE', lat: 59.6519, lon: 17.9186, aliases: ['斯德哥尔摩'] },
  { iata: 'OSL', name: '奥斯陆加勒穆恩国际机场', nameEn: 'Oslo Gardermoen', city: '奥斯陆', cityEn: 'Oslo', country: '挪威', countryCode: 'NO', lat: 60.1976, lon: 11.1004, aliases: ['奥斯陆'] },
  { iata: 'KEF', name: '雷克雅未克凯夫拉维克国际机场', nameEn: 'Reykjavik Keflavik', city: '雷克雅未克', cityEn: 'Reykjavik', country: '冰岛', countryCode: 'IS', lat: 63.985, lon: -22.6056, aliases: ['雷克雅未克', '冰岛'] },
  { iata: 'PRG', name: '布拉格瓦茨拉夫·哈维尔机场', nameEn: 'Prague Vaclav Havel', city: '布拉格', cityEn: 'Prague', country: '捷克', countryCode: 'CZ', lat: 50.1008, lon: 14.26, aliases: ['布拉格'] },
  { iata: 'BRU', name: '布鲁塞尔国际机场', nameEn: 'Brussels International', city: '布鲁塞尔', cityEn: 'Brussels', country: '比利时', countryCode: 'BE', lat: 50.9014, lon: 4.4844, aliases: ['布鲁塞尔'] },
  { iata: 'DUB', name: '都柏林国际机场', nameEn: 'Dublin International', city: '都柏林', cityEn: 'Dublin', country: '爱尔兰', countryCode: 'IE', lat: 53.4213, lon: -6.27, aliases: ['都柏林'] },
  { iata: 'SVO', name: '莫斯科谢列梅捷沃国际机场', nameEn: 'Moscow Sheremetyevo', city: '莫斯科', cityEn: 'Moscow', country: '俄罗斯', countryCode: 'RU', lat: 55.9726, lon: 37.4146, aliases: ['莫斯科'] },

  // ==================== 北美 & 南美 & 非洲 ====================
  { iata: 'JFK', name: '纽约肯尼迪国际机场', nameEn: 'New York JFK', city: '纽约', cityEn: 'New York', country: '美国', countryCode: 'US', lat: 40.6413, lon: -73.7781, aliases: ['纽约肯尼迪', '肯尼迪'] },
  { iata: 'EWR', name: '纽约纽瓦克自由国际机场', nameEn: 'Newark Liberty', city: '纽约', cityEn: 'New York', country: '美国', countryCode: 'US', lat: 40.6895, lon: -74.1745, aliases: ['纽瓦克'] },
  { iata: 'LAX', name: '洛杉矶国际机场', nameEn: 'Los Angeles International', city: '洛杉矶', cityEn: 'Los Angeles', country: '美国', countryCode: 'US', lat: 33.9416, lon: -118.4085, aliases: ['洛杉矶'] },
  { iata: 'SFO', name: '旧金山国际机场', nameEn: 'San Francisco International', city: '旧金山', cityEn: 'San Francisco', country: '美国', countryCode: 'US', lat: 37.6213, lon: -122.379, aliases: ['旧金山', '三藩市'] },
  { iata: 'SEA', name: '西雅图塔科马国际机场', nameEn: 'Seattle-Tacoma', city: '西雅图', cityEn: 'Seattle', country: '美国', countryCode: 'US', lat: 47.4502, lon: -122.3088, aliases: ['西雅图'] },
  { iata: 'ORD', name: '芝加哥奥黑尔国际机场', nameEn: 'Chicago OHare', city: '芝加哥', cityEn: 'Chicago', country: '美国', countryCode: 'US', lat: 41.9742, lon: -87.9073, aliases: ['芝加哥'] },
  { iata: 'BOS', name: '波士顿洛根国际机场', nameEn: 'Boston Logan', city: '波士顿', cityEn: 'Boston', country: '美国', countryCode: 'US', lat: 42.3656, lon: -71.0096, aliases: ['波士顿'] },
  { iata: 'DFW', name: '达拉斯沃斯堡国际机场', nameEn: 'Dallas Fort Worth', city: '达拉斯', cityEn: 'Dallas', country: '美国', countryCode: 'US', lat: 32.8998, lon: -97.0403, aliases: ['达拉斯'] },
  { iata: 'ATL', name: '亚特兰大哈茨菲尔德国际机场', nameEn: 'Atlanta Hartsfield-Jackson', city: '亚特兰大', cityEn: 'Atlanta', country: '美国', countryCode: 'US', lat: 33.6407, lon: -84.4277, aliases: ['亚特兰大'] },
  { iata: 'IAD', name: '华盛顿杜勒斯国际机场', nameEn: 'Washington Dulles', city: '华盛顿', cityEn: 'Washington', country: '美国', countryCode: 'US', lat: 38.9531, lon: -77.4565, aliases: ['华盛顿'] },
  { iata: 'MIA', name: '迈阿密国际机场', nameEn: 'Miami International', city: '迈阿密', cityEn: 'Miami', country: '美国', countryCode: 'US', lat: 25.7959, lon: -80.287, aliases: ['迈阿密'] },
  { iata: 'LAS', name: '拉斯维加斯哈里·里德国际机场', nameEn: 'Las Vegas Harry Reid', city: '拉斯维加斯', cityEn: 'Las Vegas', country: '美国', countryCode: 'US', lat: 36.084, lon: -115.1537, aliases: ['拉斯维加斯'] },
  { iata: 'HNL', name: '檀香山丹尼尔·井上国际机场', nameEn: 'Honolulu International', city: '檀香山', cityEn: 'Honolulu', country: '美国', countryCode: 'US', lat: 21.3187, lon: -157.9225, aliases: ['夏威夷', '檀香山', '火奴鲁鲁'] },
  { iata: 'YVR', name: '温哥华国际机场', nameEn: 'Vancouver International', city: '温哥华', cityEn: 'Vancouver', country: '加拿大', countryCode: 'CA', lat: 49.1947, lon: -123.1792, aliases: ['温哥华'] },
  { iata: 'YYZ', name: '多伦多皮尔逊国际机场', nameEn: 'Toronto Pearson', city: '多伦多', cityEn: 'Toronto', country: '加拿大', countryCode: 'CA', lat: 43.6777, lon: -79.6248, aliases: ['多伦多'] },
  { iata: 'YUL', name: '蒙特利尔特鲁多国际机场', nameEn: 'Montreal Trudeau', city: '蒙特利尔', cityEn: 'Montreal', country: '加拿大', countryCode: 'CA', lat: 45.4706, lon: -73.7408, aliases: ['蒙特利尔'] },
  { iata: 'MEX', name: '墨西哥城国际机场', nameEn: 'Mexico City International', city: '墨西哥城', cityEn: 'Mexico City', country: '墨西哥', countryCode: 'MX', lat: 19.4363, lon: -99.0721, aliases: ['墨西哥城'] },
  { iata: 'GRU', name: '圣保罗瓜鲁柳斯国际机场', nameEn: 'Sao Paulo Guarulhos', city: '圣保罗', cityEn: 'Sao Paulo', country: '巴西', countryCode: 'BR', lat: -23.4356, lon: -46.4731, aliases: ['圣保罗'] },
  { iata: 'CAI', name: '开罗国际机场', nameEn: 'Cairo International', city: '开罗', cityEn: 'Cairo', country: '埃及', countryCode: 'EG', lat: 30.1219, lon: 31.4056, aliases: ['开罗'] },
  { iata: 'JNB', name: '约翰内斯堡奥利弗·坦博国际机场', nameEn: 'Johannesburg OR Tambo', city: '约翰内斯堡', cityEn: 'Johannesburg', country: '南非', countryCode: 'ZA', lat: -26.1392, lon: 28.246, aliases: ['约翰内斯堡'] },
  { iata: 'CPT', name: '开普敦国际机场', nameEn: 'Cape Town International', city: '开普敦', cityEn: 'Cape Town', country: '南非', countryCode: 'ZA', lat: -33.9715, lon: 18.6021, aliases: ['开普敦'] },
];

export const AIRPORT_MAP: Record<string, Airport> = Object.fromEntries(
  AIRPORTS.map((a) => [a.iata, a])
);

export function getAirportByIata(iata: string, customAirports: Airport[] = []): Airport | undefined {
  const code = iata.trim().toUpperCase();
  return customAirports.find((a) => a.iata === code) ?? AIRPORT_MAP[code];
}

export function searchAirports(query: string, customAirports: Airport[] = [], limit = 12): Airport[] {
  const q = query.trim().toLowerCase();
  const pool = [...customAirports, ...AIRPORTS];
  if (!q) return pool.slice(0, limit);

  const scored = pool
    .map((airport) => {
      const iata = airport.iata.toLowerCase();
      const name = airport.name.toLowerCase();
      const nameEn = airport.nameEn.toLowerCase();
      const city = airport.city.toLowerCase();
      const cityEn = airport.cityEn.toLowerCase();
      const country = airport.country.toLowerCase();
      const aliases = (airport.aliases ?? []).map((a) => a.toLowerCase());

      let score = 0;
      if (iata === q) score = 100;
      else if (iata.startsWith(q)) score = 90;
      else if (aliases.some((a) => a === q) || name === q || city === q) score = 88;
      else if (aliases.some((a) => a.includes(q)) || name.includes(q)) score = 75;
      else if (city.includes(q) || cityEn.startsWith(q) || nameEn.includes(q)) score = 65;
      else if (country.includes(q)) score = 40;
      return { airport, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.airport);
}

/**
 * Fuzzy match an airport from Chinese/English text or IATA code (used for Notion/CSV import).
 */
export function resolveAirportFromText(raw: string, customAirports: Airport[] = []): Airport | undefined {
  const cleaned = raw.trim().replace(/[·・\-\s()（）]/g, '').toLowerCase();
  if (!cleaned) return undefined;

  const pool = [...customAirports, ...AIRPORTS];

  // 1. Direct 3-letter IATA code inside text
  const upper = raw.trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(upper)) {
    const exact = pool.find((a) => a.iata === upper);
    if (exact) return exact;
  }

  // 2. Exact match on cleaned name / alias / city
  for (const airport of pool) {
    const normName = airport.name.replace(/[·・\-\s]/g, '').toLowerCase();
    const normShort = normName.replace(/(国际)?机场$/g, '');
    const normAliases = (airport.aliases ?? []).map((x) => x.replace(/[·・\-\s]/g, '').toLowerCase());
    if (
      cleaned === normName ||
      cleaned === normShort ||
      normAliases.includes(cleaned)
    ) {
      return airport;
    }
  }

  // 3. Contains match (e.g. "悉尼金斯福德史密斯" vs "悉尼金斯福德·史密斯国际机场")
  for (const airport of pool) {
    const normName = airport.name.replace(/[·・\-\s]/g, '').toLowerCase();
    const normAliases = (airport.aliases ?? []).map((x) => x.replace(/[·・\-\s]/g, '').toLowerCase());
    if (
      normName.includes(cleaned) ||
      cleaned.includes(normName.replace(/(国际)?机场$/g, '')) ||
      normAliases.some((a) => a.includes(cleaned) || cleaned.includes(a))
    ) {
      return airport;
    }
  }

  // 4. City exact match (returns primary airport in our ordered list, e.g., 墨尔本 -> MEL, 吉隆坡 -> KUL)
  for (const airport of pool) {
    if (airport.city.toLowerCase() === cleaned || airport.cityEn.toLowerCase() === cleaned) {
      return airport;
    }
  }

  // 5. Fallback search
  const candidates = searchAirports(raw, customAirports, 1);
  return candidates[0];
}
