/**
 * 博查 (Bocha) Web Search API 封装
 *
 * Endpoint: https://api.bochaai.com/v1/web-search
 *
 * 用于 Agent 采集竞品公开信息
 */

const BOCHA_BASE = 'https://api.bochaai.com/v1/web-search';

function getApiKey(): string {
  return process.env.BOCHA_API_KEY || '';
}

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  source: string;
  date?: string;
}

export interface SearchResponse {
  results: SearchResult[];
  totalCount: number;
}

/**
 * 执行 Web 搜索
 */
export async function webSearch(
  query: string,
  options: { count?: number; freshness?: string } = {}
): Promise<SearchResponse> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('BOCHA_API_KEY not configured');

  const res = await fetch(BOCHA_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      query,
      count: options.count ?? 10,
      freshness: options.freshness || 'noLimit', // noLimit, pastDay, pastWeek, pastMonth, pastYear
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Bocha API error ${res.status}: ${err}`);
  }

  const data = await res.json() as any;
  const raw = data.data?.webPages?.value || data.data?.pages || data.webPages?.value || data.results || [];

  const results: SearchResult[] = raw.map((r: any) => ({
    title: r.name || r.title || '',
    snippet: r.snippet || r.summary || r.description || '',
    url: r.url || r.link || '',
    source: r.siteName || extractDomain(r.url || r.link || ''),
    date: r.datePublished || r.dateLastCrawled || r.date || '',
  }));

  return {
    results,
    totalCount: data.data?.webPages?.totalEstimatedMatches || data.data?.totalCount || results.length,
  };
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return '未知来源';
  }
}

/**
 * 针对竞品分析优化的搜索：对每个竞品+维度组合搜索
 */
export async function searchCompetitor(
  competitor: string,
  dimensions: string[],
  options?: { count?: number }
): Promise<{ competitor: string; dimension: string; results: SearchResult[] }[]> {
  const allResults: { competitor: string; dimension: string; results: SearchResult[] }[] = [];

  for (const dim of dimensions.slice(0, 3)) { // 每竞品最多搜3个维度
    const query = `${competitor} ${dim} 2024 2025`;
    try {
      const res = await webSearch(query, { count: options?.count ?? 5, freshness: 'pastYear' });
      allResults.push({ competitor, dimension: dim, results: res.results });
    } catch (e: any) {
      console.error(`搜索失败 [${competitor}][${dim}]:`, e.message);
      allResults.push({ competitor, dimension: dim, results: [] });
    }
  }

  return allResults;
}
