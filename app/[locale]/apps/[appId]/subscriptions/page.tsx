// 订阅管理页 — 订阅组 + 订阅项列表
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { Plus, Loader2, CreditCard } from 'lucide-react';

interface SubscriptionInfo {
  id: string;
  name: string;
  productId: string;
  state: string;
  period: string;
  level: number;
}

interface SubscriptionGroupInfo {
  id: string;
  name: string;
  subscriptions: SubscriptionInfo[];
}

export default function SubscriptionsPage() {
  const params = useParams();
  const appId = params.appId as string;
  const t = useTranslations('subscriptionPages');
  const tCommon = useTranslations('common');

  const [groups, setGroups] = useState<SubscriptionGroupInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const loadSubscriptions = () => {
    setIsLoading(true);
    setError(null);
    fetch(`/api/apps/${appId}/subscriptions`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setGroups(data.groups || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadSubscriptions();
  }, [appId]);

  // 创建订阅组
  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    setIsCreating(true);
    try {
      const res = await fetch(`/api/apps/${appId}/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newGroupName }),
      });
      if (res.ok) {
        const data = await res.json();
        setGroups((prev) => [
          ...prev,
          { id: data.id, name: data.name, subscriptions: [] },
        ]);
        setNewGroupName('');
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
    return <ErrorState message={error} onRetry={loadSubscriptions} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t('newGroup')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('createGroupTitle')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t('referenceName')}</Label>
                <Input
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g. Premium Plans"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreateGroup} disabled={isCreating || !newGroupName.trim()}>
                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {tCommon('create')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
          <CreditCard className="h-12 w-12" />
          <p>{tCommon('noData')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <Card key={group.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{group.name}</CardTitle>
                  <Badge variant="secondary">
                    {t('subscriptionCount', { count: group.subscriptions.length })}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {group.subscriptions.length === 0 ? (
                  <p className="px-6 pb-4 text-sm text-muted-foreground">
                    {t('noSubscriptions')}
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{tCommon('name')}</TableHead>
                        <TableHead>{t('productId')}</TableHead>
                        <TableHead>{t('period')}</TableHead>
                        <TableHead>{t('level')}</TableHead>
                        <TableHead>{tCommon('status')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {group.subscriptions.map((sub) => (
                        <TableRow key={sub.id}>
                          <TableCell className="font-medium">
                            {sub.name}
                          </TableCell>
                          <TableCell className="font-mono text-sm text-muted-foreground">
                            {sub.productId}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {t(`periods.${sub.period}` as Parameters<typeof t>[0])}
                            </Badge>
                          </TableCell>
                          <TableCell>{sub.level}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                sub.state === 'APPROVED' ? 'default' :
                                sub.state === 'WAITING_FOR_REVIEW' ? 'secondary' :
                                'outline'
                              }
                            >
                              {sub.state}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
