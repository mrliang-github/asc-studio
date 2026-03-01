// 版本管理模块 — App Store Version API
import { ascGet, ascPatch, ascPost, ascGetAll } from './client';
import type {
  AppStoreVersion,
  AppStoreVersionLocalization,
} from './types';

// 获取版本详情
export async function getVersion(versionId: string) {
  return ascGet<AppStoreVersion>(`/v1/appStoreVersions/${versionId}`, {
    'fields[appStoreVersions]': 'platform,versionString,appStoreState,appVersionState,copyright,releaseType,earliestReleaseDate,downloadable,createdDate',
  });
}

// 获取版本的所有本地化信息
export async function listVersionLocalizations(versionId: string) {
  return ascGetAll<AppStoreVersionLocalization>(
    `/v1/appStoreVersions/${versionId}/appStoreVersionLocalizations`,
    {
      'fields[appStoreVersionLocalizations]': 'description,locale,keywords,marketingUrl,promotionalText,supportUrl,whatsNew',
    }
  );
}

// 更新版本本地化信息
export async function updateVersionLocalization(
  localizationId: string,
  attributes: Partial<AppStoreVersionLocalization['attributes']>
) {
  return ascPatch<AppStoreVersionLocalization>(
    `/v1/appStoreVersionLocalizations/${localizationId}`,
    {
      data: {
        type: 'appStoreVersionLocalizations',
        id: localizationId,
        attributes,
      },
    }
  );
}

// 创建新的版本本地化
export async function createVersionLocalization(
  versionId: string,
  locale: string,
  attributes: Partial<AppStoreVersionLocalization['attributes']>
) {
  return ascPost<AppStoreVersionLocalization>(
    '/v1/appStoreVersionLocalizations',
    {
      data: {
        type: 'appStoreVersionLocalizations',
        attributes: { locale, ...attributes },
        relationships: {
          appStoreVersion: {
            data: { type: 'appStoreVersions', id: versionId },
          },
        },
      },
    }
  );
}

// 更新版本信息（如发布类型）
export async function updateVersion(
  versionId: string,
  attributes: Partial<AppStoreVersion['attributes']>
) {
  return ascPatch<AppStoreVersion>(
    `/v1/appStoreVersions/${versionId}`,
    {
      data: {
        type: 'appStoreVersions',
        id: versionId,
        attributes,
      },
    }
  );
}

// 提交版本审核
export async function submitForReview(versionId: string) {
  return ascPost('/v1/appStoreVersionSubmissions', {
    data: {
      type: 'appStoreVersionSubmissions',
      relationships: {
        appStoreVersion: {
          data: { type: 'appStoreVersions', id: versionId },
        },
      },
    },
  });
}
