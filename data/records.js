/* 农业采购样本：全部来源：用户 Grok 对话（资产55），未独立核验；金额单位万元。没有原文链接，不是检索原始公告所得。 */
var CAT = {"mach":{"zh":"村集体/乡镇农机装备","color":"#f08a3c"},"drone":{"zh":"植保无人机与飞防","color":"#9fd36a"},"info":{"zh":"农业信息化","color":"#f2d06b"},"flow":{"zh":"农产品流通数字化","color":"#a63a1e"}};
// 对话里的场景表（重复性为对话原话；月份为本站推断）
var SCENES = [
 {"cat":"mach","area":"东北（黑、吉、辽、蒙）、华北、西北、新疆、山西、甘肃、安徽等","crop":"粮油作物","season":"春耕前 + 秋收后","months":[2,3,9,10,11],"buyer":"乡镇政府、农业发展服务中心、村集体、合作社","amount":"50 万–1000 万+ / 项目","delivery":"设备交付 + 调试 + 培训，部分含运营","repeat":"极高","rep":3},
 {"cat":"drone","area":"全国粮食主产区（河南、黑龙江、甘肃、新疆等）","crop":"小麦 / 玉米 / 水稻生长期","season":"作物生长期","months":[3,4,5,7,8],"buyer":"农业技术推广中心、农业农村局","amount":"购置：数十万–数百万；服务：每亩 15–25 元","delivery":"设备或“飞防 + 药剂”服务包","repeat":"极高","rep":3},
 {"cat":"info","area":"重点县市（张家口、北安、河南、西安等）","crop":"全产业链 / 农情监测","season":"无明显农时","months":[],"buyer":"农业农村局、信息中心","amount":"数百万–数千万（个别上亿）","delivery":"平台建设 + 设备 + 3–5 年运维","repeat":"中高","rep":2},
 {"cat":"flow","area":"批发市场所在地、产销对接节点","crop":"生鲜 / 粮油流通","season":"无明显农时","months":[],"buyer":"地方国企、农业农村部门","amount":"数百万级运营服务为主","delivery":"平台 + 运维 + 数据服务","repeat":"中","rep":1}
];
// 对话给出的宏观数字（2025 年，来源：用户 Grok 对话，未独立核验）
var MACRO = {"mechRate":76.82,"tractors":1999,"combines":174.5,"cornHarvesters":72.5,"drones":30.59,"droneGrowth":52.26,"droneArea":4.6,"serviceIncome":4852.7,"serviceArea":79.76,"sprayPrice":[15,25],"droneSubsidy":[6000,14400]};
var RECORDS = [{"amount":null,"id":"M01","cat":"mach","name":"兴县现代农业发展服务中心农村集体经济组织农业装备采购","prov":"山西","buyer":"农业发展服务中心","crop":"玉米、土豆等","budget":null,"deal":80.84,"amt":"成交","items":"挖掘机、拖拉机、平地机、玉米脱粒机、土豆收获机、植保无人机","delivery":"设备交付","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"M02","cat":"mach","name":"明水县通泉乡第二批农机具采购","prov":"黑龙江","buyer":"乡镇政府","crop":"粮油作物","budget":null,"deal":847.59,"amt":"成交","items":"大型拖拉机多台","delivery":"设备交付","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"M03","cat":"mach","name":"墨玉县扎瓦镇4个村壮大村集体农机采购（三次）","prov":"新疆","buyer":"村集体","crop":"粮油作物","budget":null,"deal":186.3,"amt":"成交","items":"农机","delivery":"设备交付","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"M04","cat":"mach","name":"桦南县社会化服务农机具采购","prov":"黑龙江","buyer":"农业农村部门","crop":"粮油作物","budget":null,"deal":1082,"amt":"成交","items":"农机具","delivery":"设备交付","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"M05","cat":"mach","name":"陇西县农机合作社农业机械采购","prov":"甘肃","buyer":"合作社","crop":"粮油作物","budget":598,"deal":null,"amt":"预算","items":"农业机械","delivery":"设备交付","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"D01","cat":"drone","name":"宁县农业技术推广中心村级植保新装备（二次）","prov":"甘肃","buyer":"农业技术推广中心","crop":"小麦、玉米","budget":500,"deal":484,"amt":"预算 + 成交（约）","items":"50 公斤级、70 公斤级多旋翼植保无人机数十架","delivery":"设备交付","src":"用户 Grok 对话，未独立核验"},
{"amount":75,"id":"D02","cat":"drone","name":"河南陕州区小麦“一喷三防”飞防服务","prov":"河南","buyer":"农业农村局","crop":"小麦","budget":null,"deal":null,"amt":"金额（对话未说明是预算还是成交）","items":"飞防服务","delivery":"飞防 + 药剂服务包，按亩次计价","src":"用户 Grok 对话，未独立核验"},
{"amount":68,"id":"D03","cat":"drone","name":"安阳县玉米飞防服务","prov":"河南","buyer":"农业农村局","crop":"玉米","budget":null,"deal":null,"amt":"金额（对话未说明是预算还是成交）","items":"飞防服务","delivery":"按亩次计价","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"D04","cat":"drone","name":"吉林昌邑区玉米大斑病飞防","prov":"吉林","buyer":"农业农村局","crop":"玉米","budget":null,"deal":null,"amt":"对话未给金额","items":"飞防服务","delivery":"按亩次计价","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"I01","cat":"info","name":"张家口市域农业全产业链信息化","prov":"河北","buyer":"农业农村局","crop":"全产业链","budget":15500,"deal":null,"amt":"预算","items":"平台建设","delivery":"平台 + 设备 + 运维","src":"用户 Grok 对话，未独立核验"},
{"amount":1100,"id":"I02","cat":"info","name":"北安市国家现代农业信息化（数字农业指挥 + 低空感知 + 大豆基地平台）","prov":"黑龙江","buyer":"农业农村局","crop":"大豆","budget":null,"deal":null,"amt":"约（对话未说明是预算还是成交）","items":"指挥平台、低空感知","delivery":"平台 + 设备","src":"用户 Grok 对话，未独立核验"},
{"amount":null,"id":"I03","cat":"info","name":"河南省农业农村厅 2025–2027 年信息化服务","prov":"河南","buyer":"农业农村厅","crop":"数字乡村、农田数字化","budget":4101,"deal":null,"amt":"预算","items":"多包：数字乡村、数据治理、农田数字化","delivery":"3 年服务","src":"用户 Grok 对话，未独立核验"},
{"amount":67,"id":"I04","cat":"info","name":"西安市农业信息入村运维","prov":"陕西","buyer":"农业农村局","crop":"—","budget":null,"deal":null,"amt":"金额（对话未说明是预算还是成交）","items":"运维","delivery":"运维服务","src":"用户 Grok 对话，未独立核验"}];
if (typeof module !== 'undefined') module.exports = { CAT, SCENES, MACRO, RECORDS };
