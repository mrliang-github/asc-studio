// 设备管理页 — 设备列表 + 注册新设备
'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AppLayout } from '@/components/layout/app-layout';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { Plus, Loader2, Smartphone } from 'lucide-react';

interface DeviceInfo {
  id: string;
  name: string;
  udid: string;
  platform: string;
  deviceClass: string;
  model: string | null;
  status: string;
  addedDate: string;
}

export default function DevicesPage() {
  const t = useTranslations('devicePages');
  const tCommon = useTranslations('common');

  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUDID, setNewUDID] = useState('');
  const [newPlatform, setNewPlatform] = useState('IOS');

  const loadDevices = () => {
    setIsLoading(true);
    setError(null);
    fetch('/api/devices')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setDevices(data.devices || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handleRegister = async () => {
    if (!newName || !newUDID) return;
    setIsRegistering(true);
    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, udid: newUDID, platform: newPlatform }),
      });
      if (res.ok) {
        toast.success(tCommon('success'));
        setNewName('');
        setNewUDID('');
        setShowRegister(false);
        // 刷新列表
        loadDevices();
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <Dialog open={showRegister} onOpenChange={setShowRegister}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {tCommon('register')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('registerTitle')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('deviceName')}</Label>
                  <Input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. John's iPhone 16"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('udid')}</Label>
                  <Input
                    value={newUDID}
                    onChange={(e) => setNewUDID(e.target.value)}
                    placeholder="Device UDID"
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{tCommon('platform')}</Label>
                  <Select value={newPlatform} onValueChange={setNewPlatform}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IOS">iOS</SelectItem>
                      <SelectItem value="MAC_OS">macOS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleRegister} disabled={isRegistering || !newName || !newUDID}>
                  {isRegistering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {tCommon('register')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadDevices} />
        ) : devices.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
            <Smartphone className="h-12 w-12" />
            <p>{tCommon('noData')}</p>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tCommon('name')}</TableHead>
                    <TableHead>{t('udid')}</TableHead>
                    <TableHead>{t('deviceClass')}</TableHead>
                    <TableHead>{tCommon('status')}</TableHead>
                    <TableHead>{t('added')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {devices.map((device) => (
                    <TableRow key={device.id}>
                      <TableCell className="font-medium">{device.name}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground max-w-[200px] truncate">
                        {device.udid}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {t(`classes.${device.deviceClass}` as Parameters<typeof t>[0])}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={device.status === 'ENABLED' ? 'default' : 'secondary'}
                        >
                          {device.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(device.addedDate).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
