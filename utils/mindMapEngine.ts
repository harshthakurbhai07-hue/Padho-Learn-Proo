import type { ChapterData, ChapterMindMap, ExamType, MindMapBranch } from "../types";
import { ALL_CHAPTERS, CHAPTER_BY_ID } from "./syllabusData";
import { ALL_EXTRA_CHAPTERS } from "./examChapters";

const COMBINED_CHAPTERS: ChapterData[] = [...ALL_CHAPTERS, ...ALL_EXTRA_CHAPTERS];
const COMBINED_BY_ID: Record<string, ChapterData> = {
  ...CHAPTER_BY_ID,
  ...Object.fromEntries(ALL_EXTRA_CHAPTERS.map((c) => [c.id, c])),
};

const MAP_CACHE: Record<string, ChapterMindMap> = {};

export function getChapterMindMap(
  chapterId: string,
  exam: ExamType = "main"
): ChapterMindMap {
  const key = `${chapterId}::${exam}`;
  if (MAP_CACHE[key]) return MAP_CACHE[key];

  const ch = COMBINED_BY_ID[chapterId] ?? COMBINED_CHAPTERS[0];
  const pyqTotal = exam === "main" ? ch.pyqCountMain : ch.pyqCountAdv;
  const multiplier = exam === "main" ? 1 : 0.45;

  // Group 12 topics into 4 structured branches of 3+ topics each
  const branchTitles = [
    `${ch.name.split("&")[0].trim()} Fundamentals`,
    `Core Equations & ${ch.subject} Models`,
    `High-Yield Applications`,
    `Exceptions, Graphs & Exam Traps`,
  ];

  const branches: MindMapBranch[] = branchTitles.map((bTitle, bIdx) => {
    const chunkSize = Math.max(1, Math.ceil(ch.topics.length / 4));
    const slice = ch.topics.slice(bIdx * chunkSize, (bIdx + 1) * chunkSize);
    const effectiveSlice =
      slice.length > 0 ? slice : [ch.topics[bIdx % ch.topics.length]];
    const nodes = effectiveSlice.map((topic, tIdx) => {
      const hits = Math.max(
        1,
        Math.round(topic.frequency * multiplier * (exam === "advanced" ? 1.15 : 1))
      );
      const short =
        topic.name.length > 34 ? topic.name.slice(0, 32) + "…" : topic.name;
      return {
        id: `${ch.id}-${exam}-b${bIdx}-n${tIdx}`,
        title: topic.name,
        shortTitle: short,
        hits,
        isHot: topic.isHot || hits >= 5,
        theory: topic.theory,
        formula: topic.formula,
        example: topic.example,
        trap: topic.trap,
      };
    });

    // Add extra formula/trap leaf node on the first 2 branches so the tree feels rich
    if (bIdx < 2 && ch.keyFormulas[bIdx]) {
      const f = ch.keyFormulas[bIdx];
      nodes.push({
        id: `${ch.id}-${exam}-b${bIdx}-nf`,
        title: `Formula Focus: ${f.name}`,
        shortTitle: f.name.length > 30 ? f.name.slice(0, 28) + "…" : f.name,
        hits: Math.max(2, Math.round((pyqTotal / 12) * 0.9)),
        isHot: true,
        theory: `${f.name} is directly tested across ${ch.name} (${ch.ncertRef}). ${f.note}`,
        formula: f.expr,
        example: `Plug standard boundary data into ${f.expr} and cross-check dimensional/unit balance.`,
        trap: ch.examTraps[bIdx % ch.examTraps.length],
      });
    }

    const branchHits = nodes.reduce((s, n) => s + n.hits, 0);
    const sharePct = Math.max(
      10,
      Math.round((branchHits / Math.max(1, pyqTotal)) * 100)
    );

    return {
      id: `${ch.id}-${exam}-b${bIdx}`,
      title: bTitle,
      pyqHits: branchHits,
      chance2027: Math.min(95, sharePct + (bIdx === 0 ? 14 : 6)),
      nodes,
    };
  });

  const allNodes = branches.flatMap((b) =>
    b.nodes.map((n) => ({ ...n, branchId: b.id }))
  );
  const hotCount = allNodes.filter((n) => n.isHot).length;
  const repeatedCount = allNodes.filter((n) => !n.isHot && n.hits >= 2).length;
  const onceCount = Math.max(0, allNodes.length - hotCount - repeatedCount);

  const sorted = [...allNodes].sort((a, b) => b.hits - a.hits);
  const reviseFirstList = sorted.slice(0, 5).map((n) => ({
    nodeId: n.id,
    branchId: n.branchId,
    title: n.title,
    hits: n.hits,
  }));

  const map: ChapterMindMap = {
    chapterId: ch.id,
    exam,
    totalPyqs: pyqTotal,
    totalConcepts: allNodes.length,
    hotCount,
    repeatedCount,
    onceCount,
    chance2027: exam === "main" ? ch.chance2027 : Math.max(30, ch.chance2027 - 10),
    reviseFirstCount: Math.max(3, Math.ceil(allNodes.length * 0.4)),
    top10CoveragePct: Math.min(82, Math.max(32, Math.round(ch.chance2027 * 0.65))),
    branches,
    reviseFirstList,
  };

  MAP_CACHE[key] = map;
  return map;
}

export const MIND_MAP_STATS = {
  totalChapterMaps: COMBINED_CHAPTERS.length * 2,
  totalTopicsIndexed: COMBINED_CHAPTERS.reduce((s, c) => s + c.topics.length, 0),
};
