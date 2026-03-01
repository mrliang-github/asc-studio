// GET /api/apps/[appId]/testflight — 获取测试组列表
// POST — 创建新测试组
import { NextRequest, NextResponse } from 'next/server';
import { listBetaGroups, createBetaGroup } from '@/lib/asc-api/testflight';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const groups = await listBetaGroups(appId);

    const formatted = groups.map((g) => ({
      id: g.id,
      name: g.attributes.name,
      isInternal: g.attributes.isInternalGroup,
      publicLinkEnabled: g.attributes.publicLinkEnabled,
      publicLink: g.attributes.publicLink,
      createdDate: g.attributes.createdDate,
    }));

    return NextResponse.json({ groups: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch groups' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const { name } = await request.json();

    const result = await createBetaGroup(appId, name);

    return NextResponse.json({
      id: result.data.id,
      name: result.data.attributes.name,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create group' },
      { status: 500 }
    );
  }
}
