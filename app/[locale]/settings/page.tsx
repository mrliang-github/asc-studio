// Settings 页面 — API Key 管理、主题、语言设置
'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useAuthStore } from '@/lib/store/auth-store';
import { AppLayout } from '@/components/layout/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import { Loader2 } from 'lucide-react';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tCommon = useTranslations('common');
  const tSetup = useTranslations('setup');
  const { disconnect } = useAuthStore();
  const router = useRouter();

  // 表单状态
  const [issuerId, setIssuerId] = useState('');
  const [keyId, setKeyId] = useState('');
  const [privateKeyPath, setPrivateKeyPath] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  // 标记是否已有 Gemini Key（用于 placeholder 提示）
  const [hasGeminiKey, setHasGeminiKey] = useState(false);

  // 加载当前凭据（包括脱敏后的 Gemini Key）
  useEffect(() => {
    fetch('/api/auth/check')
      .then((res) => res.json())
      .then((data) => {
        if (data.credentials) {
          setIssuerId(data.credentials.issuerId || '');
          setKeyId(data.credentials.keyId || '');
          setPrivateKeyPath(data.credentials.privateKeyPath || '');
          setHasGeminiKey(data.credentials.hasGeminiKey || false);
        }
      })
      .catch(() => {});
  }, []);

  // 保存凭据
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/auth/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issuerId, keyId, privateKeyPath, geminiApiKey: geminiApiKey || undefined }),
      });

      if (res.ok) {
        toast.success(t('credentialsSaved'));
      } else {
        const data = await res.json();
        toast.error(data.detail || 'Failed to save');
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsSaving(false);
    }
  };

  // 断开连接
  const handleDisconnect = async () => {
    await disconnect();
    toast.success('Disconnected');
    router.push('/setup');
  };

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold">{t('title')}</h1>

        {/* API 凭据设置 */}
        <Card>
          <CardHeader>
            <CardTitle>{t('apiCredentials')}</CardTitle>
            <CardDescription>App Store Connect API</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{tSetup('issuerIdLabel')}</Label>
              <Input
                value={issuerId}
                onChange={(e) => setIssuerId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{tSetup('keyIdLabel')}</Label>
              <Input
                value={keyId}
                onChange={(e) => setKeyId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{tSetup('privateKeyLabel')}</Label>
              <Input
                value={privateKeyPath}
                onChange={(e) => setPrivateKeyPath(e.target.value)}
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>{t('geminiKey')}</Label>
              <Input
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder={hasGeminiKey ? '••••••••  (已配置，留空保持不变)' : 'AIza...'}
              />
            </div>

            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {tCommon('save')}
            </Button>
          </CardContent>
        </Card>

        {/* 危险区域 */}
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">{t('dangerZone')}</CardTitle>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">{t('disconnectAccount')}</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('disconnectAccount')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('disconnectConfirm')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDisconnect}>
                    {tCommon('confirm')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
