// App Info 模块 — App 信息和本地化（名称、副标题等）
import { ascGet, ascPatch, ascPost, ascGetAll } from './client';
import type { AppInfo, AppInfoLocalization } from './types';

// 获取 App 的 AppInfo 列表（通常只有一个活跃的）
export async function listAppInfos(appId: string) {
  return ascGetAll<AppInfo>(
    `/v1/apps/${appId}/appInfos`,
    {
      'fields[appInfos]': 'appStoreState,appStoreAgeRating,brazilAgeRating,kidsAgeBand',
    }
  );
}

// 获取 AppInfo 的所有本地化
export async function listAppInfoLocalizations(appInfoId: string) {
  return ascGetAll<AppInfoLocalization>(
    `/v1/appInfos/${appInfoId}/appInfoLocalizations`,
    {
      'fields[appInfoLocalizations]': 'locale,name,subtitle,privacyPolicyUrl,privacyChoicesUrl,privacyPolicyText',
    }
  );
}

// 更新 AppInfo 本地化
export async function updateAppInfoLocalization(
  localizationId: string,
  attributes: Partial<AppInfoLocalization['attributes']>
) {
  return ascPatch<AppInfoLocalization>(
    `/v1/appInfoLocalizations/${localizationId}`,
    {
      data: {
        type: 'appInfoLocalizations',
        id: localizationId,
        attributes,
      },
    }
  );
}

// 创建新的 AppInfo 本地化
export async function createAppInfoLocalization(
  appInfoId: string,
  locale: string,
  attributes: Partial<AppInfoLocalization['attributes']>
) {
  return ascPost<AppInfoLocalization>(
    '/v1/appInfoLocalizations',
    {
      data: {
        type: 'appInfoLocalizations',
        attributes: { locale, ...attributes },
        relationships: {
          appInfo: {
            data: { type: 'appInfos', id: appInfoId },
          },
        },
      },
    }
  );
}
