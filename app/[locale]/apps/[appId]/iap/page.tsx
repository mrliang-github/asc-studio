// 内购管理页 — 列表 + 创建
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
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
import { Plus, Loader2, ShoppingCart } from 'lucide-react';

interface IAPInfo {
  id: string;
  name: string;
  productId: string;
  type: string;
  state: string;
}

export default function IAPPage() {
  const params = useParams();
  const appId = params.appId as string;
  const t = useTranslations('iap');
  const tCommon = useTranslations('common');

  const [iaps, setIaps] = useState<IAPInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // 创建表单
  const [newName, setNewName] = useState('');
  const [newProductId, setNewProductId] = useState('');
  const [newType, setNewType] = useState('CONSUMABLE');

  const loadIaps = () => {
    setIsLoading(true);
    setError(null);
    fetch(`/api/apps/${appId}/iap`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setIaps(data.inAppPurchases || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadIaps();
  }, [appId]);

  // 创建内购
  const handleCreate = async () => {
    if (!newName || !newProductId) return;
    setIsCreating(true);
    try {
      const res = await fetch(`/api/apps/${appId}/iap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          productId: newProductId,
          type: newType,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setIaps((prev) => [
          ...prev,
          { id: data.id, name: newName, productId: newProductId, type: newType, state: 'MISSING_METADATA' },
        ]);
        setNewName('');
        setNewProductId('');
        setShowCreate(false);
        toast.success(tCommon('success'));
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadIaps} />;
  }

  return (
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
              <DialogTitle>{t('createTitle')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t('referenceName')}</Label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. 100 Coins"
                />
              </div>
              <div className="space-y-2">
                <Label>{t('productId')}</Label>
                <Input
                  value={newProductId}
                  onChange={(e) => setNewProductId(e.target.value)}
                  placeholder="e.g. com.app.100coins"
                />
              </div>
              <div className="space-y-2">
                <Label>{tCommon('type')}</Label>
                <Select value={newType} onValueChange={setNewType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CONSUMABLE">{t('types.CONSUMABLE')}</SelectItem>
                    <SelectItem value="NON_CONSUMABLE">{t('types.NON_CONSUMABLE')}</SelectItem>
                    <SelectItem value="NON_RENEWING_SUBSCRIPTION">{t('types.NON_RENEWING_SUBSCRIPTION')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate} disabled={isCreating || !newName || !newProductId}>
                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {tCommon('create')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {iaps.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
          <ShoppingCart className="h-12 w-12" />
          <p>{t('noIaps')}</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tCommon('name')}</TableHead>
                  <TableHead>{t('productId')}</TableHead>
                  <TableHead>{tCommon('type')}</TableHead>
                  <TableHead>{tCommon('status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {iaps.map((iap) => (
                  <TableRow key={iap.id}>
                    <TableCell className="font-medium">{iap.name}</TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {iap.productId}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {t(`types.${iap.type}` as Parameters<typeof t>[0])}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          iap.state === 'APPROVED' ? 'default' :
                          iap.state === 'WAITING_FOR_REVIEW' ? 'secondary' :
                          'outline'
                        }
                      >
                        {iap.state}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
