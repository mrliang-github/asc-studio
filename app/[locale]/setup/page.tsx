// Setup 页面 — 首次配置引导
// 引导用户输入 App Store Connect API 凭据
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useAuthStore } from '@/lib/store/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { KeyRound, Download, FileText, Loader2 } from 'lucide-react';

export default function SetupPage() {
  const t = useTranslations('setup');
  const router = useRouter();
  const { setConnected } = useAuthStore();

  // 表单状态
  const [issuerId, setIssuerId] = useState('');
  const [keyId, setKeyId] = useState('');
  const [privateKeyPath, setPrivateKeyPath] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  // 提交表单 — 保存凭据并测试连接
  const handleConnect = async () => {
    if (!issuerId || !keyId || !privateKeyPath) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsConnecting(true);
    try {
      const res = await fetch('/api/auth/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issuerId, keyId, privateKeyPath, geminiApiKey: geminiApiKey || undefined }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(t('connectionSuccess'));
        setConnected(true);
        // 连接成功，跳转到应用列表
        router.push('/apps');
      } else {
        toast.error(data.detail || t('connectionError'));
      }
    } catch {
      toast.error(t('connectionError'));
    } finally {
      setIsConnecting(false);
    }
  };

  // 设置步骤定义
  const steps = [
    { icon: KeyRound, title: t('step1Title'), desc: t('step1Desc') },
    { icon: Download, title: t('step2Title'), desc: t('step2Desc') },
    { icon: FileText, title: t('step3Title'), desc: t('step3Desc') },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl space-y-8">
        {/* 标题 */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-2xl">
              A
            </div>
          </div>
          <h1 className="text-3xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        {/* 设置步骤指示 */}
        <div className="grid grid-cols-3 gap-4">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex flex-col items-center text-center gap-2 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <Badge variant="outline" className="mb-1">
                    {i + 1}
                  </Badge>
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 凭据输入表单 */}
        <Card>
          <CardHeader>
            <CardTitle>{t('step3Title')}</CardTitle>
            <CardDescription>{t('step3Desc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Issuer ID */}
            <div className="space-y-2">
              <Label htmlFor="issuerId">{t('issuerIdLabel')}</Label>
              <Input
                id="issuerId"
                value={issuerId}
                onChange={(e) => setIssuerId(e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              />
              <p className="text-xs text-muted-foreground">{t('issuerIdHint')}</p>
            </div>

            {/* Key ID */}
            <div className="space-y-2">
              <Label htmlFor="keyId">{t('keyIdLabel')}</Label>
              <Input
                id="keyId"
                value={keyId}
                onChange={(e) => setKeyId(e.target.value)}
                placeholder="XXXXXXXXXX"
              />
              <p className="text-xs text-muted-foreground">{t('keyIdHint')}</p>
            </div>

            {/* Private Key Path */}
            <div className="space-y-2">
              <Label htmlFor="privateKeyPath">{t('privateKeyLabel')}</Label>
              <Input
                id="privateKeyPath"
                value={privateKeyPath}
                onChange={(e) => setPrivateKeyPath(e.target.value)}
                placeholder="~/.asc/AuthKey_XXXXXXXXXX.p8"
              />
              <p className="text-xs text-muted-foreground">{t('privateKeyHint')}</p>
            </div>

            {/* Gemini API Key（可选） */}
            <div className="space-y-2">
              <Label htmlFor="geminiApiKey">
                {t('geminiKeyLabel')}
              </Label>
              <Input
                id="geminiApiKey"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="AIza..."
              />
              <p className="text-xs text-muted-foreground">{t('geminiKeyHint')}</p>
            </div>

            {/* 连接按钮 */}
            <Button
              onClick={handleConnect}
              disabled={isConnecting || !issuerId || !keyId || !privateKeyPath}
              className="w-full"
              size="lg"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('connecting')}
                </>
              ) : (
                t('connectButton')
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
