// GET /api/apps/[appId]/subscriptions — 获取订阅组和订阅列表
// POST — 创建订阅组
import { NextRequest, NextResponse } from 'next/server';
import {
  listSubscriptionGroups,
  listSubscriptions,
  createSubscriptionGroup,
} from '@/lib/asc-api/subscriptions';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const groups = await listSubscriptionGroups(appId);

    // 对每个组获取订阅列表
    const groupsWithSubs = await Promise.all(
      groups.map(async (group) => {
        const subs = await listSubscriptions(group.id);
        return {
          id: group.id,
          name: group.attributes.referenceName,
          subscriptions: subs.map((s) => ({
            id: s.id,
            name: s.attributes.name,
            productId: s.attributes.productId,
            state: s.attributes.state,
            period: s.attributes.subscriptionPeriod,
            level: s.attributes.groupLevel,
          })),
        };
      })
    );

    return NextResponse.json({ groups: groupsWithSubs });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch subscriptions' },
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

    const result = await createSubscriptionGroup(appId, name);

    return NextResponse.json({
      id: result.data.id,
      name: result.data.attributes.referenceName,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create subscription group' },
      { status: 500 }
    );
  }
}
