// 生成试跑用标题集：13 条对话样本 + 10 条构造标题（测试用，非真实公告），group 为人工标注的“同一采购序列”
const { RECORDS } = require('../data/records.js'); const fs = require('fs');
const rows = RECORDS.map(r => ({ id: r.id, name: r.name, prov: r.prov, buyer: r.buyer, group: r.id, kind: '对话样本' }));
const C = [
 ['C01', '宁县农业技术推广中心村级植保新装备采购项目', '甘肃', '农业技术推广中心', 'D01'],
 ['C02', '墨玉县扎瓦镇4个村壮大村集体农机采购', '新疆', '村集体', 'M03'],
 ['C03', '墨玉县扎瓦镇4个村壮大村集体农机采购（二次）', '新疆', '村集体', 'M03'],
 ['C04', '明水县通泉乡第一批农机具采购', '黑龙江', '乡镇政府', 'M02'],
 ['C05', '桦南县社会化服务农机具采购（二次）', '黑龙江', '农业农村部门', 'M04'],
 ['C06', '安阳县玉米病虫害飞防服务项目', '河南', '农业农村局', 'D03'],
 ['C07', '西安市农业信息入村运维服务（续签）', '陕西', '农业农村局', 'I04'],
 ['C08', '陇西县农机合作社农业机械采购（二次）', '甘肃', '合作社', 'M05'],
 ['C09', '明水县通泉乡农村道路维修采购', '黑龙江', '乡镇政府', 'X1'],
 ['C10', '宁县农村饮水安全工程采购', '甘肃', '农业农村局', 'X2']
].map(([id, name, prov, buyer, group]) => ({ id, name, prov, buyer, group, kind: '构造（测试用，非真实公告）' }));
const all = rows.concat(C); fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/titles.json', JSON.stringify(all, null, 1));
let truth = 0; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (all[i].group === all[j].group) truth++;
console.log(all.length, 'rows,', truth, 'true pairs');
