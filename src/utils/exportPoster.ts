import { ARCHETYPES } from '../data/archetypes';
import { AGE_GROUP_LABELS, CAMP_THEME_LABELS, DIMENSIONS } from '../data/dimensions';
import { AssessmentRecord } from '../types/assessment';
import { formatRecordDate, getCourseLogsNewestFirst, getTierColor } from './scoring';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines: string[] = [];
  let line = '';

  for (const char of text.replace(/\s+/g, ' ').trim()) {
    const candidate = line + char;
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }

    if (lines.length === maxLines - 1) {
      const chars = Array.from(line.trimEnd());
      while (ctx.measureText(`${chars.join('')}…`).width > maxWidth && chars.length > 0) {
        chars.pop();
      }
      lines.push(`${chars.join('')}…`);
      return lines;
    }

    lines.push(line.trimEnd());
    line = char.trimStart();
  }
  if (line) lines.push(line);
  return lines;
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  firstBaseline: number,
  lineHeight: number
) {
  lines.forEach((line, index) => ctx.fillText(line, x, firstBaseline + index * lineHeight));
}

export function exportReportPoster(record: AssessmentRecord): boolean {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    drawReportPoster(canvas, ctx, record);
    const dataUrl = canvas.toDataURL('image/png');
    if (!dataUrl.startsWith('data:image/png;base64,')) return false;

    const link = document.createElement('a');
    link.download = `${record.profile.studentName}-八维素养报告.png`;
    link.href = dataUrl;
    link.hidden = true;
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
    }
    return true;
  } catch {
    return false;
  }
}

function drawReportPoster(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  record: AssessmentRecord
) {
  const width = 1080;
  const pad = 52;
  const textWidth = width - pad * 2 - 64;
  const fontStack = '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const numFont = '"Fredoka", "Plus Jakarta Sans", "Noto Sans SC", sans-serif';
  const archetype = ARCHETYPES[record.archetypeId] || ARCHETYPES.creativity;
  const ageLabel = AGE_GROUP_LABELS[record.profile.ageGroup].title;
  const campLabel = CAMP_THEME_LABELS[record.profile.campTheme].title;
  const totalGain = record.overallScore - record.baselineOverall;

  const latestSession = getCourseLogsNewestFirst(record.courseLogs)[0];
  const title = latestSession
    ? `最近课堂观察：${latestSession.courseTitle}`
    : '初始素养评估总结与进阶建议';
  const teachers = latestSession?.evaluations.map((evaluation) => evaluation.teacherName).join('、');
  const noteBody = latestSession
    ? latestSession.evaluations
        .map((evaluation) => evaluation.comment && `${evaluation.teacherName}：${evaluation.comment}`)
        .filter(Boolean)
        .join('  ') || archetype.summary
    : `${archetype.summary} 建议结合后续工坊实操与团队路演，持续记录八维成长变化。`;

  const studentFont = `600 20px ${fontStack}`;
  const titleFont = `800 22px ${fontStack}`;
  const bodyFont = `500 20px ${fontStack}`;
  ctx.font = studentFont;
  const nameLines = wrapText(ctx, record.profile.studentName, textWidth - 4, 2);
  ctx.font = titleFont;
  const titleLines = wrapText(ctx, title, textWidth, 5);
  ctx.font = bodyFont;
  const teacherLines = teachers ? wrapText(ctx, `导师：${teachers}`, textWidth, 5) : [];
  const noteLines = wrapText(ctx, noteBody, textWidth, 4);

  const titleBaseline = 1560;
  const titleLineHeight = 30;
  const teacherLineHeight = 28;
  const noteLineHeight = 34;
  const teacherBaseline = titleBaseline + (titleLines.length - 1) * titleLineHeight + 34;
  const noteBaseline = teacherBaseline + teacherLines.length * teacherLineHeight + 6;
  const feedbackBottom = Math.max(1760, noteBaseline + (noteLines.length - 1) * noteLineHeight + 32);
  const height = feedbackBottom + 100;
  canvas.width = width;
  canvas.height = height;

  // Warm sunlit studio background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#E8F3FF');
  bgGrad.addColorStop(0.5, '#F7FAFF');
  bgGrad.addColorStop(1, '#FFF7EB');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Top Header Banner (Deep Cobalt-Slate Gradient)
  drawRoundedRect(ctx, pad, 46, width - pad * 2, 162, 24);
  const headerGrad = ctx.createLinearGradient(pad, 46, width - pad, 208);
  headerGrad.addColorStop(0, '#1E3A8A');
  headerGrad.addColorStop(1, '#2563EB');
  ctx.fillStyle = headerGrad;
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 34px ${fontStack}`;
  ctx.fillText('问造社 Ask-8D™ · 少儿科创综合素养报告', pad + 34, 103);

  ctx.fillStyle = '#BFDBFE';
  ctx.font = studentFont;
  drawLines(ctx, nameLines, pad + 34, 137, 24);
  ctx.fillText(`${ageLabel} · ${formatRecordDate(record.updatedAt)}`, pad + 34, 187);

  // Archetype + Composite Score Card
  drawRoundedRect(ctx, pad, 236, width - pad * 2, 194, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  drawRoundedRect(ctx, pad + 32, 266, 164, 36, 18);
  ctx.fillStyle = archetype.badgeColor;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 17px ${fontStack}`;
  ctx.fillText('科创潜质画像', pad + 60, 290);

  ctx.fillStyle = '#0F172A';
  ctx.font = `900 42px ${fontStack}`;
  ctx.fillText(archetype.title, pad + 32, 350);

  ctx.fillStyle = '#475569';
  ctx.font = `500 19px ${fontStack}`;
  ctx.fillText(
    `${campLabel}  ·  初始评估 ${record.baselineOverall} 分  ·  累计 ${record.courseLogs.length} 节课堂观察`,
    pad + 32,
    394
  );

  // Score Dial Box (Warm Sunlit Amber)
  drawRoundedRect(ctx, width - pad - 220, 260, 188, 146, 20);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#FDE68A';
  ctx.stroke();

  ctx.fillStyle = '#854D0E';
  ctx.font = `700 18px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText('综合素养指数', width - pad - 126, 294);

  ctx.fillStyle = '#1D4ED8';
  ctx.font = `800 56px ${numFont}`;
  ctx.fillText(String(record.overallScore), width - pad - 126, 356);

  ctx.fillStyle = '#059669';
  ctx.font = `700 18px ${fontStack}`;
  ctx.fillText(totalGain > 0 ? `累计进阶 +${totalGain}` : '初始能力档案', width - pad - 126, 390);
  ctx.textAlign = 'left';

  // Dual-layer Radar Card
  drawRoundedRect(ctx, pad, 456, width - pad * 2, 514, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  const cx = width / 2;
  const cy = 706;
  const radius = 172;
  const count = DIMENSIONS.length;

  [20, 40, 60, 80, 100].forEach((step) => {
    const r = (radius * step) / 100;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = step === 100 ? '#CBD5E1' : '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Baseline Polygon
  ctx.save();
  ctx.beginPath();
  DIMENSIONS.forEach((dim, i) => {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const r = (radius * record.baselineScores[dim.id]) / 100;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(234, 88, 12, 0.10)';
  ctx.fill();
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = '#EA580C';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  // Current Growth Polygon
  ctx.beginPath();
  DIMENSIONS.forEach((dim, i) => {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const r = (radius * record.scores[dim.id]) / 100;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(29, 78, 216, 0.18)';
  ctx.fill();
  ctx.strokeStyle = '#1D4ED8';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  DIMENSIONS.forEach((dim, i) => {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const score = record.scores[dim.id];
    const r = (radius * score) / 100;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;

    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fillStyle = dim.color;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    const lx = cx + Math.cos(angle) * (radius + 48);
    const ly = cy + Math.sin(angle) * (radius + 36);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 20px ${fontStack}`;
    ctx.fillText(dim.name, lx, ly);
    ctx.fillStyle = dim.color;
    ctx.font = `700 18px ${numFont}`;
    const gain = record.totalGrowthByDimension[dim.id];
    ctx.fillText(gain > 0 ? `${score} (+${gain})` : `${score}分`, lx, ly + 24);
  });
  ctx.textAlign = 'left';

  // Legend
  ctx.font = `600 17px ${fontStack}`;
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(cx - 190, 938, 22, 5);
  ctx.fillStyle = '#475569';
  ctx.fillText('当前综合表现', cx - 158, 946);

  ctx.fillStyle = '#EA580C';
  ctx.fillRect(cx + 18, 938, 22, 5);
  ctx.fillStyle = '#475569';
  ctx.fillText('初始评估基线', cx + 50, 946);

  // Stacked 8 Dimension Bars
  drawRoundedRect(ctx, pad, 996, width - pad * 2, 492, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = `800 24px ${fontStack}`;
  ctx.fillText('Ask-8D 八维素养指标与进阶轨迹', pad + 32, 1044);

  DIMENSIONS.forEach((dim, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = pad + 32 + col * 468;
    const y = 1090 + row * 98;
    const diag = record.diagnoses[dim.id];

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 20px ${fontStack}`;
    ctx.fillText(dim.name, x, y);

    ctx.fillStyle = getTierColor(diag.tier);
    ctx.font = `700 16px ${fontStack}`;
    ctx.fillText(diag.tier, x + 122, y - 1);

    ctx.textAlign = 'right';
    ctx.fillStyle = dim.color;
    ctx.font = `700 22px ${numFont}`;
    ctx.fillText(
      diag.growthPoints > 0 ? `${diag.score} (+${diag.growthPoints})` : `${diag.score}分`,
      x + 436,
      y
    );
    ctx.textAlign = 'left';

    const barW = 436;
    drawRoundedRect(ctx, x, y + 18, barW, 12, 6);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();

    drawRoundedRect(ctx, x, y + 18, Math.max(20, (barW * diag.baselineScore) / 100), 12, 6);
    ctx.fillStyle = '#94A3B8';
    ctx.fill();

    if (diag.growthPoints > 0) {
      drawRoundedRect(ctx, x, y + 18, Math.max(24, (barW * diag.score) / 100), 12, 6);
      ctx.fillStyle = dim.color;
      ctx.fill();
      drawRoundedRect(ctx, x, y + 18, Math.max(20, (barW * diag.baselineScore) / 100), 12, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fill();
    }
  });

  // Latest Class Feedback Card
  drawRoundedRect(ctx, pad, 1514, width - pad * 2, feedbackBottom - 1514, 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = titleFont;
  drawLines(ctx, titleLines, pad + 32, titleBaseline, titleLineHeight);

  ctx.fillStyle = '#334155';
  ctx.font = bodyFont;
  drawLines(ctx, teacherLines, pad + 32, teacherBaseline, teacherLineHeight);
  drawLines(ctx, noteLines, pad + 32, noteBaseline, noteLineHeight);

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = `600 18px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    '问造社 Ask & Innovation  |  Ask-8D™ 青少年科创素养发展模型（学术坐标映射 OECD 2030 · ISTE · NGSS）',
    width / 2,
    height - 46
  );
}
