// 截图管理模块 — App Screenshot API
import { ascGet, ascPost, ascDelete, ascPatch, ascGetAll } from './client';
import type { AppScreenshotSet, AppScreenshot } from './types';

// 获取版本本地化的所有截图集
export async function listScreenshotSets(localizationId: string) {
  return ascGetAll<AppScreenshotSet>(
    `/v1/appStoreVersionLocalizations/${localizationId}/appScreenshotSets`,
    {
      'fields[appScreenshotSets]': 'screenshotDisplayType',
    }
  );
}

// 获取截图集中的所有截图
export async function listScreenshots(screenshotSetId: string) {
  return ascGetAll<AppScreenshot>(
    `/v1/appScreenshotSets/${screenshotSetId}/appScreenshots`,
    {
      'fields[appScreenshots]': 'fileSize,fileName,sourceFileChecksum,imageAsset,assetToken,assetType,uploadOperations,assetDeliveryState',
    }
  );
}

// 创建截图集（如果不存在）
export async function createScreenshotSet(
  localizationId: string,
  screenshotDisplayType: string
) {
  return ascPost<AppScreenshotSet>(
    '/v1/appScreenshotSets',
    {
      data: {
        type: 'appScreenshotSets',
        attributes: { screenshotDisplayType },
        relationships: {
          appStoreVersionLocalization: {
            data: {
              type: 'appStoreVersionLocalizations',
              id: localizationId,
            },
          },
        },
      },
    }
  );
}

// 预留截图位置（获取上传 URL）
export async function reserveScreenshot(
  screenshotSetId: string,
  fileName: string,
  fileSize: number
) {
  return ascPost<AppScreenshot>(
    '/v1/appScreenshots',
    {
      data: {
        type: 'appScreenshots',
        attributes: { fileName, fileSize },
        relationships: {
          appScreenshotSet: {
            data: { type: 'appScreenshotSets', id: screenshotSetId },
          },
        },
      },
    }
  );
}

// 上传截图二进制数据到 Apple 提供的 URL
export async function uploadScreenshotAsset(
  uploadOperations: AppScreenshot['attributes']['uploadOperations'],
  fileData: ArrayBuffer
) {
  if (!uploadOperations) return;

  // Apple 可能把大文件分成多个分片上传
  for (const operation of uploadOperations) {
    const chunk = fileData.slice(
      operation.offset,
      operation.offset + operation.length
    );

    const headers: Record<string, string> = {};
    operation.requestHeaders.forEach((h) => {
      headers[h.name] = h.value;
    });

    await fetch(operation.url, {
      method: operation.method,
      headers,
      body: chunk,
    });
  }
}

// 确认截图上传完成
export async function commitScreenshot(
  screenshotId: string,
  sourceFileChecksum: string
) {
  return ascPatch<AppScreenshot>(
    `/v1/appScreenshots/${screenshotId}`,
    {
      data: {
        type: 'appScreenshots',
        id: screenshotId,
        attributes: {
          sourceFileChecksum,
          uploaded: true,
        },
      },
    }
  );
}

// 删除截图
export async function deleteScreenshot(screenshotId: string) {
  return ascDelete(`/v1/appScreenshots/${screenshotId}`);
}

// 重新排序截图
export async function reorderScreenshots(
  screenshotSetId: string,
  screenshotIds: string[]
) {
  return ascPatch(
    `/v1/appScreenshotSets/${screenshotSetId}/relationships/appScreenshots`,
    {
      data: screenshotIds.map((id) => ({
        type: 'appScreenshots',
        id,
      })),
    }
  );
}
