// TestFlight 模块 — 测试组 + 测试员管理
import { ascGet, ascPost, ascDelete, ascPatch, ascGetAll } from './client';

// ====== 类型定义 ======

export interface BetaGroup {
  type: 'betaGroups';
  id: string;
  attributes: {
    name: string;
    isInternalGroup: boolean;
    publicLinkEnabled: boolean;
    publicLinkLimit: number | null;
    publicLink: string | null;
    feedbackEnabled: boolean;
    createdDate: string;
  };
}

export interface BetaTester {
  type: 'betaTesters';
  id: string;
  attributes: {
    firstName: string | null;
    lastName: string | null;
    email: string;
    inviteType: string;
    state: string;
  };
}

// ====== 测试组 API ======

// 获取 App 的所有测试组
export async function listBetaGroups(appId: string) {
  return ascGetAll<BetaGroup>(
    `/v1/apps/${appId}/betaGroups`,
    {
      'fields[betaGroups]': 'name,isInternalGroup,publicLinkEnabled,publicLinkLimit,publicLink,feedbackEnabled,createdDate',
    }
  );
}

// 创建测试组
export async function createBetaGroup(appId: string, name: string) {
  return ascPost<BetaGroup>('/v1/betaGroups', {
    data: {
      type: 'betaGroups',
      attributes: { name },
      relationships: {
        app: { data: { type: 'apps', id: appId } },
      },
    },
  });
}

// 删除测试组
export async function deleteBetaGroup(groupId: string) {
  return ascDelete(`/v1/betaGroups/${groupId}`);
}

// ====== 测试员 API ======

// 获取测试组的所有测试员
export async function listBetaTesters(groupId: string) {
  return ascGetAll<BetaTester>(
    `/v1/betaGroups/${groupId}/betaTesters`,
    {
      'fields[betaTesters]': 'firstName,lastName,email,inviteType,state',
    }
  );
}

// 添加测试员到测试组（通过邮箱创建）
export async function addBetaTester(
  groupId: string,
  email: string,
  firstName?: string,
  lastName?: string
) {
  return ascPost<BetaTester>('/v1/betaTesters', {
    data: {
      type: 'betaTesters',
      attributes: { email, firstName, lastName },
      relationships: {
        betaGroups: {
          data: [{ type: 'betaGroups', id: groupId }],
        },
      },
    },
  });
}

// 从测试组移除测试员
export async function removeBetaTesterFromGroup(
  groupId: string,
  testerId: string
) {
  return ascDelete(
    `/v1/betaGroups/${groupId}/relationships/betaTesters`
  );
}

// 批量添加测试员到测试组
export async function bulkAddTesters(
  groupId: string,
  testers: Array<{ email: string; firstName?: string; lastName?: string }>
) {
  // Apple API 不支持真正的批量创建，逐个添加
  const results = await Promise.allSettled(
    testers.map((tester) =>
      addBetaTester(groupId, tester.email, tester.firstName, tester.lastName)
    )
  );

  const succeeded = results.filter((r) => r.status === 'fulfilled').length;
  const failed = results.filter((r) => r.status === 'rejected').length;

  return { succeeded, failed, total: testers.length };
}
