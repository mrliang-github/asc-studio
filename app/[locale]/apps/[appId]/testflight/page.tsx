// TestFlight 管理页 — 测试组 + 测试员 + CSV 导入
'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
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
import Papa from 'papaparse';
import {
  Plus,
  Upload,
  Download,
  Users,
  Loader2,
  Send,
  Globe,
  Lock,
} from 'lucide-react';

interface BetaGroupInfo {
  id: string;
  name: string;
  isInternal: boolean;
  publicLinkEnabled: boolean;
  publicLink: string | null;
  createdDate: string;
}

interface TesterInfo {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  state: string;
}

export default function TestFlightPage() {
  const params = useParams();
  const appId = params.appId as string;
  const t = useTranslations('testflightPages');
  const tCommon = useTranslations('common');

  const [groups, setGroups] = useState<BetaGroupInfo[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [testers, setTesters] = useState<TesterInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingTesters, setIsLoadingTesters] = useState(false);

  // 创建测试组 Dialog 状态
  const [newGroupName, setNewGroupName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // 添加测试员 Dialog 状态
  const [newEmail, setNewEmail] = useState('');
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 加载测试组
  const loadGroups = () => {
    setIsLoading(true);
    setError(null);
    fetch(`/api/apps/${appId}/testflight`)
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
    loadGroups();
  }, [appId]);

  // 选中测试组后加载测试员
  useEffect(() => {
    if (!selectedGroup) {
      setTesters([]);
      return;
    }
    setIsLoadingTesters(true);
    fetch(`/api/apps/${appId}/testflight/${selectedGroup}/testers`)
      .then((r) => r.json())
      .then((data) => {
        setTesters(data.testers || []);
        setIsLoadingTesters(false);
      })
      .catch(() => setIsLoadingTesters(false));
  }, [appId, selectedGroup]);

  // 创建测试组
  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    setIsCreating(true);
    try {
      const res = await fetch(`/api/apps/${appId}/testflight`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newGroupName }),
      });
      if (res.ok) {
        const data = await res.json();
        setGroups((prev) => [
          ...prev,
          {
            id: data.id,
            name: data.name,
            isInternal: false,
            publicLinkEnabled: false,
            publicLink: null,
            createdDate: new Date().toISOString(),
          },
        ]);
        setNewGroupName('');
        setShowCreateDialog(false);
        toast.success(tCommon('success'));
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsCreating(false);
    }
  };

  // 添加单个测试员
  const handleAddTester = async () => {
    if (!newEmail.trim() || !selectedGroup) return;
    setIsAdding(true);
    try {
      const res = await fetch(
        `/api/apps/${appId}/testflight/${selectedGroup}/testers`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: newEmail,
            firstName: newFirstName || undefined,
            lastName: newLastName || undefined,
          }),
        }
      );
      if (res.ok) {
        setNewEmail('');
        setNewFirstName('');
        setNewLastName('');
        setShowAddDialog(false);
        toast.success(tCommon('success'));
        // 重新加载测试员
        setSelectedGroup((g) => g);
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsAdding(false);
    }
  };

  // CSV 导入测试员
  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedGroup) return;

    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        // 期望 CSV 格式：email,firstName,lastName
        const rows = results.data as Record<string, string>[];
        const importTesters = rows
          .filter((row) => row.email)
          .map((row) => ({
            email: row.email,
            firstName: row.firstName || row.first_name || undefined,
            lastName: row.lastName || row.last_name || undefined,
          }));

        if (importTesters.length === 0) {
          toast.error(t('noValidEmails'));
          return;
        }

        try {
          const res = await fetch(
            `/api/apps/${appId}/testflight/${selectedGroup}/testers`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ testers: importTesters }),
            }
          );
          const data = await res.json();
          let message = t('addedTesters', { succeeded: data.succeeded, total: data.total });
          if (data.failed > 0) {
            message += t('failedTesters', { failed: data.failed });
          }
          toast.success(message);
        } catch {
          toast.error(tCommon('error'));
        }
      },
    });

    // 重置 input 以允许再次选择同一文件
    e.target.value = '';
  };

  // 导出测试员为 CSV
  const handleCSVExport = () => {
    if (testers.length === 0) return;

    const csv = Papa.unparse(
      testers.map((tester) => ({
        email: tester.email,
        firstName: tester.firstName,
        lastName: tester.lastName,
        state: tester.state,
      }))
    );

    // 下载 CSV 文件
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `testers-${selectedGroup}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadGroups} />;
  }

  return (
    <div className="space-y-6">
      {/* 标题 + 创建按钮 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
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
                <Label>{t('groupName')}</Label>
                <Input
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g. Beta Testers"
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

      {/* 测试组卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <Card
            key={group.id}
            className={`cursor-pointer transition-all ${
              selectedGroup === group.id
                ? 'border-primary ring-1 ring-primary'
                : 'hover:border-primary/50'
            }`}
            onClick={() => setSelectedGroup(group.id)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">{group.name}</CardTitle>
                {group.isInternal ? (
                  <Badge variant="secondary" className="gap-1">
                    <Lock className="h-3 w-3" />
                    {t('internal')}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="gap-1">
                    <Globe className="h-3 w-3" />
                    {t('external')}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {t('created', { date: new Date(group.createdDate).toLocaleDateString() })}
              </p>
              {group.publicLink && (
                <p className="text-xs text-blue-500 mt-1 truncate">
                  {group.publicLink}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 选中测试组后显示测试员列表 */}
      {selectedGroup && (
        <>
          <Separator />

          {/* 测试员工具栏 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <h2 className="text-lg font-semibold">
                {t('testers')}
                {testers.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {testers.length}
                  </Badge>
                )}
              </h2>
            </div>
            <div className="flex gap-2">
              {/* CSV 导入 */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleCSVImport}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-3 w-3" />
                {t('importCsv')}
              </Button>

              {/* CSV 导出 */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleCSVExport}
                disabled={testers.length === 0}
              >
                <Download className="mr-2 h-3 w-3" />
                {t('exportCsv')}
              </Button>

              {/* 添加测试员 */}
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-2 h-3 w-3" />
                    {t('addTester')}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{t('addTester')}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>{t('email')} *</Label>
                      <Input
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="tester@example.com"
                        type="email"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t('firstName')}</Label>
                        <Input
                          value={newFirstName}
                          onChange={(e) => setNewFirstName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{t('lastName')}</Label>
                        <Input
                          value={newLastName}
                          onChange={(e) => setNewLastName(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddTester} disabled={isAdding || !newEmail.trim()}>
                      {isAdding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      <Send className="mr-2 h-4 w-4" />
                      {tCommon('add')}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* 测试员表格 */}
          {isLoadingTesters ? (
            <Skeleton className="h-48 w-full" />
          ) : testers.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
              <Users className="h-8 w-8" />
              <p>{tCommon('noData')}</p>
              <p className="text-xs">{t('noTesters')}</p>
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('email')}</TableHead>
                      <TableHead>{tCommon('name')}</TableHead>
                      <TableHead>{tCommon('status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {testers.map((tester) => (
                      <TableRow key={tester.id}>
                        <TableCell className="font-medium">
                          {tester.email}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {[tester.firstName, tester.lastName]
                            .filter(Boolean)
                            .join(' ') || '-'}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              tester.state === 'ACCEPTED'
                                ? 'default'
                                : tester.state === 'INVITED'
                                ? 'secondary'
                                : 'outline'
                            }
                          >
                            {tester.state}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
