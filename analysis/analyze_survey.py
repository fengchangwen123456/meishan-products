# -*- coding: utf-8 -*-
"""
眉山好物 · 喜好问卷 Python 数据分析脚本
只使用 Python 标准库，无需安装 pandas 等第三方包即可运行。

用法：
  1. 命令行直接运行（在终端打印报告，并生成 analysis/report.html）：
     python analysis/analyze_survey.py
  2. 指定数据文件并生成指定位置的 HTML 报告：
     python analysis/analyze_survey.py --input analysis/survey.json --html analysis/report.html
  3. 以 JSON 输出分析结果（供 Node.js 后端 /api/admin/analysis 接口调用）：
     python analysis/analyze_survey.py --json
"""

import argparse
import html
import json
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

# 与后端 server.js 保持一致的问卷选项（用于补全 0 票选项和排序）
TASTES = ['麻辣酸甜', '清甜多汁', '茶香回甘', '软糯香甜']
EXPERIENCES = ['果园采摘', '茶园品茗', '竹编研学', '泡菜工坊']

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
DEFAULT_INPUT = PROJECT_ROOT / 'analysis' / 'survey.json'
DEFAULT_META = SCRIPT_DIR / 'products_meta.json'
DEFAULT_HTML = SCRIPT_DIR / 'report.html'


def load_votes(input_path):
    """读取服务器保存的问卷 JSON 文件，文件不存在或内容异常时返回空列表。"""
    path = Path(input_path)
    if not path.exists():
        return []
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
        return [item for item in data if isinstance(item, dict)] if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def load_products(meta_path):
    """读取 18 款好物的静态元数据，返回按 id 索引的字典。"""
    data = json.loads(Path(meta_path).read_text(encoding='utf-8'))
    return {item['id']: item for item in data}


def percent(part, total):
    """计算百分比，保留 1 位小数；总数为 0 时返回 0.0 避免除零错误。"""
    return round(part / total * 100, 1) if total else 0.0


def mask_email(email):
    """管理员明细中的邮箱脱敏，例如 dongpo@mail.com -> do***@mail.com。"""
    if not email or '@' not in email:
        return '未填写'
    local, domain = email.split('@', 1)
    prefix = local[:2] if len(local) >= 2 else local[:1]
    return f'{prefix}***@{domain}'


def format_time(iso_text):
    """把服务器保存的 ISO 时间转成北京时间字符串，并提取 YYYY-MM-DD 日期用于趋势统计。"""
    if not iso_text or not isinstance(iso_text, str):
        return '未知时间', ''
    try:
        dt = datetime.fromisoformat(iso_text.replace('Z', '+00:00')).astimezone()
        return dt.strftime('%Y-%m-%d %H:%M'), dt.strftime('%Y-%m-%d')
    except ValueError:
        return iso_text[:16], ''


def rank_products(votes, products):
    """按得票数从高到低排全部好物；票数相同时保持 products 原有顺序。"""
    counts = Counter(v.get('favorite', '') for v in votes)
    total = len(votes)
    ordered = sorted(products.values(), key=lambda p: -counts.get(p['id'], 0))
    ranking = []
    for index, p in enumerate(ordered, start=1):
        count = counts.get(p['id'], 0)
        ranking.append({
            'rank': index,
            'id': p['id'],
            'name': p['name'],
            'emoji': p['emoji'],
            'origin': p['origin'],
            'categoryName': p['categoryName'],
            'categoryShort': p['categoryShort'],
            'count': count,
            'percent': percent(count, total),
        })
    return ranking


def build_insights(votes, ranking, category_stats, taste_cross, experience_stats, email_count, zero_products, top_exp_info):
    """根据计算结果动态生成中文洞察文字，数据变化时结论也会跟着变。"""
    total = len(votes)
    if total == 0:
        return [
            '当前还没有收到有效问卷，建议先通过网站首页或详情页入口提交几份问卷，再点击“重新运行 Python 分析”。',
            '演示建议：分别从东坡泡菜、丹棱不知火丑柑等详情页点“喜欢它？填个问卷”进入，可直接验证自动带入效果。'
        ]

    insights = []
    unique_names = len({v.get('nickname', '').strip() for v in votes if v.get('nickname', '').strip()})
    liked_kinds = sum(1 for item in ranking if item['count'] > 0)
    insights.append(
        f'样本概览：共收到 {total} 份有效问卷（去重昵称 {unique_names} 个），18 款好物中已有 {liked_kinds} 款获得投票，'
        f'平均每份问卷勾选 {sum(len(v.get("experience") or []) for v in votes) / total:.1f} 个体验项目。'
    )

    top = ranking[0]
    second = ranking[1] if len(ranking) > 1 else None
    if top['count'] > 0 and second and second['count'] == top['count'] and second['count'] > 0:
        insights.append(
            f'人气冠军出现并列：「{top["name"]}」与「{second["name"]}」同获 {top["count"]} 票（各占 {top["percent"]}%）。'
            f'建议在线下推介时把这两款打包成“招牌双拼”试吃组合。'
        )
    elif top['count'] > 0:
        gap = top['count'] - second['count'] if second else top['count']
        insights.append(
            f'明星单品：「{top["name"]}」（{top["origin"]}）以 {top["count"]} 票（{top["percent"]}%）排名第一，'
            f'领先第二名「{second["name"] if second else "无"}」{gap} 票，可作为首页主视觉和线下摊位的主推招牌。'
        )

    lead_cat = category_stats[0]
    runner_cat = category_stats[1] if len(category_stats) > 1 else None
    if lead_cat['count'] > 0:
        diff = round(lead_cat['percent'] - (runner_cat['percent'] if runner_cat else 0), 1)
        insights.append(
            f'栏目热度：「{lead_cat["name"]}」合计获得 {lead_cat["count"]} 票（{lead_cat["percent"]}%），'
            f'比第二名「{runner_cat["short"] if runner_cat else "无"}」高 {diff} 个百分点，说明用户当前对这一类好物的兴趣更集中。'
        )

    active_crosses = [c for c in taste_cross if c['groupCount'] > 0 and c['top'] is not None]
    active_cross = max(active_crosses, key=lambda c: c['groupCount']) if active_crosses else None
    if active_cross:
        t_top = active_cross['top']
        insights.append(
            f'口味交叉规律：选择人数最多的口味是「{active_cross["taste"]}」（{active_cross["groupCount"]} 人选择），'
            f'这批用户最集中投给「{t_top["name"]}」（占该口味人群的 {t_top["percentInGroup"]}%）。'
            f'做口味套餐或文案时，可按“口味标签”而非单纯品类分组推荐。'
        )

    exp_top = max(experience_stats, key=lambda item: item['count'])
    if top_exp_info and exp_top['count'] > 0:
        insights.append(
            f'体验转化建议：用户最想要的体验是「{exp_top["name"]}」（{exp_top["count"]} 人选择，渗透率 {exp_top["percent"]}%）；'
            f'而给冠军好物「{top["name"]}」投票的人最想参加「{top_exp_info["name"]}」（占投它的用户 {top_exp_info["percent"]}%），'
            f'可设计“购特产 + 预约{top_exp_info["name"]}”的联动活动提升转化。'
        )

    zero_hint = f'另有 {len(zero_products)} 款好物暂时 0 票（如 {"、".join(p["name"] for p in zero_products[:3])}），' if zero_products else '18 款好物均已破零获得票数，'
    email_rate = percent(email_count, total)
    insights.append(
        f'触达与运营：选填邮箱的参与率为 {email_rate}%（{email_count}/{total} 人）。{zero_hint}'
        + ('可在问卷提交成功页附一张电子试吃券，鼓励用户主动留下邮箱接收后续活动通知。' if email_rate < 30 else '邮箱留资情况较好，可用于后续上新与产地活动推送。')
    )
    return insights



def analyze(votes, products):
    """核心分析函数：输入原始问卷列表与好物字典，输出全部统计结果字典。"""
    total = len(votes)
    ranking = rank_products(votes, products)
    top = ranking[0] if total and ranking[0]['count'] > 0 else None

    category_map = {}
    for p in products.values():
        key = p['category']
        if key not in category_map:
            category_map[key] = {'key': key, 'name': p['categoryName'], 'short': p['categoryShort'], 'count': 0}
    favorite_counts = Counter(v.get('favorite', '') for v in votes)
    for p in products.values():
        category_map[p['category']]['count'] += favorite_counts.get(p['id'], 0)
    category_stats = sorted(category_map.values(), key=lambda item: -item['count'])
    for item in category_stats:
        item['percent'] = percent(item['count'], total)

    taste_counts = Counter(v.get('taste') for v in votes)
    taste_stats = [{'name': name, 'count': taste_counts.get(name, 0), 'percent': percent(taste_counts.get(name, 0), total)} for name in TASTES]
    # 若历史数据里出现了列表之外的口味也统计进来，避免漏计
    for name, count in taste_counts.items():
        if name and name not in TASTES:
            taste_stats.append({'name': name, 'count': count, 'percent': percent(count, total)})

    exp_counts = Counter()
    for v in votes:
        exp_counts.update(set(v.get('experience') or []))
    experience_stats = [{'name': name, 'count': exp_counts.get(name, 0), 'percent': percent(exp_counts.get(name, 0), total)} for name in EXPERIENCES]
    experience_stats.sort(key=lambda item: -item['count'])

    # 交叉分析 1：每种口味的人，最偏爱哪几款好物（分母 = 该口味的人数）
    taste_cross = []
    for taste in TASTES:
        group = [v for v in votes if v.get('taste') == taste]
        f_count = Counter(v.get('favorite') for v in group)
        top_list = []
        for fid, cnt in sorted(f_count.items(), key=lambda kv: -kv[1])[:3]:
            meta = products.get(fid, {})
            top_list.append({
                'id': fid,
                'name': meta.get('name', fid),
                'count': cnt,
                'percentInGroup': percent(cnt, len(group)),
            })
        taste_cross.append({
            'taste': taste,
            'groupCount': len(group),
            'top': top_list[0] if top_list else None,
            'top3': top_list,
        })

    # 交叉分析 2：给冠军好物投票的人最想参加什么体验
    top_exp_info = None
    if top is not None:
        fans = [v for v in votes if v.get('favorite') == top['id']]
        fan_exp = Counter()
        for v in fans:
            fan_exp.update(set(v.get('experience') or []))
        if fan_exp:
            name, cnt = fan_exp.most_common(1)[0]
            top_exp_info = {'productName': top['name'], 'name': name, 'count': cnt, 'percent': percent(cnt, len(fans))}

    # 每日提交趋势：按北京时间日期聚合
    day_counts = Counter()
    times = []
    email_count = 0
    nicknames = set()
    exp_total_selected = 0
    recent_rows = []
    for v in votes:
        time_text, day = format_time(v.get('time'))
        if day:
            day_counts[day] += 1
        times.append(time_text)
        if v.get('email'):
            email_count += 1
        if v.get('nickname'):
            nicknames.add(v['nickname'].strip())
        exp_total_selected += len(v.get('experience') or [])

    daily_trend = [
        {'date': day, 'shortDate': day[5:], 'count': day_counts[day], 'percent': percent(day_counts[day], total)}
        for day in sorted(day_counts.keys())
    ]

    # 最近 20 条明细（新的排前面），邮箱统一脱敏
    for v in reversed(votes[-20:]):
        time_text, _ = format_time(v.get('time'))
        meta = products.get(v.get('favorite', ''), {})
        recent_rows.append({
            'nickname': v.get('nickname') or '匿名',
            'favoriteName': meta.get('name', v.get('favorite', '未知')),
            'taste': v.get('taste') or '未填',
            'experience': v.get('experience') or [],
            'emailMasked': mask_email(v.get('email', '')),
            'timeText': time_text,
        })

    avg_exp = round(exp_total_selected / total, 1) if total else 0
    email_rate = percent(email_count, total)
    zero_products = [p for p in ranking if p['count'] == 0]

    result = {
        'generatedAt': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'dataFileName': 'survey.json',
        'meta': {
            'total': total,
            'uniqueNicknames': len(nicknames),
            'likedKinds': sum(1 for p in ranking if p['count'] > 0),
            'zeroKinds': len(zero_products),
            'emailCount': email_count,
            'emailRate': email_rate,
            'avgExperience': avg_exp,
        },
        'topProduct': top,
        'topTaste': max(taste_stats, key=lambda item: item['count']) if total else None,
        'favoriteRanking': ranking,
        'categoryStats': category_stats,
        'tasteStats': taste_stats,
        'experienceStats': experience_stats,
        'tasteCross': taste_cross,
        'topExpInfo': top_exp_info,
        'dailyTrend': daily_trend,
        'insights': build_insights(votes, ranking, category_stats, taste_cross, experience_stats, email_count, zero_products, top_exp_info),
        'recentVotes': recent_rows,
    }
    return result


def print_console_report(r):
    """在终端打印适合人阅读的文本分析报告。"""
    line = '=' * 58
    print(line)
    print('眉山好物 · 喜好问卷数据分析报告（Python 生成）')
    print(f'生成时间：{r["generatedAt"]}   有效样本：{r["meta"]["total"]} 份')
    print(line)
    m = r['meta']
    print(f'去重昵称：{m["uniqueNicknames"]} 人 | 已获票好物：{m["likedKinds"]}/18 款 | 留邮箱率：{m["emailRate"]}% | 人均体验勾选：{m["avgExperience"]} 项')
    print('\n【一、好物人气排行榜 TOP 10】')
    for item in r['favoriteRanking'][:10]:
        bar = '█' * int(round(item['percent'] / 4))
        print(f'  {item["rank"]:>2}. {item["name"]:<10} {item["count"]:>3} 票 ({item["percent"]:>5}%) {bar}  [{item["categoryShort"]}]')
    print('\n【二、栏目热度对比】')
    for c in r['categoryStats']:
        print(f'  {c["name"]:<14} {c["count"]:>3} 票 ({c["percent"]}%)')
    print('\n【三、口味偏好分布】')
    for t in r['tasteStats']:
        print(f'  {t["name"]:<8} {t["count"]:>3} 票 ({t["percent"]}%)')
    print('\n【四、体验意向（多选渗透率）】')
    for e in r['experienceStats']:
        print(f'  {e["name"]:<8} {e["count"]:>3} 人 ({e["percent"]}%)')
    print('\n【五、口味交叉分析：每种口味最投哪款】')
    for cross in r['tasteCross']:
        if cross['top']:
            t = cross['top']
            print(f'  {cross["taste"]}（{cross["groupCount"]}人） -> {t["name"]}（{t["count"]} 票，占该组 {t["percentInGroup"]}%）')
        else:
            print(f'  {cross["taste"]} -> 暂无样本')
    print('\n【六、Python 自动洞察与建议】')
    for i, text in enumerate(r['insights'], start=1):
        print(f'  {i}. {text}')
    print(line)


def donut_svg(taste_stats):
    """用 Python 计算 SVG 圆环图各段的 stroke-dasharray / offset，返回完整 SVG 字符串。"""
    colors = ['#3c8c50', '#f0a83b', '#7ab648', '#d96b43', '#8e6cc9']
    radius = 52
    circumference = 2 * 3.14159265 * radius
    circles = []
    offset = 0.0
    for i, t in enumerate(taste_stats):
        seg = t['percent'] / 100 * circumference
        circles.append(
            f'<circle cx="70" cy="70" r="{radius}" fill="none" stroke="{colors[i % len(colors)]}" '
            f'stroke-width="20" stroke-dasharray="{seg:.2f} {max(circumference - seg, 0):.2f}" '
            f'stroke-dashoffset="{-offset:.2f}" transform="rotate(-90 70 70)"></circle>'
        )
        offset += seg
    return '<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="口味分布环形图">' + ''.join(circles) + '</svg>'


def bar_rows_html(items, name_key='name', unit='票'):
    rows = []
    for item in items:
        rows.append(
            f'<li><div class="bar-top"><span>{html.escape(str(item[name_key]))}</span>'
            f'<b>{item["count"]} {unit} · {item["percent"]}%</b></div>'
            f'<div class="bar-track"><i style="width:{min(item["percent"], 100)}%"></i></div></li>'
        )
    return ''.join(rows)


def render_html_report(r):
    """生成一份不依赖外网、可直接双击打开的独立 HTML 分析报告。"""
    esc = html.escape
    m = r['meta']
    top_name = esc(r['topProduct']['name']) if r['topProduct'] else '暂无'
    top_sub = f'{r["topProduct"]["count"]} 票 · {r["topProduct"]["percent"]}%' if r['topProduct'] else '等待第一份问卷'
    top_taste_name = esc(r['topTaste']['name']) if r['topTaste'] and r['topTaste']['count'] else '暂无'

    rank_rows = ''.join(
        f'<tr><td>{p["rank"]}</td><td><strong>{esc(p["name"])}</strong><small>{esc(p["categoryShort"])} · {esc(p["origin"])}</small></td>'
        f'<td>{p["count"]}</td><td>{p["percent"]}%</td></tr>'
        for p in r['favoriteRanking']
    )
    cross_cards = ''.join(
        f'<div class="card"><h3>{esc(c["taste"])} <small>（{c["groupCount"]} 人）</small></h3>'
        + (
            f'<p class="big">{esc(c["top"]["name"])}</p><p>占该口味人群 {c["top"]["percentInGroup"]}%（{c["top"]["count"]} 票）</p>'
            '<p class="muted">TOP3：' + '、'.join(f'{esc(x["name"])}({x["count"]}票)' for x in c['top3']) + '</p>'
            if c['top'] else '<p class="muted">暂无该口味样本</p>'
        ) + '</div>'
        for c in r['tasteCross']
    )
    max_trend = max((d['count'] for d in r['dailyTrend']), default=0) or 1
    trends = ''.join(
        f'<div class="trend-col"><span>{d["count"]}</span><div class="trend-bar-wrap"><i style="height:{max(d["count"] / max_trend * 120, 4):.0f}px"></i></div><small>{esc(d["shortDate"])}</small></div>'
        for d in r['dailyTrend']
    ) or '<p class="muted">暂无提交时间数据</p>'
    insights_html = ''.join(f'<li>{esc(text)}</li>' for text in r['insights'])
    detail_rows = ''.join(
        f'<tr><td>{esc(v["nickname"])}</td><td>{esc(v["favoriteName"])}</td><td>{esc(v["taste"])}</td>'
        f'<td>{esc("、".join(v["experience"]))}</td><td>{esc(v["emailMasked"])}</td><td>{esc(v["timeText"])}</td></tr>'
        for v in r['recentVotes']
    ) or '<tr><td colspan="6" class="muted">暂无提交记录</td></tr>'

    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>眉山好物 · Python 问卷数据分析报告</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; font-family: "Microsoft YaHei", "PingFang SC", sans-serif; background: #f3f8ef; color: #243b2b; line-height: 1.7; }}
  header {{ background: linear-gradient(135deg, #2f7a45, #4f9c5d); color: #fff; padding: 34px 20px; }}
  .wrap {{ max-width: 1080px; margin: 0 auto; }}
  header h1 {{ margin: 0 0 8px; font-size: 28px; }}
  header p {{ margin: 0; opacity: .92; font-size: 14px; }}
  main {{ padding: 24px 20px 50px; }}
  section {{ background: #fff; border-radius: 18px; padding: 24px; margin-bottom: 20px; box-shadow: 0 8px 24px rgba(40,90,50,.07); }}
  h2 {{ margin: 0 0 16px; font-size: 20px; border-left: 4px solid #3c8c50; padding-left: 10px; }}
  h3 {{ margin: 0 0 8px; font-size: 16px; }} h3 small {{ font-weight: normal; color: #6b7f70; }}
  .kpis {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }}
  .kpi {{ background: #f1f8ee; border-radius: 14px; padding: 16px; }}
  .kpi span {{ font-size: 13px; color: #5c7462; display: block; }}
  .kpi strong {{ font-size: 24px; color: #2b6e3d; display: block; margin-top: 4px; }}
  .kpi small {{ font-size: 12px; color: #6b7f70; }}
  .grid2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }}
  .grid4 {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }}
  .card {{ background: #f6faf3; border: 1px solid #dfeedd; border-radius: 14px; padding: 16px; }}
  .card .big {{ font-size: 20px; font-weight: 700; color: #2b6e3d; margin: 6px 0; }}
  .card p {{ margin: 4px 0; font-size: 13px; }}
  .muted {{ color: #75897b; font-size: 12.5px; }}
  ul.bars {{ list-style: none; padding: 0; margin: 0; }}
  ul.bars li {{ margin-bottom: 12px; }}
  .bar-top {{ display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 4px; }}
  .bar-track {{ height: 10px; background: #e8f1e3; border-radius: 99px; overflow: hidden; }}
  .bar-track i {{ display: block; height: 100%; background: linear-gradient(90deg, #4c9c5c, #2f7a45); border-radius: 99px; }}
  .donut-box {{ display: flex; align-items: center; gap: 22px; }}
  .insights {{ padding-left: 20px; margin: 0; }} .insights li {{ margin-bottom: 10px; }}
  .trend-box {{ display: flex; align-items: flex-end; gap: 12px; overflow-x: auto; min-height: 150px; }}
  .trend-col {{ text-align: center; min-width: 48px; font-size: 12px; }}
  .trend-bar-wrap {{ height: 120px; display: flex; align-items: flex-end; justify-content: center; }}
  .trend-bar-wrap i {{ display: block; width: 26px; background: #3c8c50; border-radius: 6px 6px 0 0; }}
  .table-wrap {{ overflow-x: auto; }}
  table {{ width: 100%; border-collapse: collapse; font-size: 13px; }}
  th, td {{ text-align: left; padding: 10px 8px; border-bottom: 1px solid #e5efe1; white-space: nowrap; }}
  th {{ background: #f1f8ee; }}
  td small {{ display: block; color: #75897b; }}
  footer {{ text-align: center; color: #6b7f70; font-size: 12px; padding-bottom: 28px; }}
  @media (max-width: 760px) {{ .kpis, .grid4 {{ grid-template-columns: repeat(2, 1fr); }} .grid2 {{ grid-template-columns: 1fr; }} }}
</style>
</head>
<body>
<header><div class="wrap"><h1>🌱 眉山好物 · 喜好问卷数据分析报告</h1><p>由 Python 标准库分析脚本 analyze_survey.py 自动生成 · 生成时间：{esc(r['generatedAt'])}</p></div></header>
<main class="wrap">
  <section class="kpis">
    <div class="kpi"><span>有效问卷总数</span><strong>{m['total']} 份</strong><small>去重昵称 {m['uniqueNicknames']} 人</small></div>
    <div class="kpi"><span>人气冠军好物</span><strong>{top_name}</strong><small>{top_sub}</small></div>
    <div class="kpi"><span>第一口味偏好</span><strong>{top_taste_name}</strong><small>留邮箱率 {m['emailRate']}%</small></div>
    <div class="kpi"><span>覆盖好物款数</span><strong>{m['likedKinds']} / 18</strong><small>{m['zeroKinds']} 款暂未获票</small></div>
  </section>

  <section><h2>核心洞察与运营建议（Python 自动生成）</h2><ol class="insights">{insights_html}</ol></section>

  <section class="grid2">
    <div><h2>口味偏好分布</h2><div class="donut-box">{donut_svg(r['tasteStats'])}<ul class="bars" style="flex:1">{bar_rows_html(r['tasteStats'])}</ul></div></div>
    <div><h2>最想体验项目（多选渗透率）</h2><ul class="bars">{bar_rows_html(r['experienceStats'], unit='人')}</ul><p class="muted">渗透率 = 选择该项人数 ÷ 问卷总人数（多选之和可超过 100%）</p></div>
  </section>

  <section><h2>四大栏目热度对比</h2><ul class="bars">{bar_rows_html(r['categoryStats'])}</ul></section>

  <section><h2>交叉分析：每种口味最偏爱哪款产品</h2><div class="grid4">{cross_cards}</div></section>

  <section><h2>每日问卷提交趋势</h2><div class="trend-box">{trends}</div></section>

  <section><h2>18 款好物完整人气排行</h2><div class="table-wrap"><table><thead><tr><th>排名</th><th>好物</th><th>票数</th><th>占比</th></tr></thead><tbody>{rank_rows}</tbody></table></div></section>

  <section><h2>最近提交明细（邮箱已脱敏）</h2><div class="table-wrap"><table><thead><tr><th>昵称</th><th>喜欢好物</th><th>口味</th><th>想体验</th><th>邮箱</th><th>提交时间</th></tr></thead><tbody>{detail_rows}</tbody></table></div></section>
</main>
<footer>眉山好物 · Web 应用开发Ⅰ 期末大作业 · Python 数据分析模块</footer>
</body>
</html>'''


def main():
    # 防止 Windows 终端默认 GBK 编码导致中文输出乱码或 JSON 解码失败
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')

    parser = argparse.ArgumentParser(description='眉山好物问卷 Python 数据分析')
    parser.add_argument('--input', default=str(DEFAULT_INPUT), help='问卷数据 JSON 文件路径')
    parser.add_argument('--meta', default=str(DEFAULT_META), help='好物元数据 JSON 文件路径')
    parser.add_argument('--json', action='store_true', help='只向标准输出打印 JSON 结果（供 Node.js 调用）')
    parser.add_argument('--html', default=None, help='把生成的 HTML 报告写入指定路径')
    args = parser.parse_args()

    votes = load_votes(args.input)
    products = load_products(args.meta)
    result = analyze(votes, products)
    result['dataFileName'] = Path(args.input).name

    if args.json:
        print(json.dumps(result, ensure_ascii=False))
        return

    html_path = Path(args.html) if args.html else DEFAULT_HTML
    html_path.parent.mkdir(parents=True, exist_ok=True)
    html_path.write_text(render_html_report(result), encoding='utf-8')
    if not args.html:
        print_console_report(result)
    print(f'HTML 分析报告已生成：{html_path}', file=sys.stderr)


if __name__ == '__main__':
    main()
