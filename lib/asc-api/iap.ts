// 内购管理模块 — In-App Purchase API
import { ascGet, ascPost, ascPatch, ascDelete, ascGetAll } from './client';

// ====== 类型定义 ======

export interface InAppPurchase {
  type: 'inAppPurchases';
  id: string;
  attributes: {
    name: string;
    productId: string;
    inAppPurchaseType: 'CONSUMABLE' | 'NON_CONSUMABLE' | 'NON_RENEWING_SUBSCRIPTION';
    state: string;
    reviewNote?: string;
  };
}

export interface IAPLocalization {
  type: 'inAppPurchaseLocalizations';
  id: string;
  attributes: {
    locale: string;
    name?: string;
    description?: string;
  };
}

export interface IAPPriceSchedule {
  type: 'inAppPurchasePriceSchedules';
  id: string;
}

// ====== API 函数 ======

// 获取 App 的所有内购
export async function listInAppPurchases(appId: string) {
  return ascGetAll<InAppPurchase>(
    `/v2/apps/${appId}/inAppPurchases`,
    {
      'fields[inAppPurchases]': 'name,productId,inAppPurchaseType,state,reviewNote',
      'limit': '200',
    }
  );
}

// 获取单个内购详情
export async function getInAppPurchase(iapId: string) {
  return ascGet<InAppPurchase>(
    `/v2/inAppPurchases/${iapId}`,
    {
      'fields[inAppPurchases]': 'name,productId,inAppPurchaseType,state,reviewNote',
    }
  );
}

// 创建内购
export async function createInAppPurchase(
  appId: string,
  attributes: {
    name: string;
    productId: string;
    inAppPurchaseType: string;
    reviewNote?: string;
  }
) {
  return ascPost<InAppPurchase>('/v2/inAppPurchases', {
    data: {
      type: 'inAppPurchases',
      attributes,
      relationships: {
        app: { data: { type: 'apps', id: appId } },
      },
    },
  });
}

// 更新内购
export async function updateInAppPurchase(
  iapId: string,
  attributes: Partial<InAppPurchase['attributes']>
) {
  return ascPatch<InAppPurchase>(`/v2/inAppPurchases/${iapId}`, {
    data: {
      type: 'inAppPurchases',
      id: iapId,
      attributes,
    },
  });
}

// 删除内购
export async function deleteInAppPurchase(iapId: string) {
  return ascDelete(`/v2/inAppPurchases/${iapId}`);
}

// 获取内购的本地化列表
export async function listIAPLocalizations(iapId: string) {
  return ascGetAll<IAPLocalization>(
    `/v2/inAppPurchases/${iapId}/inAppPurchaseLocalizations`,
    {
      'fields[inAppPurchaseLocalizations]': 'locale,name,description',
    }
  );
}

// 更新内购本地化
export async function updateIAPLocalization(
  localizationId: string,
  attributes: Partial<IAPLocalization['attributes']>
) {
  return ascPatch<IAPLocalization>(
    `/v1/inAppPurchaseLocalizations/${localizationId}`,
    {
      data: {
        type: 'inAppPurchaseLocalizations',
        id: localizationId,
        attributes,
      },
    }
  );
}
