// App Store Connect API 客户端 — 统一封装所有 API 请求
// 基础 URL：https://api.appstoreconnect.apple.com/v1
// 所有请求自动附加 JWT Bearer Token
import { getToken } from './auth';

const BASE_URL = 'https://api.appstoreconnect.apple.com';

// API 响应的通用结构（Apple 使用 JSON:API 规范）
export interface ASCResponse<T> {
  data: T;
  included?: unknown[];
  links?: { self: string; next?: string };
  meta?: { paging?: { total: number } };
}

// API 错误响应结构
export interface ASCError {
  errors: Array<{
    status: string;
    code: string;
    title: string;
    detail: string;
  }>;
}

// 通用 GET 请求（支持自动分页）
export async function ascGet<T>(
  path: string,
  params?: Record<string, string>
): Promise<ASCResponse<T>> {
  const token = await getToken();

  // 构建查询参数
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url.toString(), {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json() as ASCError;
    throw new Error(
      error.errors?.[0]?.detail || `API error: ${response.status}`
    );
  }

  return response.json() as Promise<ASCResponse<T>>;
}

// 获取所有页面的数据（自动处理分页）
export async function ascGetAll<T>(
  path: string,
  params?: Record<string, string>
): Promise<T[]> {
  const allData: T[] = [];
  let nextUrl: string | undefined = undefined;

  // 第一次请求
  const firstResponse = await ascGet<T[]>(path, params);
  allData.push(...firstResponse.data);
  nextUrl = firstResponse.links?.next;

  // 自动翻页直到没有更多数据
  while (nextUrl) {
    const token = await getToken();
    const response = await fetch(nextUrl, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) break;

    const data = await response.json() as ASCResponse<T[]>;
    allData.push(...data.data);
    nextUrl = data.links?.next;
  }

  return allData;
}

// 通用 PATCH 请求（更新资源）
export async function ascPatch<T>(
  path: string,
  body: unknown
): Promise<ASCResponse<T>> {
  const token = await getToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json() as ASCError;
    throw new Error(
      error.errors?.[0]?.detail || `API error: ${response.status}`
    );
  }

  return response.json() as Promise<ASCResponse<T>>;
}

// 通用 POST 请求（创建资源）
export async function ascPost<T>(
  path: string,
  body: unknown
): Promise<ASCResponse<T>> {
  const token = await getToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json() as ASCError;
    throw new Error(
      error.errors?.[0]?.detail || `API error: ${response.status}`
    );
  }

  return response.json() as Promise<ASCResponse<T>>;
}

// 通用 DELETE 请求
export async function ascDelete(path: string): Promise<void> {
  const token = await getToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json() as ASCError;
    throw new Error(
      error.errors?.[0]?.detail || `API error: ${response.status}`
    );
  }
}
