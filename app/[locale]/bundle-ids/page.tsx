// Bundle ID 管理页 — 列表 + 创建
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
import { Plus, Loader2, Box } from 'lucide-react';

interface BundleIdInfo {
  id: string;
  name: string;
  identifier: string;
  platform: string;
  seedId: string;
}

export default function BundleIdsPage() {
  const t = useTranslations('bundleIdPages');
  const tCommon = useTranslations('common');

  const [bundleIds, setBundleIds] = useState<BundleIdInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIdentifier, setNewIdentifier] = useState('');
  const [newPlatform, setNewPlatform] = useState('IOS');

  const loadBundleIds = () => {
    setIsLoading(true);
    setError(null);
    fetch('/api/bundle-ids')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setBundleIds(data.bundleIds || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadBundleIds();
  }, []);

  const handleCreate = async () => {
    if (!newName || !newIdentifier) return;
    setIsCreating(true);
    try {
      const res = await fetch('/api/bundle-ids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          identifier: newIdentifier,
          platform: newPlatform,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setBundleIds((prev) => [
          ...prev,
          { id: data.id, name: newName, identifier: newIdentifier, platform: newPlatform, seedId: '' },
        ]);
        setNewName('');
        setNewIdentifier('');
        setShowCreate(false);
        toast.success(tCommon('success'));
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <Dialog open={showCreate} onOpenChange={setShowCreate}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {tCommon('create')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('registerTitle')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t('description')}</Label>
                  <Input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. My App"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('identifier')}</Label>
                  <Input
                    value={newIdentifier}
                    onChange={(e) => setNewIdentifier(e.target.value)}
                    placeholder="e.g. com.example.myapp"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('platform')}</Label>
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
                <Button onClick={handleCreate} disabled={isCreating || !newName || !newIdentifier}>
                  {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {tCommon('create')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadBundleIds} />
        ) : bundleIds.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
            <Box className="h-12 w-12" />
            <p>{tCommon('noData')}</p>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('description')}</TableHead>
                    <TableHead>{t('identifier')}</TableHead>
                    <TableHead>{t('platform')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bundleIds.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.name}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {b.identifier}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{b.platform}</Badge>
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
