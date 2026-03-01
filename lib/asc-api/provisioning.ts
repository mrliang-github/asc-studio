// Provisioning 模块 — 证书、Bundle ID、设备、描述文件
import { ascGet, ascPost, ascDelete, ascGetAll } from './client';

// ====== 类型定义 ======

export interface Certificate {
  type: 'certificates';
  id: string;
  attributes: {
    name: string;
    certificateType: string;
    displayName: string;
    expirationDate: string;
    serialNumber: string;
    platform?: string;
  };
}

export interface BundleId {
  type: 'bundleIds';
  id: string;
  attributes: {
    name: string;
    identifier: string;
    platform: string;
    seedId: string;
  };
}

export interface Device {
  type: 'devices';
  id: string;
  attributes: {
    name: string;
    udid: string;
    platform: string;
    deviceClass: string;
    model?: string;
    status: string;
    addedDate: string;
  };
}

export interface Profile {
  type: 'profiles';
  id: string;
  attributes: {
    name: string;
    profileType: string;
    profileState: string;
    profileContent?: string;
    uuid: string;
    createdDate: string;
    expirationDate: string;
    platform?: string;
  };
}

// ====== 证书 API ======

export async function listCertificates() {
  return ascGetAll<Certificate>('/v1/certificates', {
    'fields[certificates]': 'name,certificateType,displayName,expirationDate,serialNumber,platform',
  });
}

// ====== Bundle ID API ======

export async function listBundleIds() {
  return ascGetAll<BundleId>('/v1/bundleIds', {
    'fields[bundleIds]': 'name,identifier,platform,seedId',
  });
}

export async function createBundleId(
  name: string,
  identifier: string,
  platform: string
) {
  return ascPost<BundleId>('/v1/bundleIds', {
    data: {
      type: 'bundleIds',
      attributes: { name, identifier, platform },
    },
  });
}

export async function deleteBundleId(bundleIdId: string) {
  return ascDelete(`/v1/bundleIds/${bundleIdId}`);
}

// ====== 设备 API ======

export async function listDevices() {
  return ascGetAll<Device>('/v1/devices', {
    'fields[devices]': 'name,udid,platform,deviceClass,model,status,addedDate',
  });
}

export async function registerDevice(
  name: string,
  udid: string,
  platform: string
) {
  return ascPost<Device>('/v1/devices', {
    data: {
      type: 'devices',
      attributes: { name, udid, platform },
    },
  });
}

// ====== 描述文件 API ======

export async function listProfiles() {
  return ascGetAll<Profile>('/v1/profiles', {
    'fields[profiles]': 'name,profileType,profileState,uuid,createdDate,expirationDate,platform',
  });
}

export async function deleteProfile(profileId: string) {
  return ascDelete(`/v1/profiles/${profileId}`);
}
