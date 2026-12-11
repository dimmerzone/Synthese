import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  Download,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Link2,
  Lock,
  LogOut,
  MousePointerClick,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  Upload,
  Users,
  BarChart3,
  KeyRound,
  AlertCircle,
  FolderOpen,
  Copy,
  X,
  HardDrive,
  Globe,
  Search,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import type {
  ButtonActionType,
  ButtonConfig,
  CaseStudy,
  CurrencyCode,
  LeadPayload,
  LeadStatus,
  ServiceItem,
  SiteContentConfig,
  SiteSectionsVisibility,
  SiteStateBundle
} from '../types';
import { DEFAULT_THEME_PALETTES } from '../data/defaultSiteContent';
import {
  DEFAULT_HERO_IMAGE,
  DEFAULT_PROCESS_IMAGES,
  DEFAULT_SERVICE_IMAGES
} from '../data/defaultAssets';
import { sanitizeHexColor, sanitizeHref } from '../utils/urlSafety';

interface AdminPanelProps {
  siteState: SiteStateBundle;
  onSiteStateUpdated: (nextState: SiteStateBundle) => void;
  onNavigateHome: () => void;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
}

type AdminTab =
  | 'leads'
  | 'media'
  | 'sections'
  | 'buttons'
  | 'branding'
  | 'texts_contacts'
  | 'portfolio_services'
  | 'seo_analytics'
  | 'calculator_system';

interface ServerMediaFile {
  fileName: string;
  url: string;
  sizeBytes: number;
  modifiedAt: string;
  kind: 'image' | 'video';
}

interface AnalyticsSummary {
  totalEvents: number;
  countsByType: Record<string, number>;
  leadsByStatus: Record<string, number>;
  recentEvents: { id: string; type: string; label: string; details: string; timestamp: string }[];
  backups: { id: number; timestamp: string; count: number; status: string }[];
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  siteState,
  onSiteStateUpdated,
  onNavigateHome,
  adminToken,
  onSetAdminToken
}) => {
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    usingEnvPasscode: boolean;
  }>({ loading: true, configured: true, usingEnvPasscode: false });

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('leads');
  const [contentSubTab, setContentSubTab] = useState<'cases' | 'services' | 'formats' | 'process'>('cases');

  const [draft, setDraft] = useState<SiteStateBundle>(() =>
    JSON.parse(JSON.stringify(siteState))
  );
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const [serverMedia, setServerMedia] = useState<ServerMediaFile[]>([]);
  const [serverTotalBytes, setServerTotalBytes] = useState<number>(0);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video'>('all');
  const [confirmDeleteMedia, setConfirmDeleteMedia] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{
    fileName: string;
    loadedBytes: number;
    totalBytes: number;
    percent: number;
  } | null>(null);
  const uploadAbortRef = useRef<{ abort: () => void } | null>(null);
  const [mediaPicker, setMediaPicker] = useState<{
    title: string;
    kind: 'all' | 'image' | 'video';
    onSelect: (url: string) => void;
  } | null>(null);
  const [customCategoryCaseIds, setCustomCategoryCaseIds] = useState<Record<string, boolean>>({});

  const [leads, setLeads] = useState<LeadPayload[]>([]);
  const [leadFilter, setLeadFilter] = useState<'all' | LeadStatus>('all');
  const [leadNotesDraft, setLeadNotesDraft] = useState<Record<string, string>>({});
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    if (!isDirty) {
      setDraft(JSON.parse(JSON.stringify(siteState)));
    }
  }, [siteState, isDirty]);

  const checkStatus = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch('/api/admin/status', { headers });
      const data = await res.json();
      setAuthStatus({
        loading: false,
        configured: Boolean(data.configured),
        usingEnvPasscode: Boolean(data.usingEnvPasscode)
      });
      if (adminToken && !data.authenticated) {
        onSetAdminToken(null);
      }
    } catch {
      setAuthStatus({ loading: false, configured: true, usingEnvPasscode: false });
    }
  }, [adminToken, onSetAdminToken]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const refreshServerMedia = useCallback(async () => {
    if (!adminToken) return;
    try {
      const res = await fetch('/api/admin/media', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setServerMedia(Array.isArray(data.files) ? data.files : []);
        setServerTotalBytes(Number(data.totalBytes) || 0);
      }
    } catch {
      // Keep current list on transient error
    }
  }, [adminToken]);

  const fetchProtectedData = useCallback(async () => {
    if (!adminToken) return;
    try {
      const [leadsRes, analyticsRes, siteRes, mediaRes] = await Promise.all([
        fetch('/api/admin/leads', { headers: { Authorization: `Bearer ${adminToken}` } }),
        fetch('/api/admin/analytics', { headers: { Authorization: `Bearer ${adminToken}` } }),
        fetch('/api/admin/site', { headers: { Authorization: `Bearer ${adminToken}` } }),
        fetch('/api/admin/media', { headers: { Authorization: `Bearer ${adminToken}` } })
      ]);

      if (leadsRes.status === 401 || analyticsRes.status === 401) {
        onSetAdminToken(null);
        return;
      }

      if (leadsRes.ok) {
        const ld = await leadsRes.json();
        setLeads(ld.leads || []);
      }
      if (analyticsRes.ok) {
        const an = await analyticsRes.json();
        setAnalytics(an);
      }
      if (siteRes.ok) {
        const st = await siteRes.json();
        onSiteStateUpdated(st);
        setDraft(JSON.parse(JSON.stringify(st)));
        setIsDirty(false);
      }
      if (mediaRes.ok) {
        const md = await mediaRes.json();
        setServerMedia(Array.isArray(md.files) ? md.files : []);
        setServerTotalBytes(Number(md.totalBytes) || 0);
      }
    } catch {
      showToast('err', 'Ошибка загрузки данных с сервера');
    }
  }, [adminToken, onSetAdminToken, onSiteStateUpdated]);

  useEffect(() => {
    if (adminToken) {
      fetchProtectedData();
    }
  }, [adminToken, fetchProtectedData]);

  const handleClaimPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.length < 6) {
      setAuthError('Пароль должен содержать минимум 6 символов');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Пароли не совпадают');
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Не удалось установить пароль');
      onSetAdminToken(data.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch (err: any) {
      setAuthError(err.message || 'Ошибка установки пароля');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    setAuthBusy(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Неверный пароль');
      onSetAdminToken(data.token);
      setPasswordInput('');
    } catch (err: any) {
      setAuthError(err.message || 'Ошибка входа');
    } finally {
      setAuthBusy(false);
    }
  };

  const updateDraftContent = (updater: (prev: SiteContentConfig) => SiteContentConfig) => {
    setDraft((prev) => ({
      ...prev,
      content: updater(prev.content)
    }));
    setIsDirty(true);
  };

  const updateDraftServices = (updater: (prev: ServiceItem[]) => ServiceItem[]) => {
    setDraft((prev) => ({
      ...prev,
      services: updater(prev.services)
    }));
    setIsDirty(true);
  };

  const updateDraftCases = (updater: (prev: CaseStudy[]) => CaseStudy[]) => {
    setDraft((prev) => ({
      ...prev,
      caseStudies: updater(prev.caseStudies)
    }));
    setIsDirty(true);
  };

  const handleSaveAll = async () => {
    if (!adminToken) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/site', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(draft)
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      onSiteStateUpdated(data.state);
      setDraft(JSON.parse(JSON.stringify(data.state)));
      setIsDirty(false);
      showToast('ok', 'Все изменения сохранены в SQLite и применены на сайте');
    } catch (err: any) {
      showToast('err', err.message || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!adminToken) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/site/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      onSiteStateUpdated(data.state);
      setDraft(JSON.parse(JSON.stringify(data.state)));
      setIsDirty(false);
      setConfirmReset(false);
      showToast('ok', 'Настройки сброшены до заводских по умолчанию');
    } catch (err: any) {
      showToast('err', err.message || 'Ошибка сброса');
    } finally {
      setSaving(false);
    }
  };

  const uploadLargeFileInChunks = async (file: File): Promise<{ url: string }> => {
    if (!adminToken) throw new Error('Требуется авторизация');
    const MAX_BYTES = 5 * 1024 * 1024 * 1024;
    if (file.size <= 0 || file.size > MAX_BYTES) {
      throw new Error('Размер файла должен быть от 1 байта до 5 ГБ');
    }

    const controller = new AbortController();
    let activeUploadId = '';
    uploadAbortRef.current = {
      abort: () => {
        controller.abort();
        if (activeUploadId) {
          fetch(`/api/admin/upload-chunk/${encodeURIComponent(activeUploadId)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${adminToken}` }
          }).catch(() => {});
        }
      }
    };

    try {
      const initRes = await fetch('/api/admin/upload-init', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          totalBytes: file.size
        })
      });
      if (initRes.status === 401) {
        onSetAdminToken(null);
        throw new Error('Сессия истекла, войдите заново');
      }
      const initData = await initRes.json();
      if (!initRes.ok) throw new Error(initData.error || 'Не удалось начать загрузку');

      activeUploadId = initData.uploadId;
      const chunkSize = Number(initData.chunkSize) || 8 * 1024 * 1024;
      let offset = 0;

      setUploadProgress({
        fileName: file.name,
        loadedBytes: 0,
        totalBytes: file.size,
        percent: 0
      });

      while (offset < file.size) {
        const end = Math.min(file.size, offset + chunkSize);
        const slice = file.slice(offset, end);

        const chunkRes = await fetch(`/api/admin/upload-chunk/${encodeURIComponent(activeUploadId)}`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/octet-stream',
            Authorization: `Bearer ${adminToken}`
          },
          body: slice
        });
        if (chunkRes.status === 401) {
          onSetAdminToken(null);
          throw new Error('Сессия истекла, войдите заново');
        }
        const chunkData = await chunkRes.json();
        if (!chunkRes.ok) throw new Error(chunkData.error || 'Ошибка передачи фрагмента файла');

        offset = end;
        setUploadProgress({
          fileName: file.name,
          loadedBytes: offset,
          totalBytes: file.size,
          percent: Math.min(99, Math.round((offset / file.size) * 100))
        });
      }

      const completeRes = await fetch(
        `/api/admin/upload-complete/${encodeURIComponent(activeUploadId)}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: { Authorization: `Bearer ${adminToken}` }
        }
      );
      const completeData = await completeRes.json();
      if (!completeRes.ok) throw new Error(completeData.error || 'Не удалось сохранить файл');
      return { url: completeData.url };
    } finally {
      uploadAbortRef.current = null;
      setUploadProgress(null);
    }
  };

  const uploadMediaFile = async (
    file: File,
    uploadKey: string,
    onUrlReady: (url: string) => void
  ) => {
    if (!adminToken) return;
    setUploadingKey(uploadKey);
    try {
      const data = await uploadLargeFileInChunks(file);
      onUrlReady(data.url);
      setIsDirty(true);
      await refreshServerMedia();
      showToast('ok', 'Файл загружен на ваш сервер! Нажмите «Сохранить все», чтобы опубликовать.');
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        showToast('err', 'Загрузка отменена');
      } else {
        showToast('err', err.message || 'Ошибка загрузки');
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const handleBulkMediaUpload = async (files: FileList) => {
    if (!adminToken || files.length === 0) return;
    setUploadingKey('bulk-media');
    let okCount = 0;
    try {
      for (const file of Array.from(files)) {
        await uploadLargeFileInChunks(file);
        okCount++;
      }
      await refreshServerMedia();
      showToast('ok', `Загружено файлов на сервер: ${okCount}`);
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        showToast('err', `Загрузка остановлена (успешно загружено: ${okCount})`);
      } else {
        showToast('err', err?.message || 'Ошибка пакетной загрузки');
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const handleDeleteServerMedia = async (fileName: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/media/${encodeURIComponent(fileName)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (!res.ok) throw new Error('Delete failed');
      setServerMedia((prev) => prev.filter((f) => f.fileName !== fileName));
      setConfirmDeleteMedia(null);
      showToast('ok', 'Файл удалён с сервера');
    } catch {
      showToast('err', 'Не удалось удалить файл');
    }
  };

  const handleUpdateLead = async (id: string, status: LeadStatus, notes: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status, notes })
      });
      if (!res.ok) throw new Error('Update failed');
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status, notes } : l)));
      showToast('ok', 'Статус заявки обновлён');
    } catch {
      showToast('err', 'Не удалось обновить заявку');
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (!res.ok) throw new Error('Delete failed');
      setLeads((prev) => prev.filter((l) => l.id !== id));
      showToast('ok', 'Заявка удалена');
    } catch {
      showToast('err', 'Не удалось удалить заявку');
    }
  };

  const handleExportBackup = async () => {
    if (!adminToken) return;
    try {
      const res = await fetch('/api/admin/backup/export', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `synthese-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('ok', 'Резервная копия скачана');
    } catch {
      showToast('err', 'Ошибка экспорта бэкапа');
    }
  };

  const handleImportBackup = async (file: File) => {
    if (!adminToken) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/admin/backup/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(parsed)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      onSiteStateUpdated(data.state);
      setDraft(JSON.parse(JSON.stringify(data.state)));
      setIsDirty(false);
      await fetchProtectedData();
      showToast('ok', `Бэкап восстановлен (заявок: ${data.importedLeads})`);
    } catch (err: any) {
      showToast('err', err.message || 'Неверный формат JSON-бэкапа');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || newPasswordInput.length < 6) {
      showToast('err', 'Новый пароль должен быть не короче 6 символов');
      return;
    }
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ newPassword: newPasswordInput })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setNewPasswordInput('');
      showToast('ok', 'Пароль администратора обновлён');
    } catch (err: any) {
      showToast('err', err.message || 'Ошибка смены пароля');
    }
  };

  // ==================== AUTHENTICATION GATES ====================

  if (authStatus.loading) {
    return (
      <div className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-6">
        <div className="text-sm font-mono-code text-zinc-400 animate-pulse">
          Проверка доступа к панели управления...
        </div>
      </div>
    );
  }

  if (!adminToken) {
    const needsSetup = !authStatus.configured;
    return (
      <div className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#FF5722]/10 blur-[140px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#121216] border border-white/15 p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF5722]/15 border border-[#FF5722]/40 flex items-center justify-center text-[#FF5722]">
                {needsSetup ? <KeyRound className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <h1 className="text-lg font-bold font-display text-white">
                  {needsSetup ? 'Первичная настройка' : 'Вход в Админку'}
                </h1>
                <p className="text-[11px] font-mono-code text-zinc-400">
                  {siteState.content.branding.studioName} · CMS & CRM
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono-code text-zinc-300 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>На сайт</span>
            </button>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed">
            {needsSetup
              ? 'Задайте пароль администратора для защиты панели управления сайтом, портфолио и заявками.'
              : 'Введите пароль администратора для управления блоками, кнопками, фото, ценами и заявками.'}
          </p>

          {!needsSetup && authStatus.usingEnvPasscode && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] font-mono-code text-amber-200/90 leading-relaxed">
              Сейчас активен пароль из переменной <span className="text-white font-semibold">ADMIN_PASSCODE</span> (Settings → Secrets или настройки сервера). Чтобы задать новый пароль прямо здесь на экране, очистите <span className="text-white font-semibold">ADMIN_PASSCODE</span> в Secrets и перезапустите сервер.
            </div>
          )}

          <form onSubmit={needsSetup ? handleClaimPassword : handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono-code text-zinc-400 mb-1.5">
                {needsSetup ? 'Новый пароль (мин. 6 символов)' : 'Пароль администратора'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  onKeyUp={(e) => setCapsLockOn(Boolean(e.getModifierState?.('CapsLock')))}
                  onKeyDown={(e) => setCapsLockOn(Boolean(e.getModifierState?.('CapsLock')))}
                  placeholder="••••••••"
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-black/60 border border-white/15 text-sm text-white focus:outline-none focus:border-[#FF5722]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white cursor-pointer"
                  title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {(capsLockOn || /[а-яА-ЯёЁ]/.test(passwordInput)) && (
                <p className="mt-1.5 text-[11px] font-mono-code text-amber-300">
                  {capsLockOn ? 'Включён Caps Lock. ' : ''}
                  {/[а-яА-ЯёЁ]/.test(passwordInput)
                    ? 'Обнаружены кириллические символы — проверьте раскладку клавиатуры (RU/EN).'
                    : ''}
                </p>
              )}
            </div>

            {needsSetup && (
              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1.5">
                  Подтвердите пароль
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 text-sm text-white focus:outline-none focus:border-[#FF5722]"
                />
              </div>
            )}

            {authError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-mono-code text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 rounded-xl bg-[#FF5722] hover:bg-[#ff6d3d] text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {authBusy
                ? 'Проверка...'
                : needsSetup
                ? 'Сохранить пароль и войти'
                : 'Войти в панель'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED ADMIN DASHBOARD ====================

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'leads', label: 'Заявки (CRM)', icon: Users },
    { id: 'media', label: 'Медиатека сервера', icon: HardDrive },
    { id: 'sections', label: 'Блоки (Вкл/Выкл)', icon: LayoutGrid },
    { id: 'buttons', label: 'Кнопки и элементы', icon: MousePointerClick },
    { id: 'branding', label: 'Логотип, Цвета, Hero', icon: Palette },
    { id: 'texts_contacts', label: 'Тексты и Контакты', icon: Link2 },
    { id: 'portfolio_services', label: 'Портфолио и Услуги', icon: Layers },
    { id: 'seo_analytics', label: 'SEO и Метрики', icon: Globe },
    { id: 'calculator_system', label: 'Калькулятор и Бэкап', icon: Sliders }
  ];

  const sectionLabels: { key: keyof SiteSectionsVisibility; title: string; desc: string }[] = [
    { key: 'scrollIndicator', title: 'Верхний индикатор скролла', desc: 'Тонкая светящаяся полоса прогресса чтения и пилюля с главами' },
    { key: 'hero', title: '01 · Главный экран (Hero)', desc: 'Заголовок, кнопки, шоурил и фоновая фотография' },
    { key: 'studio', title: '02 · О студии (Манифест)', desc: 'Блок позиционирования и список ключевых индустрий' },
    { key: 'services', title: '03 · Услуги и Форматы', desc: 'Карточки услуг и компактный индекс из форматов проектов' },
    { key: 'projects', title: '04 · Портфолио (Десктоп)', desc: 'Кейсы с подробными описаниями, галереей и 4K рилами' },
    { key: 'projectsMobile', title: '04b · Портфолио на мобильных', desc: 'Показывать ли раздел проектов на смартфонах (выкл. по умолчанию)' },
    { key: 'process', title: '05 · Процесс (этапы)', desc: 'Интерактивная лента этапов создания проекта (поддерживает 5, 6+ этапов)' },
    { key: 'brief', title: '06 · Калькулятор и Бриф', desc: 'Онлайн-расчёт сметы в BYN/USD/RUB и форма брифа' },
    { key: 'contacts', title: '07 · Финальный блок Контактов и Футер', desc: 'Секция с призывом, прямыми контактами и ссылками' },
    { key: 'contactFormCard', title: 'Карточка «Написать продюсеру» в футере', desc: 'Быстрая форма выбора Telegram/Email/Телефона справа в контактах' }
  ];

  const buttonEditorDefs: {
    key: keyof SiteContentConfig['buttons'];
    title: string;
    fullAction: boolean;
    hasBadge?: boolean;
  }[] = [
    { key: 'navbarLang', title: 'Шапка: Переключатель языка RU / EN', fullAction: false },
    { key: 'navbarBrief', title: 'Шапка: Основная кнопка (Обсудить проект)', fullAction: true },
    { key: 'heroPrimary', title: 'Hero: Главная кнопка (Обсудить проект)', fullAction: true },
    { key: 'heroShowreel', title: 'Hero: Кнопка видео (Смотреть Showreel)', fullAction: true, hasBadge: true },
    { key: 'servicesSelect', title: 'Услуги: Кнопка внутри карточек (Выбрать услугу)', fullAction: false },
    { key: 'servicesCatalogCta', title: 'Услуги: Кнопка под форматами проектов', fullAction: true },
    { key: 'caseWatchReel', title: 'Портфолио: Кнопка на кадре (Смотреть 4K рил)', fullAction: false },
    { key: 'caseReadMore', title: 'Портфолио: Кнопка «Подробнее о кейсе»', fullAction: false },
    { key: 'caseDiscuss', title: 'Портфолио: Кнопка под кейсом (Обсудить проект)', fullAction: false },
    { key: 'processCta', title: 'Процесс: Кнопка под этапами (Обсудить задачу)', fullAction: true },
    { key: 'briefSubmit', title: 'Калькулятор: Кнопка отправки брифа', fullAction: false },
    { key: 'contactCta', title: 'Контакты: Главная кнопка слева', fullAction: true },
    { key: 'contactFormSubmit', title: 'Контакты: Кнопка формы продюсеру', fullAction: false }
  ];

  const filteredLeads =
    leadFilter === 'all' ? leads : leads.filter((l) => (l.status || 'new') === leadFilter);

  const primaryColor = sanitizeHexColor(draft.content.branding.primaryColor, '#FF5722');

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 font-sans">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-[#0D0D11]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono-code text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Вернуться на сайт</span>
              <span className="sm:hidden">Сайт</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold font-display text-white truncate">
                  Админ-панель · {draft.content.branding.studioName}
                </span>
                {isDirty && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                    Не сохранено
                  </span>
                )}
              </div>
              <p className="text-[11px] font-mono-code text-zinc-500 hidden sm:block">
                SQLite CMS & CRM · Полное управление сайтом без кода
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2 cursor-pointer transition-all shadow-lg disabled:opacity-60"
              style={{
                backgroundColor: isDirty ? primaryColor : '#27272a',
                border: `1px solid ${isDirty ? primaryColor : 'rgba(255,255,255,0.15)'}`
              }}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Сохранение...' : 'Сохранить все'}</span>
            </button>

            <button
              type="button"
              onClick={() => onSetAdminToken(null)}
              className="p-2 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 text-zinc-400 hover:text-red-300 cursor-pointer"
              title="Выйти из админки"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Live Chunked Upload Progress Bar */}
      {uploadProgress && (
        <div className="fixed bottom-6 left-6 z-50 w-80 sm:w-96 p-4 rounded-2xl bg-[#16161B] border border-white/15 shadow-2xl space-y-2.5 text-xs font-mono-code">
          <div className="flex items-center justify-between gap-2">
            <span className="text-white font-semibold truncate">{uploadProgress.fileName}</span>
            <button
              type="button"
              onClick={() => uploadAbortRef.current?.abort()}
              className="px-2 py-0.5 rounded bg-red-500/20 hover:bg-red-500/30 text-red-300 text-[10px] cursor-pointer shrink-0"
            >
              Отменить
            </button>
          </div>
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full transition-all duration-200 rounded-full"
              style={{ width: `${uploadProgress.percent}%`, backgroundColor: primaryColor }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>
              {formatFileSize(uploadProgress.loadedBytes)} / {formatFileSize(uploadProgress.totalBytes)}
            </span>
            <span className="text-orange-300 font-bold">{uploadProgress.percent}%</span>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#16161B] border border-white/15 shadow-2xl flex items-center gap-2.5 text-xs font-mono-code">
          {toast.type === 'ok' ? (
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span className={toast.type === 'ok' ? 'text-emerald-200' : 'text-red-200'}>
            {toast.text}
          </span>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="p-2 rounded-2xl bg-[#111115] border border-white/10 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: `${primaryColor}22`,
                          border: `1px solid ${primaryColor}55`
                        }
                      : undefined
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className="w-4 h-4"
                      style={{ color: active ? primaryColor : undefined }}
                    />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'leads' && (
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono-code">
                      {leads.length}
                    </span>
                  )}
                  {tab.id === 'media' && (
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono-code">
                      {serverMedia.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {/* ==================== TAB 1: LEADS CRM ==================== */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-[#111115] border border-white/10">
                  <div className="text-[11px] font-mono-code text-zinc-400">Всего заявок</div>
                  <div className="text-2xl font-bold font-display text-white mt-1">{leads.length}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#111115] border border-white/10">
                  <div className="text-[11px] font-mono-code text-zinc-400">Новые</div>
                  <div className="text-2xl font-bold font-display text-orange-400 mt-1">
                    {leads.filter((l) => (l.status || 'new') === 'new').length}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#111115] border border-white/10">
                  <div className="text-[11px] font-mono-code text-zinc-400">В работе</div>
                  <div className="text-2xl font-bold font-display text-amber-300 mt-1">
                    {leads.filter((l) => l.status === 'in_progress' || l.status === 'quoted').length}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#111115] border border-white/10">
                  <div className="text-[11px] font-mono-code text-zinc-400">Событий аналитики</div>
                  <div className="text-2xl font-bold font-display text-emerald-400 mt-1">
                    {analytics?.totalEvents || 0}
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold font-display text-white">Входящие заявки и брифы</h2>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Все' },
                        { id: 'new', label: 'Новые' },
                        { id: 'in_progress', label: 'В работе' },
                        { id: 'quoted', label: 'Смета' },
                        { id: 'archived', label: 'Архив' }
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setLeadFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono-code cursor-pointer ${
                          leadFilter === f.id
                            ? 'bg-[#FF5722] text-white font-bold'
                            : 'bg-white/5 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={fetchProtectedData}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 cursor-pointer"
                      title="Обновить"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {filteredLeads.length === 0 ? (
                  <div className="py-12 text-center text-sm text-zinc-500 font-mono-code">
                    Заявок в выбранной категории пока нет.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredLeads.map((lead) => {
                      const currentNotes = leadNotesDraft[lead.id] ?? lead.notes ?? '';
                      return (
                        <div
                          key={lead.id}
                          className="p-4 rounded-xl bg-black/50 border border-white/10 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-white text-sm">{lead.name}</span>
                                {lead.company && (
                                  <span className="text-xs font-mono-code text-zinc-400">
                                    · {lead.company}
                                  </span>
                                )}
                                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono-code text-orange-300">
                                  {lead.source}
                                </span>
                              </div>
                              <div className="text-xs font-mono-code text-zinc-300 mt-1">
                                {lead.additionalContacts || `${lead.contactType}: ${lead.contactValue}`}
                              </div>
                            </div>
                            <div className="text-[11px] font-mono-code text-zinc-500">
                              {new Date(lead.createdAt).toLocaleString()}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-white/[0.03] p-3 rounded-lg">
                            <div>
                              <span className="text-zinc-500 font-mono-code block">Формат:</span>
                              <span className="text-zinc-200">{lead.service}</span>
                            </div>
                            <div>
                              <span className="text-zinc-500 font-mono-code block">Бюджет:</span>
                              <span className="text-orange-300 font-mono-code">{lead.budget || '—'}</span>
                            </div>
                            <div>
                              <span className="text-zinc-500 font-mono-code block">Сроки:</span>
                              <span className="text-zinc-200">{lead.timeline || '—'}</span>
                            </div>
                          </div>

                          {lead.details && (
                            <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                              {lead.details}
                            </p>
                          )}

                          {lead.attachedFileNames && lead.attachedFileNames.length > 0 && (
                            <div className="text-[11px] font-mono-code text-zinc-400">
                              Файлы: {lead.attachedFileNames.join(', ')}
                            </div>
                          )}

                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-white/10">
                            <select
                              value={lead.status || 'new'}
                              onChange={(e) =>
                                handleUpdateLead(lead.id, e.target.value as LeadStatus, currentNotes)
                              }
                              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-xs font-mono-code text-white"
                            >
                              <option value="new">Новая</option>
                              <option value="in_progress">В работе</option>
                              <option value="quoted">Смета отправлена</option>
                              <option value="archived">Архив</option>
                            </select>

                            <input
                              type="text"
                              value={currentNotes}
                              onChange={(e) =>
                                setLeadNotesDraft((prev) => ({ ...prev, [lead.id]: e.target.value }))
                              }
                              placeholder="Комментарий продюсера..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs text-white"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateLead(lead.id, lead.status || 'new', currentNotes)
                              }
                              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono-code text-white cursor-pointer"
                            >
                              Сохранить заметку
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteLead(lead.id)}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                              title="Удалить заявку"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 1b: SELF-HOSTED SERVER MEDIA LIBRARY ==================== */}
          {activeTab === 'media' && (
            <div className="space-y-5 text-xs">
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
                      <HardDrive className="w-5 h-5 text-[#FF5722]" />
                      <span>Медиатека сервера (Self-Hosted)</span>
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      Все фото и видео сохраняются напрямую на вашем сервере (<code className="text-orange-300">/uploads/</code>), без сторонних видеохостингов. Потоковая загрузка частями поддерживает крупные файлы <span className="text-white font-semibold">500–600 МБ и до 5 ГБ</span> без перегрузки памяти сервера.
                    </p>
                    <p className="text-[11px] font-mono-code text-zinc-400 mt-1.5">
                      Занято медиафайлами на диске: <span className="text-orange-300 font-semibold">{formatFileSize(serverTotalBytes)}</span> · Лимит на 1 файл: <span className="text-zinc-200">5.00 GB</span>
                    </p>
                  </div>

                  <label className="px-4 py-2.5 rounded-xl bg-[#FF5722] hover:bg-[#ff6d3d] text-white font-semibold flex items-center gap-2 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingKey === 'bulk-media' ? 'Загрузка на сервер...' : 'Загрузить фото / видео'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files) handleBulkMediaUpload(e.target.files);
                      }}
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Все (${serverMedia.length})` },
                        { id: 'image', label: `Фото (${serverMedia.filter((m) => m.kind === 'image').length})` },
                        { id: 'video', label: `Видео (${serverMedia.filter((m) => m.kind === 'video').length})` }
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setMediaFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg font-mono-code cursor-pointer ${
                          mediaFilter === f.id
                            ? 'bg-[#FF5722] text-white font-bold'
                            : 'bg-white/5 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={refreshServerMedia}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Обновить список</span>
                  </button>
                </div>

                {serverMedia.filter((m) => mediaFilter === 'all' || m.kind === mediaFilter).length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-white/15 rounded-2xl text-zinc-500 font-mono-code">
                    На сервере пока нет загруженных медиафайлов. Нажмите «Загрузить фото / видео» выше.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {serverMedia
                      .filter((m) => mediaFilter === 'all' || m.kind === mediaFilter)
                      .map((file) => (
                        <div
                          key={file.fileName}
                          className="rounded-xl bg-black/50 border border-white/10 overflow-hidden flex flex-col justify-between"
                        >
                          <div className="aspect-[16/10] bg-black relative overflow-hidden">
                            {file.kind === 'video' ? (
                              <video
                                src={file.url}
                                controls
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <img
                                src={file.url}
                                alt={file.fileName}
                                className="w-full h-full object-cover"
                              />
                            )}
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 border border-white/15 text-[10px] font-mono-code text-zinc-200 uppercase">
                              {file.kind === 'video' ? 'VIDEO' : 'PHOTO'} · {formatFileSize(file.sizeBytes)}
                            </span>
                          </div>

                          <div className="p-3 space-y-2.5">
                            <div className="font-mono-code text-[11px] text-white truncate" title={file.url}>
                              {file.url}
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(file.url).catch(() => {});
                                  showToast('ok', `Ссылка скопирована: ${file.url}`);
                                }}
                                className="flex-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>Копировать URL</span>
                              </button>

                              {confirmDeleteMedia === file.fileName ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteServerMedia(file.fileName)}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                                >
                                  Точно удалить
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteMedia(file.fileName)}
                                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                                  title="Удалить с сервера"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 2: SECTIONS VISIBILITY ==================== */}
          {activeTab === 'sections' && (
            <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-5">
              <div>
                <h2 className="text-lg font-bold font-display text-white">
                  Включение и выключение блоков сайта
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Отключённые блоки полностью скрываются со страницы и из верхнего меню навигации.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sectionLabels.map((sec) => {
                  const enabled = draft.content.sections[sec.key];
                  return (
                    <div
                      key={sec.key}
                      className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                        enabled
                          ? 'bg-black/50 border-white/15'
                          : 'bg-black/25 border-white/5 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-white">{sec.title}</div>
                        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{sec.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => ({
                            ...c,
                            sections: { ...c.sections, [sec.key]: !enabled }
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono-code font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                          enabled
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-zinc-800 text-zinc-400 border border-white/10'
                        }`}
                      >
                        {enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{enabled ? 'ВКЛ' : 'ВЫКЛ'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: BUTTONS & ELEMENTS ==================== */}
          {activeTab === 'buttons' && (
            <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-5">
              <div>
                <h2 className="text-lg font-bold font-display text-white">
                  Управление кнопками и действиями
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Включайте или отключайте любую кнопку на сайте, меняйте текст на русском/английском и переназначайте действие.
                </p>
              </div>

              <div className="space-y-4">
                {buttonEditorDefs.map((def) => {
                  const btn = draft.content.buttons[def.key] as ButtonConfig & {
                    enabled: boolean;
                    labelRu?: string;
                    labelEn?: string;
                  };
                  const updateBtn = (patch: Partial<ButtonConfig>) => {
                    updateDraftContent((c) => ({
                      ...c,
                      buttons: {
                        ...c.buttons,
                        [def.key]: { ...(c.buttons[def.key] as object), ...patch }
                      }
                    }));
                  };

                  return (
                    <div
                      key={def.key}
                      className="p-4 rounded-xl bg-black/45 border border-white/10 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-white">{def.title}</span>
                        <button
                          type="button"
                          onClick={() => updateBtn({ enabled: !btn.enabled })}
                          className={`px-3 py-1 rounded-lg text-xs font-mono-code font-bold cursor-pointer ${
                            btn.enabled
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-zinc-800 text-zinc-400 border border-white/10'
                          }`}
                        >
                          {btn.enabled ? 'Включена' : 'Выключена'}
                        </button>
                      </div>

                      {def.key !== 'navbarLang' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                          <div>
                            <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                              Текст (RU)
                            </label>
                            <input
                              type="text"
                              value={btn.labelRu || ''}
                              onChange={(e) => updateBtn({ labelRu: e.target.value })}
                              className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                              Text (EN)
                            </label>
                            <input
                              type="text"
                              value={btn.labelEn || ''}
                              onChange={(e) => updateBtn({ labelEn: e.target.value })}
                              className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-white"
                            />
                          </div>

                          {def.hasBadge && (
                            <div>
                              <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                                Бейдж (напр. 4K)
                              </label>
                              <input
                                type="text"
                                value={btn.badgeText || ''}
                                onChange={(e) => updateBtn({ badgeText: e.target.value })}
                                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-white font-mono-code"
                              />
                            </div>
                          )}

                          {def.fullAction && (
                            <>
                              <div>
                                <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                                  Действие при клике
                                </label>
                                <select
                                  value={btn.action}
                                  onChange={(e) =>
                                    updateBtn({ action: e.target.value as ButtonActionType })
                                  }
                                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-white"
                                >
                                  <option value="open_brief">Открыть окно Брифа</option>
                                  <option value="watch_reel">Открыть Showreel видео</option>
                                  <option value="scroll_to">Скролл к блоку (#...)</option>
                                  <option value="external_url">Внешняя ссылка / Telegram / IG</option>
                                </select>
                              </div>

                              {(btn.action === 'scroll_to' || btn.action === 'external_url') && (
                                <div>
                                  <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                                    {btn.action === 'scroll_to' ? 'ID секции (#brief)' : 'URL ссылки'}
                                  </label>
                                  <input
                                    type="text"
                                    value={btn.target || ''}
                                    onChange={(e) => updateBtn({ target: e.target.value })}
                                    placeholder={btn.action === 'scroll_to' ? '#brief' : 'https://t.me/...'}
                                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-white font-mono-code"
                                  />
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 4: BRANDING, LOGO, COLORS & HERO ==================== */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              {/* Brand & Logo */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-5">
                <h2 className="text-lg font-bold font-display text-white">Логотип и название студии</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Название студии
                    </label>
                    <input
                      type="text"
                      value={draft.content.branding.studioName}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          branding: { ...c.branding, studioName: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Подпись под логотипом (дескриптор)
                    </label>
                    <input
                      type="text"
                      value={draft.content.branding.descriptor}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          branding: { ...c.branding, descriptor: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start pt-2">
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1.5">
                      Режим логотипа
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, logoMode: 'synthese_mark' }
                          }))
                        }
                        className={`py-2.5 px-3 rounded-xl border text-xs cursor-pointer ${
                          draft.content.branding.logoMode === 'synthese_mark'
                            ? 'border-[#FF5722] bg-[#FF5722]/15 text-white font-semibold'
                            : 'border-white/10 bg-black/40 text-zinc-400'
                        }`}
                      >
                        Фирменный знак S̀
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, logoMode: 'custom_image' }
                          }))
                        }
                        className={`py-2.5 px-3 rounded-xl border text-xs cursor-pointer ${
                          draft.content.branding.logoMode === 'custom_image'
                            ? 'border-[#FF5722] bg-[#FF5722]/15 text-white font-semibold'
                            : 'border-white/10 bg-black/40 text-zinc-400'
                        }`}
                      >
                        Своё изображение
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1.5">
                      Загрузить файл логотипа (PNG/JPG/WEBP) или вставить URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draft.content.branding.customLogoUrl}
                        onChange={(e) =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: {
                              ...c.branding,
                              customLogoUrl: e.target.value,
                              logoMode: e.target.value ? 'custom_image' : c.branding.logoMode
                            }
                          }))
                        }
                        placeholder="/uploads/... или https://..."
                        className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white font-mono-code"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMediaPicker({
                            title: 'Выбрать логотип с сервера',
                            kind: 'image',
                            onSelect: (url) =>
                              updateDraftContent((c) => ({
                                ...c,
                                branding: { ...c.branding, logoMode: 'custom_image', customLogoUrl: url }
                              }))
                          })
                        }
                        className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs cursor-pointer shrink-0"
                        title="Выбрать с сервера"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                      </button>
                      <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs cursor-pointer flex items-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingKey === 'logo' ? '...' : 'Файл'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadMediaFile(f, 'logo', (url) =>
                                updateDraftContent((c) => ({
                                  ...c,
                                  branding: {
                                    ...c.branding,
                                    logoMode: 'custom_image',
                                    customLogoUrl: url
                                  }
                                }))
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colors */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-5">
                <h2 className="text-lg font-bold font-display text-white">Цветовая палитра сайта</h2>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {DEFAULT_THEME_PALETTES.map((pal) => {
                    const active =
                      draft.content.branding.primaryColor.toLowerCase() === pal.primary.toLowerCase();
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: {
                              ...c.branding,
                              activeThemeId: pal.id,
                              primaryColor: pal.primary,
                              accentColor: pal.accent,
                              darkBgColor: pal.darkBg
                            }
                          }))
                        }
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active ? 'border-white bg-white/10' : 'border-white/10 bg-black/40 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="w-4 h-4 rounded-full" style={{ backgroundColor: pal.primary }} />
                          <span className="w-4 h-4 rounded-full" style={{ backgroundColor: pal.accent }} />
                        </div>
                        <div className="text-[11px] font-medium text-white leading-tight">{pal.nameRu}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Основной акцент (HEX)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, primaryColor: e.target.value }
                          }))
                        }
                        className="w-10 h-9 rounded-lg bg-transparent border border-white/15 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={draft.content.branding.primaryColor}
                        onChange={(e) =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, primaryColor: e.target.value }
                          }))
                        }
                        className="flex-1 px-3 py-2 rounded-lg bg-black/60 border border-white/15 font-mono-code text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Вторичный акцент (HEX)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={sanitizeHexColor(draft.content.branding.accentColor, '#FFA000')}
                        onChange={(e) =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, accentColor: e.target.value }
                          }))
                        }
                        className="w-10 h-9 rounded-lg bg-transparent border border-white/15 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={draft.content.branding.accentColor}
                        onChange={(e) =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, accentColor: e.target.value }
                          }))
                        }
                        className="flex-1 px-3 py-2 rounded-lg bg-black/60 border border-white/15 font-mono-code text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Базовый тёмный фон (HEX)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={sanitizeHexColor(draft.content.branding.darkBgColor, '#070709')}
                        onChange={(e) =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, darkBgColor: e.target.value }
                          }))
                        }
                        className="w-10 h-9 rounded-lg bg-transparent border border-white/15 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={draft.content.branding.darkBgColor}
                        onChange={(e) =>
                          updateDraftContent((c) => ({
                            ...c,
                            branding: { ...c.branding, darkBgColor: e.target.value }
                          }))
                        }
                        className="flex-1 px-3 py-2 rounded-lg bg-black/60 border border-white/15 font-mono-code text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero Image & Showreel */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-5">
                <h2 className="text-lg font-bold font-display text-white">
                  Главная фотография (Hero) и Showreel
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-5">
                    <div className="aspect-[16/10] rounded-xl overflow-hidden bg-zinc-200 border border-white/15 relative">
                      <img
                        src={
                          (draft.content.hero.imageUrl
                            ? sanitizeHref(draft.content.hero.imageUrl, '')
                            : '') || DEFAULT_HERO_IMAGE
                        }
                        alt="Hero Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-7 space-y-4 text-xs">
                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Загрузить новую главную фотографию или указать URL (оставьте пустым для фото по умолчанию)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={draft.content.hero.imageUrl}
                          onChange={(e) =>
                            updateDraftContent((c) => ({
                              ...c,
                              hero: { ...c.hero, imageUrl: e.target.value }
                            }))
                          }
                          placeholder="/uploads/... или https://..."
                          className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setMediaPicker({
                              title: 'Выбрать главное фото Hero с сервера',
                              kind: 'image',
                              onSelect: (url) =>
                                updateDraftContent((c) => ({
                                  ...c,
                                  hero: { ...c.hero, imageUrl: url }
                                }))
                            })
                          }
                          className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer shrink-0"
                          title="Выбрать из медиатеки сервера"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                        </button>
                        <label className="px-3 py-2 rounded-xl bg-[#FF5722] hover:bg-[#ff6d3d] text-white font-semibold cursor-pointer flex items-center gap-1.5 shrink-0">
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>{uploadingKey === 'hero-img' ? 'Загрузка...' : 'Заменить фото'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadMediaFile(f, 'hero-img', (url) =>
                                  updateDraftContent((c) => ({
                                    ...c,
                                    hero: { ...c.hero, imageUrl: url }
                                  }))
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                          Прозрачность фото: {Math.round((draft.content.hero.imageOpacity ?? 0.95) * 100)}%
                        </label>
                        <input
                          type="range"
                          min="0.2"
                          max="1"
                          step="0.05"
                          value={draft.content.hero.imageOpacity ?? 0.95}
                          onChange={(e) =>
                            updateDraftContent((c) => ({
                              ...c,
                              hero: { ...c.hero, imageOpacity: Number(e.target.value) }
                            }))
                          }
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                          Большой водяной знак внизу
                        </label>
                        <input
                          type="text"
                          value={draft.content.hero.watermarkText}
                          onChange={(e) =>
                            updateDraftContent((c) => ({
                              ...c,
                              hero: { ...c.hero, watermarkText: e.target.value }
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Видео Showreel для главной кнопки (MP4/WEBM/MOV до 5 ГБ на ваш сервер)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={draft.content.hero.showreelUrl}
                          onChange={(e) =>
                            updateDraftContent((c) => ({
                              ...c,
                              hero: { ...c.hero, showreelUrl: e.target.value }
                            }))
                          }
                          placeholder="/uploads/... (по умолчанию из первого проекта)"
                          className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setMediaPicker({
                              title: 'Выбрать видео Showreel с сервера',
                              kind: 'video',
                              onSelect: (url) =>
                                updateDraftContent((c) => ({
                                  ...c,
                                  hero: { ...c.hero, showreelUrl: url }
                                }))
                            })
                          }
                          className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer shrink-0"
                          title="Выбрать с сервера"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                        </button>
                        <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer flex items-center gap-1.5 shrink-0">
                          <Film className="w-3.5 h-3.5" />
                          <span>{uploadingKey === 'hero-video' ? '...' : 'Видео'}</span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadMediaFile(f, 'hero-video', (url) =>
                                  updateDraftContent((c) => ({
                                    ...c,
                                    hero: { ...c.hero, showreelUrl: url }
                                  }))
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: TEXTS, CONTACTS & SOCIALS ==================== */}
          {activeTab === 'texts_contacts' && (
            <div className="space-y-6">
              {/* Direct Contacts */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <h2 className="text-lg font-bold font-display text-white">
                  Контакты студии (почта, телефон, адрес, Telegram)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">Email</label>
                    <input
                      type="text"
                      value={draft.content.contacts.email}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          contacts: { ...c.contacts, email: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">Телефон</label>
                    <input
                      type="text"
                      value={draft.content.contacts.phone}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          contacts: { ...c.contacts, phone: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Telegram @handle
                    </label>
                    <input
                      type="text"
                      value={draft.content.contacts.telegramHandle}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          contacts: { ...c.contacts, telegramHandle: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Telegram URL
                    </label>
                    <input
                      type="text"
                      value={draft.content.contacts.telegramUrl}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          contacts: { ...c.contacts, telegramUrl: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Локация / Адрес (RU)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.content.contacts.locationRu}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          contacts: { ...c.contacts, locationRu: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Location / Address (EN)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.content.contacts.locationEn}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          contacts: { ...c.contacts, locationEn: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Social Links & Channels (Instagram etc.) */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold font-display text-white">
                      Ссылки на соцсети и каналы (Instagram, Telegram и др.)
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Добавляйте, переименовывайте и отключайте любые ссылки в футере без правки кода.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraftContent((c) => ({
                        ...c,
                        contacts: {
                          ...c.contacts,
                          socialLinks: [
                            ...(c.contacts.socialLinks || []),
                            {
                              id: `soc-${Date.now()}`,
                              label: 'Instagram',
                              url: 'https://instagram.com/',
                              enabled: true
                            }
                          ]
                        }
                      }))
                    }
                    className="px-3 py-2 rounded-xl bg-[#FF5722] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Добавить ссылку</span>
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  {(draft.content.contacts.socialLinks || []).map((soc, idx) => (
                    <div
                      key={soc.id}
                      className="p-3 rounded-xl bg-black/45 border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                    >
                      <input
                        type="text"
                        value={soc.label}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.contacts.socialLinks];
                            next[idx] = { ...soc, label: e.target.value };
                            return { ...c, contacts: { ...c.contacts, socialLinks: next } };
                          })
                        }
                        placeholder="Название (Instagram)"
                        className="sm:w-44 px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-white font-semibold"
                      />
                      <input
                        type="text"
                        value={soc.url}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.contacts.socialLinks];
                            next[idx] = { ...soc, url: e.target.value };
                            return { ...c, contacts: { ...c.contacts, socialLinks: next } };
                          })
                        }
                        placeholder="https://instagram.com/..."
                        className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-white/15 text-white font-mono-code"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateDraftContent((c) => {
                              const next = [...c.contacts.socialLinks];
                              next[idx] = { ...soc, enabled: !soc.enabled };
                              return { ...c, contacts: { ...c.contacts, socialLinks: next } };
                            })
                          }
                          className={`px-3 py-2 rounded-lg font-mono-code cursor-pointer ${
                            soc.enabled
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-zinc-800 text-zinc-400 border border-white/10'
                          }`}
                        >
                          {soc.enabled ? 'Вкл' : 'Выкл'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraftContent((c) => ({
                              ...c,
                              contacts: {
                                ...c.contacts,
                                socialLinks: c.contacts.socialLinks.filter((_, i) => i !== idx)
                              }
                            }))
                          }
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Main Texts */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <h2 className="text-lg font-bold font-display text-white">Заголовки Hero и О студии</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Заголовок Hero (RU)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.content.hero.headlineRu}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          hero: { ...c.hero, headlineRu: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Hero Headline (EN)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.content.hero.headlineEn}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          hero: { ...c.hero, headlineEn: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Подзаголовок Hero (RU)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.content.hero.subtitleRu}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          hero: { ...c.hero, subtitleRu: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Hero Subtitle (EN)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.content.hero.subtitleEn}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          hero: { ...c.hero, subtitleEn: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Манифест студии — Описание (RU)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.content.studio.descriptionRu}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          studio: { ...c.studio, descriptionRu: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Studio Description (EN)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.content.studio.descriptionEn}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          studio: { ...c.studio, descriptionEn: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Копирайт внизу сайта
                    </label>
                    <input
                      type="text"
                      value={draft.content.contacts.copyrightText}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          contacts: { ...c.contacts, copyrightText: e.target.value }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                </div>
              </div>

              {/* Studio Industries List (5th+ scalability) */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold font-display text-white">
                      Ключевые индустрии в манифесте (поддерживает 5+ направлений)
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Добавляйте 5-й, 6-й и следующие пункты индустрий — список на сайте расширяется автоматически.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraftContent((c) => ({
                        ...c,
                        studio: {
                          ...c.studio,
                          industries: [...(c.studio.industries || []), 'Новое направление']
                        }
                      }))
                    }
                    className="px-3 py-2 rounded-xl bg-[#FF5722] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Добавить индустрию</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {(draft.content.studio.industries || []).map((ind, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="px-2 py-1.5 rounded-lg bg-white/5 font-mono-code text-zinc-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        value={ind}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.studio.industries];
                            next[idx] = e.target.value;
                            return { ...c, studio: { ...c.studio, industries: next } };
                          })
                        }
                        className="flex-1 px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => ({
                            ...c,
                            studio: {
                              ...c.studio,
                              industries: c.studio.industries.filter((_, i) => i !== idx)
                            }
                          }))
                        }
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 6: PORTFOLIO, SERVICES, FORMATS & PROCESS ==================== */}
          {activeTab === 'portfolio_services' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#111115] border border-white/10">
                {(
                  [
                    { id: 'cases', label: `Портфолио / Кейсы (${draft.caseStudies.length})` },
                    { id: 'services', label: `Услуги (${draft.services.length})` },
                    { id: 'formats', label: `Форматы (${draft.content.formats.length})` },
                    { id: 'process', label: `Этапы процесса (${draft.content.process.steps.length})` }
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setContentSubTab(sub.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                      contentSubTab === sub.id
                        ? 'bg-[#FF5722] text-white'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {/* SUBTAB: PORTFOLIO CASES */}
              {contentSubTab === 'cases' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-zinc-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-white font-semibold block">
                        Масштабируемое портфолио + медиа на вашем сервере
                      </span>
                      <span className="text-zinc-400">
                        Добавляйте 5-й, 6-й и следующие кейсы с собственными категориями, галереей кадров и подробным описанием — фильтры и сетка обновятся автоматически.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraftCases((prev) => [
                          {
                            id: `case-${Date.now()}`,
                            enabled: true,
                            title: 'NEW PROJECT | Brand Film',
                            titleRu: 'НОВЫЙ ПРОЕКТ | Бренд-фильм',
                            client: 'Клиентский проект',
                            agencyPartner: 'Commercial',
                            category: 'commercials',
                            year: String(new Date().getFullYear()),
                            duration: '00:45',
                            coverImage: '',
                            galleryImages: [],
                            beforeImage: '',
                            afterImage: '',
                            beforeLabel: '',
                            afterLabel: '',
                            videoReelUrl: '',
                            problem: 'Brand challenge description...',
                            problemRu: 'Описание задачи бренда...',
                            solution: 'Creative direction and CG solution...',
                            solutionRu: 'Художественное решение и пайплайн...',
                            detailedDescription: 'Detailed multi-paragraph production story...',
                            detailedDescriptionRu:
                              'Подробное описание концепции, съёмочного процесса, CG-пайплайна и художественных решений.',
                            credits: 'Direction & CG: synthèse studio',
                            creditsRu: 'Режиссура и постпродакшн: synthèse studio',
                            results: [
                              { metric: '4K DCI', label: 'Master Delivery', labelRu: 'Мастер 4K' }
                            ],
                            chartData: [20, 40, 60, 80, 100],
                            artDirectionNotes: 'Lighting and art direction highlights...',
                            artDirectionNotesRu: 'Свет, фактуры и художественные акценты...',
                            pipelineTools: ['Houdini', 'Unreal Engine', 'DaVinci Resolve']
                          },
                          ...prev
                        ])
                      }
                      className="px-4 py-2.5 rounded-xl bg-[#FF5722] hover:bg-[#ff6d3d] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Добавить проект ({draft.caseStudies.length + 1}-й)</span>
                    </button>
                  </div>

                  {draft.caseStudies.map((cs, idx) => {
                    const presetCats = ['commercials', 'cgi', 'ai_cinematics', 'brand_identity'];
                    const isCustomCategory =
                      customCategoryCaseIds[cs.id] || !presetCats.includes(cs.category);

                    return (
                      <div
                        key={cs.id}
                        className="p-5 rounded-2xl bg-[#111115] border border-white/10 space-y-5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                          <div className="flex items-center gap-2.5">
                            <span className="px-2 py-0.5 rounded bg-white/10 font-mono-code text-orange-400 font-bold">
                              #{idx + 1}
                            </span>
                            <span className="text-sm font-bold text-white">{cs.titleRu}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateDraftCases((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, enabled: item.enabled === false } : item
                                  )
                                )
                              }
                              className={`px-3 py-1 rounded-lg font-mono-code cursor-pointer ${
                                cs.enabled !== false
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-zinc-800 text-zinc-400 border border-white/10'
                              }`}
                            >
                              {cs.enabled !== false ? 'Отображается' : 'Скрыт'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraftCases((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                          {/* Left Media Column: Cover + Video Reel + Multi-Image Server Gallery */}
                          <div className="md:col-span-5 space-y-3">
                            <div className="aspect-[16/10] rounded-xl overflow-hidden bg-black border border-white/10">
                              {cs.coverImage ? (
                                <img
                                  src={sanitizeHref(cs.coverImage, '')}
                                  alt={cs.titleRu}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-500 font-mono-code">
                                  Нет обложки
                                </div>
                              )}
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Обложка кейса (на вашем сервере /uploads/... или URL)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={cs.coverImage}
                                  onChange={(e) =>
                                    updateDraftCases((prev) =>
                                      prev.map((it, i) => (i === idx ? { ...it, coverImage: e.target.value } : it))
                                    )
                                  }
                                  placeholder="/uploads/..."
                                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMediaPicker({
                                      title: `Выбрать обложку для «${cs.titleRu}»`,
                                      kind: 'image',
                                      onSelect: (url) =>
                                        updateDraftCases((prev) =>
                                          prev.map((it, i) => (i === idx ? { ...it, coverImage: url } : it))
                                        )
                                    })
                                  }
                                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                                  title="Выбрать с сервера"
                                >
                                  <FolderOpen className="w-3.5 h-3.5" />
                                </button>
                                <label className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0">
                                  {uploadingKey === `case-img-${cs.id}` ? '...' : 'Загрузить'}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) {
                                        uploadMediaFile(f, `case-img-${cs.id}`, (url) =>
                                          updateDraftCases((prev) =>
                                            prev.map((it, i) => (i === idx ? { ...it, coverImage: url } : it))
                                          )
                                        );
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Видео 4K рил (MP4/WEBM/MOV до 5 ГБ на ваш сервер)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={cs.videoReelUrl}
                                  onChange={(e) =>
                                    updateDraftCases((prev) =>
                                      prev.map((it, i) =>
                                        i === idx ? { ...it, videoReelUrl: e.target.value } : it
                                      )
                                    )
                                  }
                                  placeholder="/uploads/reel.mp4"
                                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMediaPicker({
                                      title: `Выбрать видео для «${cs.titleRu}»`,
                                      kind: 'video',
                                      onSelect: (url) =>
                                        updateDraftCases((prev) =>
                                          prev.map((it, i) => (i === idx ? { ...it, videoReelUrl: url } : it))
                                        )
                                    })
                                  }
                                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                                  title="Выбрать видео с сервера"
                                >
                                  <FolderOpen className="w-3.5 h-3.5" />
                                </button>
                                <label className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0">
                                  {uploadingKey === `case-vid-${cs.id}` ? 'Загрузка...' : 'Видео'}
                                  <input
                                    type="file"
                                    accept="video/mp4,video/webm,video/quicktime"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) {
                                        uploadMediaFile(f, `case-vid-${cs.id}`, (url) =>
                                          updateDraftCases((prev) =>
                                            prev.map((it, i) => (i === idx ? { ...it, videoReelUrl: url } : it))
                                          )
                                        );
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            </div>

                            {/* Gallery Images Manager */}
                            <div className="p-3 rounded-xl bg-black/45 border border-white/10 space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-mono-code text-zinc-300 font-semibold">
                                  Галерея кадров кейса ({(cs.galleryImages || []).length})
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMediaPicker({
                                        title: 'Добавить кадр с сервера',
                                        kind: 'image',
                                        onSelect: (url) =>
                                          updateDraftCases((prev) =>
                                            prev.map((it, i) =>
                                              i === idx
                                                ? { ...it, galleryImages: [...(it.galleryImages || []), url] }
                                                : it
                                            )
                                          )
                                      })
                                    }
                                    className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-zinc-200 cursor-pointer flex items-center gap-1"
                                  >
                                    <FolderOpen className="w-3 h-3" />
                                    <span>С сервера</span>
                                  </button>
                                  <label className="px-2 py-1 rounded bg-[#FF5722]/25 hover:bg-[#FF5722]/40 text-orange-200 cursor-pointer flex items-center gap-1">
                                    <Plus className="w-3 h-3" />
                                    <span>{uploadingKey === `case-gal-${cs.id}` ? '...' : 'Фото'}</span>
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp,image/gif"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) {
                                          uploadMediaFile(f, `case-gal-${cs.id}`, (url) =>
                                            updateDraftCases((prev) =>
                                              prev.map((it, i) =>
                                                i === idx
                                                  ? { ...it, galleryImages: [...(it.galleryImages || []), url] }
                                                  : it
                                              )
                                            )
                                          );
                                        }
                                      }}
                                    />
                                  </label>
                                </div>
                              </div>

                              {(cs.galleryImages || []).length > 0 && (
                                <div className="grid grid-cols-3 gap-2">
                                  {(cs.galleryImages || []).map((gUrl, gIdx) => (
                                    <div
                                      key={`${gUrl}-${gIdx}`}
                                      className="relative aspect-[16/10] rounded-lg overflow-hidden border border-white/15 bg-black group"
                                    >
                                      <img
                                        src={sanitizeHref(gUrl, '')}
                                        alt={`Frame ${gIdx + 1}`}
                                        className="w-full h-full object-cover"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateDraftCases((prev) =>
                                            prev.map((it, i) =>
                                              i === idx
                                                ? {
                                                    ...it,
                                                    galleryImages: (it.galleryImages || []).filter(
                                                      (_, gi) => gi !== gIdx
                                                    )
                                                  }
                                                : it
                                            )
                                          )
                                        }
                                        className="absolute top-1 right-1 w-5 h-5 rounded bg-black/80 text-red-400 flex items-center justify-center cursor-pointer"
                                        title="Удалить кадр"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Right Metadata & Detailed Case Story */}
                          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Название (RU)
                              </label>
                              <input
                                type="text"
                                value={cs.titleRu}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, titleRu: e.target.value } : it))
                                  )
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Title (EN)
                              </label>
                              <input
                                type="text"
                                value={cs.title}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                                  )
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="text-[10px] font-mono-code text-zinc-400">
                                  Категория фильтра
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCustomCategoryCaseIds((prev) => ({
                                      ...prev,
                                      [cs.id]: !isCustomCategory
                                    }))
                                  }
                                  className="text-[10px] font-mono-code text-orange-400 hover:underline cursor-pointer"
                                >
                                  {isCustomCategory ? 'Выбрать из списка' : '+ Своя (5-я) категория'}
                                </button>
                              </div>
                              {isCustomCategory ? (
                                <input
                                  type="text"
                                  value={cs.category}
                                  onChange={(e) =>
                                    updateDraftCases((prev) =>
                                      prev.map((it, i) =>
                                        i === idx ? { ...it, category: e.target.value } : it
                                      )
                                    )
                                  }
                                  placeholder="Напр.: spatial_events или Show & LED"
                                  className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-orange-500/40 text-white"
                                />
                              ) : (
                                <select
                                  value={cs.category}
                                  onChange={(e) =>
                                    updateDraftCases((prev) =>
                                      prev.map((it, i) =>
                                        i === idx ? { ...it, category: e.target.value } : it
                                      )
                                    )
                                  }
                                  className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                                >
                                  <option value="commercials">Luxury fragrance / Commercials</option>
                                  <option value="cgi">Automotive / CGI</option>
                                  <option value="ai_cinematics">Beauty / AI</option>
                                  <option value="brand_identity">Brand film</option>
                                </select>
                              )}
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Клиент и Метка индустрии
                              </label>
                              <div className="grid grid-cols-2 gap-1.5">
                                <input
                                  type="text"
                                  value={cs.client}
                                  onChange={(e) =>
                                    updateDraftCases((prev) =>
                                      prev.map((it, i) => (i === idx ? { ...it, client: e.target.value } : it))
                                    )
                                  }
                                  placeholder="Клиент"
                                  className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                                />
                                <input
                                  type="text"
                                  value={cs.agencyPartner}
                                  onChange={(e) =>
                                    updateDraftCases((prev) =>
                                      prev.map((it, i) =>
                                        i === idx ? { ...it, agencyPartner: e.target.value } : it
                                      )
                                    )
                                  }
                                  placeholder="Индустрия"
                                  className="px-2 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Год выпуска
                              </label>
                              <input
                                type="text"
                                value={cs.year || ''}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, year: e.target.value } : it))
                                  )
                                }
                                placeholder="2026"
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Хронометраж / Длительность
                              </label>
                              <input
                                type="text"
                                value={cs.duration || ''}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, duration: e.target.value } : it))
                                  )
                                }
                                placeholder="00:45"
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Задача бренда (RU)
                              </label>
                              <textarea
                                rows={2}
                                value={cs.problemRu}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, problemRu: e.target.value } : it))
                                  )
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Решение и арт-дирекшен (RU)
                              </label>
                              <textarea
                                rows={2}
                                value={cs.solutionRu}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, solutionRu: e.target.value } : it))
                                  )
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-mono-code text-orange-300 mb-1">
                                Подробное описание кейса (RU — открывается по кнопке «Подробнее о кейсе», абзацы разделяйте пустой строкой)
                              </label>
                              <textarea
                                rows={4}
                                value={cs.detailedDescriptionRu || ''}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) =>
                                      i === idx ? { ...it, detailedDescriptionRu: e.target.value } : it
                                    )
                                  )
                                }
                                placeholder="Опишите историю создания проекта, пайплайн, свет, оптику, CG и детали..."
                                className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Detailed Case Description (EN)
                              </label>
                              <textarea
                                rows={3}
                                value={cs.detailedDescription || ''}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) =>
                                      i === idx ? { ...it, detailedDescription: e.target.value } : it
                                    )
                                  )
                                }
                                placeholder="Multi-paragraph production breakdown in English..."
                                className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Художественные акценты (RU)
                              </label>
                              <input
                                type="text"
                                value={cs.artDirectionNotesRu}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) =>
                                      i === idx ? { ...it, artDirectionNotesRu: e.target.value } : it
                                    )
                                  )
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Команда и титры (RU)
                              </label>
                              <input
                                type="text"
                                value={cs.creditsRu || ''}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) => (i === idx ? { ...it, creditsRu: e.target.value } : it))
                                  )
                                }
                                placeholder="Режиссура: ... · CG: ... · Цвет: ..."
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-mono-code text-zinc-400 mb-1">
                                Инструменты (через запятую)
                              </label>
                              <input
                                type="text"
                                value={(cs.pipelineTools || []).join(', ')}
                                onChange={(e) =>
                                  updateDraftCases((prev) =>
                                    prev.map((it, i) =>
                                      i === idx
                                        ? {
                                            ...it,
                                            pipelineTools: e.target.value
                                              .split(',')
                                              .map((t) => t.trim())
                                              .filter(Boolean)
                                          }
                                        : it
                                    )
                                  )
                                }
                                className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                              />
                            </div>

                            {/* Case Results / Metrics */}
                            <div className="sm:col-span-2 p-3 rounded-xl bg-black/45 border border-white/10 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono-code text-zinc-400 uppercase">
                                  Ключевые метрики и достижения кейса ({(cs.results || []).length})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraftCases((prev) =>
                                      prev.map((it, i) =>
                                        i === idx
                                          ? {
                                              ...it,
                                              results: [
                                                ...(it.results || []),
                                                { metric: '4K Master', label: 'Format', labelRu: 'Формат сдачи' }
                                              ]
                                            }
                                          : it
                                      )
                                    )
                                  }
                                  className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer flex items-center gap-1"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Метрика</span>
                                </button>
                              </div>

                              {(cs.results || []).map((res, rIdx) => (
                                <div key={rIdx} className="grid grid-cols-12 gap-1.5 items-center">
                                  <input
                                    type="text"
                                    value={res.metric}
                                    onChange={(e) =>
                                      updateDraftCases((prev) =>
                                        prev.map((it, i) => {
                                          if (i !== idx) return it;
                                          const nextRes = [...(it.results || [])];
                                          nextRes[rIdx] = { ...res, metric: e.target.value };
                                          return { ...it, results: nextRes };
                                        })
                                      )
                                    }
                                    placeholder="Значение (4K DCI)"
                                    className="col-span-3 px-2 py-1 rounded bg-zinc-900 border border-white/15 text-orange-300 font-mono-code"
                                  />
                                  <input
                                    type="text"
                                    value={res.labelRu}
                                    onChange={(e) =>
                                      updateDraftCases((prev) =>
                                        prev.map((it, i) => {
                                          if (i !== idx) return it;
                                          const nextRes = [...(it.results || [])];
                                          nextRes[rIdx] = { ...res, labelRu: e.target.value };
                                          return { ...it, results: nextRes };
                                        })
                                      )
                                    }
                                    placeholder="Подпись RU"
                                    className="col-span-4 px-2 py-1 rounded bg-zinc-900 border border-white/15 text-white"
                                  />
                                  <input
                                    type="text"
                                    value={res.label}
                                    onChange={(e) =>
                                      updateDraftCases((prev) =>
                                        prev.map((it, i) => {
                                          if (i !== idx) return it;
                                          const nextRes = [...(it.results || [])];
                                          nextRes[rIdx] = { ...res, label: e.target.value };
                                          return { ...it, results: nextRes };
                                        })
                                      )
                                    }
                                    placeholder="Label EN"
                                    className="col-span-4 px-2 py-1 rounded bg-zinc-900 border border-white/15 text-zinc-300"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraftCases((prev) =>
                                        prev.map((it, i) =>
                                          i === idx
                                            ? {
                                                ...it,
                                                results: (it.results || []).filter((_, ri) => ri !== rIdx)
                                              }
                                            : it
                                        )
                                      )
                                    }
                                    className="col-span-1 p-1 rounded bg-red-500/10 text-red-400 justify-self-center cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SUBTAB: SERVICES */}
              {contentSubTab === 'services' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold font-display text-white">Услуги студии</h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraftServices((prev) => [
                          ...prev,
                          {
                            id: `srv-${Date.now()}`,
                            enabled: true,
                            num: String(prev.length + 1).padStart(2, '0'),
                            title: 'New Service',
                            titleRu: 'Новая услуга',
                            description: 'Service description...',
                            descriptionRu: 'Описание услуги...',
                            iconType: 'video_production',
                            deliverables: ['Stage 1', 'Stage 2'],
                            deliverablesRu: ['Этап 1', 'Этап 2'],
                            metricStat: '4K Master',
                            metricLabel: 'Quality Standard',
                            imageUrl: ''
                          }
                        ])
                      }
                      className="px-4 py-2 rounded-xl bg-[#FF5722] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Добавить услугу</span>
                    </button>
                  </div>

                  {draft.services.map((srv, idx) => (
                    <div
                      key={srv.id}
                      className="p-5 rounded-2xl bg-[#111115] border border-white/10 space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                        <span className="font-bold text-white">
                          {srv.num} · {srv.titleRu}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateDraftServices((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, enabled: it.enabled === false } : it
                                )
                              )
                            }
                            className={`px-3 py-1 rounded-lg font-mono-code cursor-pointer ${
                              srv.enabled !== false
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-zinc-800 text-zinc-400 border border-white/10'
                            }`}
                          >
                            {srv.enabled !== false ? 'Включена' : 'Скрыта'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraftServices((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-4 space-y-2">
                          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-black border border-white/10">
                            <img
                              src={
                                (srv.imageUrl ? sanitizeHref(srv.imageUrl, '') : '') ||
                                DEFAULT_SERVICE_IMAGES[idx % DEFAULT_SERVICE_IMAGES.length]
                              }
                              alt={srv.titleRu}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={srv.imageUrl || ''}
                              onChange={(e) =>
                                updateDraftServices((prev) =>
                                  prev.map((it, i) => (i === idx ? { ...it, imageUrl: e.target.value } : it))
                                )
                              }
                              placeholder="Фото по умолчанию"
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setMediaPicker({
                                  title: `Выбрать фото услуги «${srv.titleRu}»`,
                                  kind: 'image',
                                  onSelect: (url) =>
                                    updateDraftServices((prev) =>
                                      prev.map((it, i) => (i === idx ? { ...it, imageUrl: url } : it))
                                    )
                                })
                              }
                              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                              title="Выбрать с сервера"
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                            </button>
                            <label className="px-2.5 py-1.5 rounded-lg bg-white/10 text-white cursor-pointer shrink-0">
                              {uploadingKey === `srv-${srv.id}` ? '...' : 'Фото'}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    uploadMediaFile(f, `srv-${srv.id}`, (url) =>
                                      updateDraftServices((prev) =>
                                        prev.map((it, i) => (i === idx ? { ...it, imageUrl: url } : it))
                                      )
                                    );
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={srv.titleRu}
                            onChange={(e) =>
                              updateDraftServices((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, titleRu: e.target.value } : it))
                              )
                            }
                            placeholder="Название RU"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                          <input
                            type="text"
                            value={srv.title}
                            onChange={(e) =>
                              updateDraftServices((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                              )
                            }
                            placeholder="Title EN"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                          <textarea
                            rows={2}
                            value={srv.descriptionRu}
                            onChange={(e) =>
                              updateDraftServices((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, descriptionRu: e.target.value } : it
                                )
                              )
                            }
                            placeholder="Описание RU"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                          <textarea
                            rows={2}
                            value={srv.description}
                            onChange={(e) =>
                              updateDraftServices((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                              )
                            }
                            placeholder="Description EN"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                          <input
                            type="text"
                            value={(srv.deliverablesRu || []).join(', ')}
                            onChange={(e) =>
                              updateDraftServices((prev) =>
                                prev.map((it, i) =>
                                  i === idx
                                    ? {
                                        ...it,
                                        deliverablesRu: e.target.value
                                          .split(',')
                                          .map((x) => x.trim())
                                          .filter(Boolean)
                                      }
                                    : it
                                )
                              )
                            }
                            placeholder="Теги процессов (RU, через запятую)"
                            className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SUBTAB: FORMATS */}
              {contentSubTab === 'formats' && (
                <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold font-display text-white">Форматы проектов (каталог)</h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraftContent((c) => ({
                          ...c,
                          formats: [
                            ...c.formats,
                            {
                              id: `fmt-${Date.now()}`,
                              num: String(c.formats.length + 1).padStart(2, '0'),
                              titleRu: 'Новый формат',
                              titleEn: 'New Format',
                              tagRu: 'Видео / 3D',
                              tagEn: 'Video / 3D',
                              serviceNameRu: 'Новый формат',
                              serviceNameEn: 'New Format',
                              enabled: true
                            }
                          ]
                        }))
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#FF5722] text-white font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Добавить формат</span>
                    </button>
                  </div>

                  {draft.content.formats.map((fmt, idx) => (
                    <div
                      key={fmt.id}
                      className="p-3 rounded-xl bg-black/45 border border-white/10 grid grid-cols-1 sm:grid-cols-6 gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={fmt.num}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.formats];
                            next[idx] = { ...fmt, num: e.target.value };
                            return { ...c, formats: next };
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/15 font-mono-code text-white"
                      />
                      <input
                        type="text"
                        value={fmt.titleRu}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.formats];
                            next[idx] = { ...fmt, titleRu: e.target.value };
                            return { ...c, formats: next };
                          })
                        }
                        placeholder="Название RU"
                        className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-white"
                      />
                      <input
                        type="text"
                        value={fmt.tagRu}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.formats];
                            next[idx] = { ...fmt, tagRu: e.target.value };
                            return { ...c, formats: next };
                          })
                        }
                        placeholder="Тег"
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => {
                            const next = [...c.formats];
                            next[idx] = { ...fmt, enabled: !fmt.enabled };
                            return { ...c, formats: next };
                          })
                        }
                        className={`px-2.5 py-1.5 rounded-lg font-mono-code cursor-pointer ${
                          fmt.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {fmt.enabled ? 'Вкл' : 'Выкл'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => ({
                            ...c,
                            formats: c.formats.filter((_, i) => i !== idx)
                          }))
                        }
                        className="p-1.5 rounded-lg bg-red-500/10 text-red-400 cursor-pointer justify-self-end"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* SUBTAB: PROCESS STEPS */}
              {contentSubTab === 'process' && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-[#111115] border border-white/10">
                    <div>
                      <h2 className="text-base font-bold font-display text-white">
                        Этапы работы ({draft.content.process.steps.length})
                      </h2>
                      <p className="text-xs text-zinc-400">
                        Можно добавлять 6-й и следующие этапы — лента на сайте подстроится автоматически.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraftContent((c) => {
                          const nextNum = String(c.process.steps.length + 1).padStart(2, '0');
                          return {
                            ...c,
                            process: {
                              ...c.process,
                              steps: [
                                ...c.process.steps,
                                {
                                  id: `step-${Date.now()}`,
                                  step: nextNum,
                                  tag: 'DELIVERY',
                                  titleRu: 'Новый этап производства',
                                  titleEn: 'New Production Stage',
                                  descRu: 'Описание этапа работы...',
                                  descEn: 'Stage description...',
                                  image: '',
                                  badge: `${nextNum} / STAGE`
                                }
                              ]
                            }
                          };
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#FF5722] text-white font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Добавить этап</span>
                    </button>
                  </div>

                  {draft.content.process.steps.map((st, idx) => (
                    <div
                      key={st.id || st.step}
                      className="p-5 rounded-2xl bg-[#111115] border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                    >
                      <div className="md:col-span-4 space-y-2">
                        <div className="aspect-[16/10] rounded-xl overflow-hidden bg-black border border-white/10">
                          <img
                            src={
                              (st.image ? sanitizeHref(st.image, '') : '') ||
                              DEFAULT_PROCESS_IMAGES[idx % DEFAULT_PROCESS_IMAGES.length]
                            }
                            alt={st.titleRu}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={st.image}
                            onChange={(e) =>
                              updateDraftContent((c) => {
                                const next = [...c.process.steps];
                                next[idx] = { ...st, image: e.target.value };
                                return { ...c, process: { ...c.process, steps: next } };
                              })
                            }
                            placeholder="Кадр по умолчанию"
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 font-mono-code text-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setMediaPicker({
                                title: `Выбрать фото для этапа «${st.titleRu}»`,
                                kind: 'image',
                                onSelect: (url) =>
                                  updateDraftContent((c) => {
                                    const next = [...c.process.steps];
                                    next[idx] = { ...st, image: url };
                                    return { ...c, process: { ...c.process, steps: next } };
                                  })
                              })
                            }
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                            title="Выбрать с сервера"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                          </button>
                          <label className="px-2.5 py-1.5 rounded-lg bg-white/10 text-white cursor-pointer shrink-0">
                            {uploadingKey === `step-${st.step}` ? '...' : 'Фото'}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  uploadMediaFile(f, `step-${st.step}`, (url) =>
                                    updateDraftContent((c) => {
                                      const next = [...c.process.steps];
                                      next[idx] = { ...st, image: url };
                                      return { ...c, process: { ...c.process, steps: next } };
                                    })
                                  );
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="md:col-span-8 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-code text-orange-400 font-bold">
                            Этап {st.step} ({st.tag})
                          </span>
                          {draft.content.process.steps.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateDraftContent((c) => ({
                                  ...c,
                                  process: {
                                    ...c.process,
                                    steps: c.process.steps.filter((_, i) => i !== idx)
                                  }
                                }))
                              }
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={st.titleRu}
                            onChange={(e) =>
                              updateDraftContent((c) => {
                                const next = [...c.process.steps];
                                next[idx] = { ...st, titleRu: e.target.value };
                                return { ...c, process: { ...c.process, steps: next } };
                              })
                            }
                            placeholder="Название этапа (RU)"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                          <input
                            type="text"
                            value={st.titleEn}
                            onChange={(e) =>
                              updateDraftContent((c) => {
                                const next = [...c.process.steps];
                                next[idx] = { ...st, titleEn: e.target.value };
                                return { ...c, process: { ...c.process, steps: next } };
                              })
                            }
                            placeholder="Stage Title (EN)"
                            className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                          <textarea
                            rows={2}
                            value={st.descRu}
                            onChange={(e) =>
                              updateDraftContent((c) => {
                                const next = [...c.process.steps];
                                next[idx] = { ...st, descRu: e.target.value };
                                return { ...c, process: { ...c.process, steps: next } };
                              })
                            }
                            placeholder="Описание RU"
                            className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 8: SEO, INDEXING & ANALYTICS COUNTERS ==================== */}
          {activeTab === 'seo_analytics' && (() => {
            const seo = draft.content.seo;
            const updateSeo = (patch: Partial<SiteContentConfig['seo']>) => {
              updateDraftContent((c) => ({
                ...c,
                seo: { ...c.seo, ...patch }
              }));
            };
            const previewDomain =
              seo.siteUrl ||
              (typeof window !== 'undefined' ? window.location.origin : 'https://synthese.studio');

            return (
              <div className="space-y-6 text-xs">
                {/* Technical Readiness Checklist */}
                <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[#FF5722]" />
                        <h2 className="text-lg font-bold font-display text-white">
                          Технический SEO-фундамент и индексация
                        </h2>
                      </div>
                      <p className="text-zinc-400 mt-1">
                        Сервер автоматически отдаёт мета-теги, OpenGraph, Schema.org, robots.txt и sitemap.xml поисковым роботам Яндекса и Google.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href="/robots.txt"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-mono-code flex items-center gap-1.5"
                      >
                        <span>/robots.txt</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href="/sitemap.xml"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-mono-code flex items-center gap-1.5"
                      >
                        <span>/sitemap.xml</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                    {[
                      'robots.txt & закрытый /admin',
                      'Динамический sitemap.xml (+фото)',
                      'Schema.org JSON-LD + OpenGraph',
                      'SSR-подстановка тегов с сервера'
                    ].map((label) => (
                      <div
                        key={label}
                        className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono-code text-[11px]"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Indexing, Domain & Meta Tags */}
                <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-[#FF5722]" />
                      <h2 className="text-lg font-bold font-display text-white">
                        Поисковые теги (Title, Description, OpenGraph)
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateSeo({ allowIndexing: !seo.allowIndexing })}
                      className={`px-3.5 py-2 rounded-xl border font-mono-code text-[11px] flex items-center gap-2 cursor-pointer transition-colors ${
                        seo.allowIndexing
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-red-500/15 border-red-500/35 text-red-300'
                      }`}
                    >
                      {seo.allowIndexing ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>
                        {seo.allowIndexing
                          ? 'Индексация разрешена (index, follow)'
                          : 'Сайт закрыт от поиска (noindex)'}
                      </span>
                    </button>
                  </div>

                  {/* Live Google/Yandex Snippet Preview */}
                  <div className="p-4 rounded-xl bg-[#0B0B0E] border border-white/10 space-y-1">
                    <div className="text-[10px] font-mono-code uppercase tracking-wider text-zinc-500 mb-1.5">
                      Предпросмотр сниппета в поиске (Яндекс / Google)
                    </div>
                    <div className="text-[11px] font-mono-code text-emerald-400 truncate">
                      {previewDomain}
                    </div>
                    <div className="text-base font-semibold text-blue-400 leading-snug">
                      {seo.titleRu || `${draft.content.branding.studioName} | ${draft.content.branding.descriptor}`}
                    </div>
                    <div className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                      {seo.descriptionRu || draft.content.hero.subtitleRu}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Основной домен сайта (для canonical и sitemap.xml)
                      </label>
                      <input
                        type="url"
                        value={seo.siteUrl}
                        onChange={(e) => updateSeo({ siteUrl: e.target.value })}
                        placeholder="https://synthese.studio (если пусто — текущий домен)"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Обложка для репостов в Telegram / соцсетях (og:image)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={seo.ogImageUrl}
                          onChange={(e) => updateSeo({ ogImageUrl: e.target.value })}
                          placeholder="По умолчанию — фото Hero или обложка 1-го кейса"
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                        />
                        <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer flex items-center gap-1.5 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Загрузить</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadMediaFile(f, 'seo-og', (url) => updateSeo({ ogImageUrl: url }));
                              }
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaPicker({
                              title: 'Выбрать картинку для OpenGraph (соцсети и мессенджеры)',
                              kind: 'image',
                              onSelect: (url) => updateSeo({ ogImageUrl: url })
                            })
                          }
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 cursor-pointer shrink-0"
                          title="Выбрать из медиатеки сервера"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-400 mb-1">
                        <span>SEO Title (RU)</span>
                        <span className={seo.titleRu.length > 65 ? 'text-amber-400' : 'text-zinc-500'}>
                          {seo.titleRu.length} / 60 симв.
                        </span>
                      </div>
                      <input
                        type="text"
                        value={seo.titleRu}
                        onChange={(e) => updateSeo({ titleRu: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-400 mb-1">
                        <span>SEO Title (EN)</span>
                        <span className={seo.titleEn.length > 65 ? 'text-amber-400' : 'text-zinc-500'}>
                          {seo.titleEn.length} / 60 симв.
                        </span>
                      </div>
                      <input
                        type="text"
                        value={seo.titleEn}
                        onChange={(e) => updateSeo({ titleEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-400 mb-1">
                        <span>Meta Description (RU)</span>
                        <span className={seo.descriptionRu.length > 165 ? 'text-amber-400' : 'text-zinc-500'}>
                          {seo.descriptionRu.length} / 160 симв.
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={seo.descriptionRu}
                        onChange={(e) => updateSeo({ descriptionRu: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-400 mb-1">
                        <span>Meta Description (EN)</span>
                        <span className={seo.descriptionEn.length > 165 ? 'text-amber-400' : 'text-zinc-500'}>
                          {seo.descriptionEn.length} / 160 симв.
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={seo.descriptionEn}
                        onChange={(e) => updateSeo({ descriptionEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Ключевые слова (Keywords RU, через запятую)
                      </label>
                      <input
                        type="text"
                        value={seo.keywordsRu}
                        onChange={(e) => updateSeo({ keywordsRu: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Ключевые слова (Keywords EN, comma-separated)
                      </label>
                      <input
                        type="text"
                        value={seo.keywordsEn}
                        onChange={(e) => updateSeo({ keywordsEn: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Analytics Counters & Webmaster Verification */}
                <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#FF5722]" />
                      <h2 className="text-lg font-bold font-display text-white">
                        Метрики, счётчики и вебмастер (подключение без кода)
                      </h2>
                    </div>
                    <p className="text-zinc-400 mt-1">
                      Укажите только ID счётчиков — сервер сам безопасно встроит их на публичный сайт (в админке счётчики отключены, чтобы не портить статистику).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Яндекс.Метрика (ID счётчика)
                      </label>
                      <input
                        type="text"
                        value={seo.yandexMetrikaId}
                        onChange={(e) => updateSeo({ yandexMetrikaId: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                        placeholder="Например: 98765432"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                      />
                      <span className="text-[10px] text-zinc-500 font-mono-code">
                        Включает Вебвизор, карту кликов и точный отказ
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Google Analytics 4 (Measurement ID)
                      </label>
                      <input
                        type="text"
                        value={seo.googleAnalyticsId}
                        onChange={(e) => updateSeo({ googleAnalyticsId: e.target.value.trim().toUpperCase().slice(0, 20) })}
                        placeholder="Например: G-XXXXXXXXXX"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                      />
                      <span className="text-[10px] text-zinc-500 font-mono-code">
                        Формат G-... из потока данных GA4
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Google Tag Manager (Container ID)
                      </label>
                      <input
                        type="text"
                        value={seo.googleTagManagerId}
                        onChange={(e) => updateSeo({ googleTagManagerId: e.target.value.trim().toUpperCase().slice(0, 18) })}
                        placeholder="Например: GTM-XXXXXXX"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                      />
                      <span className="text-[10px] text-zinc-500 font-mono-code">
                        Для подключения дополнительных тегов через GTM
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        VK Реклама / Top.Mail.Ru (ID пикселя)
                      </label>
                      <input
                        type="text"
                        value={seo.vkPixelId}
                        onChange={(e) => updateSeo({ vkPixelId: e.target.value.replace(/\D/g, '').slice(0, 14) })}
                        placeholder="Например: 3456789"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Код Яндекс.Вебмастер (yandex-verification)
                      </label>
                      <input
                        type="text"
                        value={seo.yandexVerification}
                        onChange={(e) => updateSeo({ yandexVerification: e.target.value.trim().slice(0, 80) })}
                        placeholder='Только значение content="..."'
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                        Код Google Search Console (verification)
                      </label>
                      <input
                        type="text"
                        value={seo.googleVerification}
                        onChange={(e) => updateSeo({ googleVerification: e.target.value.trim().slice(0, 80) })}
                        placeholder='Только значение content="..."'
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-zinc-300 space-y-1.5 leading-relaxed">
                    <div className="font-semibold text-white">Порядок запуска SEO на домене Fornex:</div>
                    <div>1. Укажите ваш боевой домен в поле «Основной домен сайта» и нажмите «Сохранить все».</div>
                    <div>2. Создайте счётчик в Яндекс.Метрике и/или GA4 и вставьте их ID выше.</div>
                    <div>3. Добавьте домен в Яндекс.Вебмастер и Google Search Console, вставьте коды подтверждения и отправьте ссылку <code className="text-orange-300">/sitemap.xml</code>.</div>
                    <div>4. После этого SEO-специалист сможет запускать внешние работы: семантику, ссылки и рекламу.</div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ==================== TAB 7: CALCULATOR, ANALYTICS, BACKUP & SECURITY ==================== */}
          {activeTab === 'calculator_system' && (
            <div className="space-y-6 text-xs">
              {/* Calculator Config */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <h2 className="text-lg font-bold font-display text-white">
                  Калькулятор сметы и курсы валют (BYN / USD / RUB)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Курс BYN за $1
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={draft.content.calculator.rates.BYN}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          calculator: {
                            ...c.calculator,
                            rates: { ...c.calculator.rates, BYN: Number(e.target.value) || 3.25 }
                          }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Курс RUB за $1
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={draft.content.calculator.rates.RUB}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          calculator: {
                            ...c.calculator,
                            rates: { ...c.calculator.rates, RUB: Number(e.target.value) || 95 }
                          }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono-code text-zinc-400 mb-1">
                      Валюта по умолчанию
                    </label>
                    <select
                      value={draft.content.calculator.defaultCurrency}
                      onChange={(e) =>
                        updateDraftContent((c) => ({
                          ...c,
                          calculator: {
                            ...c.calculator,
                            defaultCurrency: e.target.value as CurrencyCode
                          }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white font-mono-code"
                    >
                      <option value="BYN">BYN</option>
                      <option value="USD">USD ($)</option>
                      <option value="RUB">RUB (₽)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="text-[11px] font-mono-code text-zinc-400">
                    Базовая стоимость направлений (в USD — пересчёт в BYN и RUB происходит автоматически):
                  </div>
                  {draft.content.calculator.formats.map((fmt, idx) => (
                    <div
                      key={fmt.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-black/40 border border-white/10"
                    >
                      <input
                        type="text"
                        value={fmt.labelRu}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.calculator.formats];
                            next[idx] = { ...fmt, labelRu: e.target.value };
                            return { ...c, calculator: { ...c.calculator, formats: next } };
                          })
                        }
                        className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-white"
                      />
                      <input
                        type="number"
                        value={fmt.minUsd}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.calculator.formats];
                            next[idx] = { ...fmt, minUsd: Number(e.target.value) || 0 };
                            return { ...c, calculator: { ...c.calculator, formats: next } };
                          })
                        }
                        className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-white font-mono-code"
                        placeholder="Min USD"
                      />
                      <input
                        type="number"
                        value={fmt.maxUsd}
                        onChange={(e) =>
                          updateDraftContent((c) => {
                            const next = [...c.calculator.formats];
                            next[idx] = { ...fmt, maxUsd: Number(e.target.value) || 0 };
                            return { ...c, calculator: { ...c.calculator, formats: next } };
                          })
                        }
                        className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-white font-mono-code"
                        placeholder="Max USD"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftContent((c) => {
                            const next = [...c.calculator.formats];
                            next[idx] = { ...fmt, enabled: !fmt.enabled };
                            return { ...c, calculator: { ...c.calculator, formats: next } };
                          })
                        }
                        className={`sm:col-span-1 py-1.5 rounded-lg font-mono-code cursor-pointer ${
                          fmt.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {fmt.enabled ? 'Вкл' : 'Выкл'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real Analytics Log */}
              <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#FF5722]" />
                  <h2 className="text-lg font-bold font-display text-white">Журнал событий (SQLite)</h2>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                  {(analytics?.recentEvents || []).map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-black/40 border border-white/5 font-mono-code text-[11px]"
                    >
                      <span className="text-orange-400 shrink-0">{ev.type}</span>
                      <span className="text-zinc-300 truncate flex-1">{ev.label}</span>
                      <span className="text-zinc-500 shrink-0">
                        {new Date(ev.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Backup & Security */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-[#FF5722]" />
                    <h2 className="text-base font-bold font-display text-white">Резервные копии (JSON)</h2>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Скачать бэкап</span>
                    </button>

                    <label className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold flex items-center gap-2 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Загрузить бэкап</span>
                      <input
                        type="file"
                        accept=".json,application/json"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImportBackup(f);
                        }}
                      />
                    </label>
                  </div>

                  <div className="pt-2 border-t border-white/10">
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="text-xs font-mono-code text-zinc-400 hover:text-red-400 flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Сбросить настройки сайта до заводских</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleResetDefaults}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                        >
                          Подтвердить сброс
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-zinc-300 cursor-pointer"
                        >
                          Отмена
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#111115] border border-white/10 space-y-4">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#FF5722]" />
                    <h2 className="text-base font-bold font-display text-white">Пароль администратора</h2>
                  </div>
                  {authStatus.usingEnvPasscode ? (
                    <p className="text-zinc-400 leading-relaxed">
                      Пароль задан через переменную окружения{' '}
                      <code className="text-orange-300">ADMIN_PASSCODE</code> на сервере / в панели Fornex.
                    </p>
                  ) : (
                    <form onSubmit={handleChangePassword} className="space-y-3">
                      <input
                        type="password"
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="Новый пароль (мин. 6 символов)"
                        className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer"
                      >
                        Обновить пароль
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Server Media Library Picker Modal */}
      {mediaPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setMediaPicker(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-[#111115] border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#16161C] border-b border-white/10 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{mediaPicker.title}</h3>
                <p className="text-[11px] font-mono-code text-zinc-400">
                  Файлы из каталога /uploads/ на вашем сервере
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-1.5 rounded-xl bg-[#FF5722] text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === 'picker-upload' ? 'Загрузка...' : 'Загрузить новый'}</span>
                  <input
                    type="file"
                    accept={
                      mediaPicker.kind === 'video'
                        ? 'video/mp4,video/webm,video/quicktime'
                        : mediaPicker.kind === 'image'
                        ? 'image/jpeg,image/png,image/webp,image/gif'
                        : 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime'
                    }
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadMediaFile(f, 'picker-upload', (url) => {
                          mediaPicker.onSelect(url);
                          setMediaPicker(null);
                        });
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setMediaPicker(null)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {serverMedia.filter((m) => mediaPicker.kind === 'all' || m.kind === mediaPicker.kind)
                .length === 0 ? (
                <div className="py-12 text-center text-xs font-mono-code text-zinc-500 border border-dashed border-white/10 rounded-xl">
                  Подходящих файлов на сервере пока нет. Загрузите файл кнопкой «Загрузить новый» выше.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {serverMedia
                    .filter((m) => mediaPicker.kind === 'all' || m.kind === mediaPicker.kind)
                    .map((file) => (
                      <button
                        key={file.fileName}
                        type="button"
                        onClick={() => {
                          mediaPicker.onSelect(file.url);
                          setIsDirty(true);
                          setMediaPicker(null);
                          showToast('ok', `Выбран файл ${file.fileName}`);
                        }}
                        className="group text-left rounded-xl bg-black/50 border border-white/10 hover:border-[#FF5722] overflow-hidden cursor-pointer transition-all"
                      >
                        <div className="aspect-[16/10] bg-black relative">
                          {file.kind === 'video' ? (
                            <video
                              src={file.url}
                              muted
                              preload="metadata"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={file.url}
                              alt={file.fileName}
                              className="w-full h-full object-cover"
                            />
                          )}
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono-code text-zinc-300">
                            {formatFileSize(file.sizeBytes)}
                          </span>
                        </div>
                        <div className="p-2 font-mono-code text-[11px] text-zinc-300 group-hover:text-white truncate">
                          {file.fileName}
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
