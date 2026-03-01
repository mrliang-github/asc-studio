// App 模块 — App Store Connect 应用管理 API
import { ascGet, ascGetAll } from './client';
import type { App, AppStoreVersion, Build } from './types';

// 获取所有 App 列表
export async function listApps() {
  return ascGetAll<App>('/v1/apps', {
    'fields[apps]': 'name,bundleId,sku,primaryLocale,isOrEverWasMadeForKids',
    'limit': '200',
  });
}

// 获取单个 App 详情
export async function getApp(appId: string) {
  return ascGet<App>(`/v1/apps/${appId}`, {
    'fields[apps]': 'name,bundleId,sku,primaryLocale,isOrEverWasMadeForKids,contentRightsDeclaration',
  });
}

// 获取 App 的所有版本
export async function listAppVersions(appId: string) {
  return ascGetAll<AppStoreVersion>(
    `/v1/apps/${appId}/appStoreVersions`,
    {
      'fields[appStoreVersions]': 'platform,versionString,appStoreState,appVersionState,copyright,releaseType,earliestReleaseDate,downloadable,createdDate',
      'limit': '50',
    }
  );
}

// 获取 App 的构建列表
export async function listAppBuilds(appId: string) {
  return ascGetAll<Build>(
    `/v1/builds`,
    {
      'filter[app]': appId,
      'fields[builds]': 'version,uploadedDate,expirationDate,expired,minOsVersion,processingState,iconAssetToken',
      'sort': '-uploadedDate',
      'limit': '50',
    }
  );
}
