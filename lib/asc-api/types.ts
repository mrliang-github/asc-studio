// App Store Connect API 类型定义
// 基于 Apple 官方 JSON:API 规范
// 参考：https://developer.apple.com/documentation/appstoreconnectapi

// ====== 通用类型 ======

// JSON:API 资源对象的基础结构
export interface ASCResource<Type extends string, Attributes> {
  type: Type;
  id: string;
  attributes: Attributes;
  relationships?: Record<string, {
    data?: { type: string; id: string } | Array<{ type: string; id: string }>;
    links?: { self?: string; related?: string };
  }>;
  links?: { self: string };
}

// ====== App ======

export interface AppAttributes {
  name: string;
  bundleId: string;
  sku: string;
  primaryLocale: string;
  isOrEverWasMadeForKids: boolean;
  contentRightsDeclaration?: string;
}

export type App = ASCResource<'apps', AppAttributes>;

// ====== App Store Version ======

export type AppStoreVersionState =
  | 'ACCEPTED'
  | 'DEVELOPER_REJECTED'
  | 'DEVELOPER_REMOVED_FROM_SALE'
  | 'IN_REVIEW'
  | 'INVALID_BINARY'
  | 'METADATA_REJECTED'
  | 'PENDING_APPLE_RELEASE'
  | 'PENDING_CONTRACT'
  | 'PENDING_DEVELOPER_RELEASE'
  | 'PREPARE_FOR_SUBMISSION'
  | 'PREORDER_READY_FOR_SALE'
  | 'PROCESSING_FOR_APP_STORE'
  | 'READY_FOR_DISTRIBUTION'
  | 'READY_FOR_REVIEW'
  | 'REJECTED'
  | 'REMOVED_FROM_SALE'
  | 'WAITING_FOR_EXPORT_COMPLIANCE'
  | 'WAITING_FOR_REVIEW'
  | 'REPLACED_WITH_NEW_VERSION';

export type Platform = 'IOS' | 'MAC_OS' | 'TV_OS' | 'VISION_OS';

export interface AppStoreVersionAttributes {
  platform: Platform;
  versionString: string;
  appStoreState: AppStoreVersionState;
  appVersionState: string;
  copyright?: string;
  releaseType?: 'MANUAL' | 'AFTER_APPROVAL' | 'SCHEDULED';
  earliestReleaseDate?: string;
  downloadable: boolean;
  createdDate: string;
}

export type AppStoreVersion = ASCResource<'appStoreVersions', AppStoreVersionAttributes>;

// ====== App Store Version Localization ======

export interface AppStoreVersionLocalizationAttributes {
  description?: string;
  locale: string;
  keywords?: string;
  marketingUrl?: string;
  promotionalText?: string;
  supportUrl?: string;
  whatsNew?: string;
}

export type AppStoreVersionLocalization = ASCResource<
  'appStoreVersionLocalizations',
  AppStoreVersionLocalizationAttributes
>;

// ====== Screenshot ======

export type ScreenshotDisplayType =
  | 'APP_IPHONE_67'
  | 'APP_IPHONE_61'
  | 'APP_IPHONE_65'
  | 'APP_IPHONE_55'
  | 'APP_IPAD_PRO_3GEN_129'
  | 'APP_IPAD_PRO_3GEN_11'
  | 'APP_IPAD_PRO_129'
  | 'APP_DESKTOP'
  | 'APP_WATCH_ULTRA'
  | 'APP_WATCH_SERIES_10'
  | 'APP_WATCH_SERIES_7'
  | 'APP_WATCH_SERIES_4'
  | 'APP_APPLE_TV';

export interface AppScreenshotSetAttributes {
  screenshotDisplayType: ScreenshotDisplayType;
}

export type AppScreenshotSet = ASCResource<
  'appScreenshotSets',
  AppScreenshotSetAttributes
>;

export interface AppScreenshotAttributes {
  fileSize: number;
  fileName: string;
  sourceFileChecksum?: string;
  imageAsset?: {
    templateUrl: string;
    width: number;
    height: number;
  };
  assetToken?: string;
  assetType?: string;
  uploadOperations?: Array<{
    method: string;
    url: string;
    length: number;
    offset: number;
    requestHeaders: Array<{ name: string; value: string }>;
  }>;
  assetDeliveryState?: {
    state: 'AWAITING_UPLOAD' | 'UPLOAD_COMPLETE' | 'COMPLETE' | 'FAILED';
    errors?: Array<{ code: string; description: string }>;
  };
}

export type AppScreenshot = ASCResource<'appScreenshots', AppScreenshotAttributes>;

// ====== Build ======

export interface BuildAttributes {
  version: string;
  uploadedDate: string;
  expirationDate: string;
  expired: boolean;
  minOsVersion: string;
  processingState: 'PROCESSING' | 'FAILED' | 'INVALID' | 'VALID';
  buildAudienceType?: string;
  iconAssetToken?: {
    templateUrl: string;
    width: number;
    height: number;
  };
}

export type Build = ASCResource<'builds', BuildAttributes>;

// ====== App Info ======

export interface AppInfoAttributes {
  appStoreState: string;
  appStoreAgeRating?: string;
  brazilAgeRating?: string;
  kidsAgeBand?: string;
}

export type AppInfo = ASCResource<'appInfos', AppInfoAttributes>;

// ====== App Info Localization ======

export interface AppInfoLocalizationAttributes {
  locale: string;
  name?: string;
  subtitle?: string;
  privacyPolicyUrl?: string;
  privacyChoicesUrl?: string;
  privacyPolicyText?: string;
}

export type AppInfoLocalization = ASCResource<
  'appInfoLocalizations',
  AppInfoLocalizationAttributes
>;
