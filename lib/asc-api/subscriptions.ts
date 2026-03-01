// 订阅管理模块 — Subscription Group + Subscription API
import { ascGet, ascPost, ascPatch, ascDelete, ascGetAll } from './client';

// ====== 类型定义 ======

export interface SubscriptionGroup {
  type: 'subscriptionGroups';
  id: string;
  attributes: {
    referenceName: string;
  };
}

export interface Subscription {
  type: 'subscriptions';
  id: string;
  attributes: {
    name: string;
    productId: string;
    state: string;
    subscriptionPeriod: string;
    reviewNote?: string;
    groupLevel: number;
  };
}

export interface SubscriptionLocalization {
  type: 'subscriptionLocalizations';
  id: string;
  attributes: {
    locale: string;
    name?: string;
    description?: string;
  };
}

// ====== 订阅组 API ======

// 获取 App 的所有订阅组
export async function listSubscriptionGroups(appId: string) {
  return ascGetAll<SubscriptionGroup>(
    `/v1/apps/${appId}/subscriptionGroups`,
    {
      'fields[subscriptionGroups]': 'referenceName',
    }
  );
}

// 创建订阅组
export async function createSubscriptionGroup(appId: string, referenceName: string) {
  return ascPost<SubscriptionGroup>('/v1/subscriptionGroups', {
    data: {
      type: 'subscriptionGroups',
      attributes: { referenceName },
      relationships: {
        app: { data: { type: 'apps', id: appId } },
      },
    },
  });
}

// ====== 订阅项 API ======

// 获取订阅组的所有订阅
export async function listSubscriptions(groupId: string) {
  return ascGetAll<Subscription>(
    `/v1/subscriptionGroups/${groupId}/subscriptions`,
    {
      'fields[subscriptions]': 'name,productId,state,subscriptionPeriod,reviewNote,groupLevel',
    }
  );
}

// 创建订阅
export async function createSubscription(
  groupId: string,
  attributes: {
    name: string;
    productId: string;
    subscriptionPeriod: string;
    reviewNote?: string;
    groupLevel: number;
  }
) {
  return ascPost<Subscription>('/v1/subscriptions', {
    data: {
      type: 'subscriptions',
      attributes,
      relationships: {
        group: { data: { type: 'subscriptionGroups', id: groupId } },
      },
    },
  });
}

// 获取订阅的本地化
export async function listSubscriptionLocalizations(subscriptionId: string) {
  return ascGetAll<SubscriptionLocalization>(
    `/v1/subscriptions/${subscriptionId}/subscriptionLocalizations`,
    {
      'fields[subscriptionLocalizations]': 'locale,name,description',
    }
  );
}
