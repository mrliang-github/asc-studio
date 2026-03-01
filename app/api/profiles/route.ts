// GET /api/profiles — 获取描述文件列表
import { NextResponse } from 'next/server';
import { listProfiles } from '@/lib/asc-api/provisioning';

export async function GET() {
  try {
    const profiles = await listProfiles();
    const formatted = profiles.map((p) => ({
      id: p.id,
      name: p.attributes.name,
      type: p.attributes.profileType,
      state: p.attributes.profileState,
      uuid: p.attributes.uuid,
      createdDate: p.attributes.createdDate,
      expirationDate: p.attributes.expirationDate,
      platform: p.attributes.platform,
    }));
    return NextResponse.json({ profiles: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch profiles' },
      { status: 500 }
    );
  }
}
