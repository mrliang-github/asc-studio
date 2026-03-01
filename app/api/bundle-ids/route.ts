// GET /api/bundle-ids — 获取 Bundle ID 列表
// POST — 创建 Bundle ID
import { NextRequest, NextResponse } from 'next/server';
import { listBundleIds, createBundleId } from '@/lib/asc-api/provisioning';

export async function GET() {
  try {
    const bundleIds = await listBundleIds();
    const formatted = bundleIds.map((b) => ({
      id: b.id,
      name: b.attributes.name,
      identifier: b.attributes.identifier,
      platform: b.attributes.platform,
      seedId: b.attributes.seedId,
    }));
    return NextResponse.json({ bundleIds: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch bundle IDs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, identifier, platform } = await request.json();
    const result = await createBundleId(name, identifier, platform);
    return NextResponse.json({
      id: result.data.id,
      name: result.data.attributes.name,
      identifier: result.data.attributes.identifier,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create bundle ID' },
      { status: 500 }
    );
  }
}
