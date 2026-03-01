// GET /api/devices — 获取设备列表
// POST — 注册新设备
import { NextRequest, NextResponse } from 'next/server';
import { listDevices, registerDevice } from '@/lib/asc-api/provisioning';

export async function GET() {
  try {
    const devices = await listDevices();
    const formatted = devices.map((d) => ({
      id: d.id,
      name: d.attributes.name,
      udid: d.attributes.udid,
      platform: d.attributes.platform,
      deviceClass: d.attributes.deviceClass,
      model: d.attributes.model,
      status: d.attributes.status,
      addedDate: d.attributes.addedDate,
    }));
    return NextResponse.json({ devices: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch devices' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, udid, platform } = await request.json();
    const result = await registerDevice(name, udid, platform);
    return NextResponse.json({
      id: result.data.id,
      name: result.data.attributes.name,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to register device' },
      { status: 500 }
    );
  }
}
