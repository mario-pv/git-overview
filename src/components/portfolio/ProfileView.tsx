'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { GitHubProfile } from '@/lib/types/github';
import type { ExportFormat, TemplateType } from '@/lib/types/portfolio';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { TemplateGitHub } from '@/components/templates/TemplateGitHub';
import { TemplateProjectFocused } from '@/components/templates/TemplateProjectFocused';
import { QRModal } from '@/components/ui/QRModal';
import { generateQRCode } from '@/lib/utils/qr';
import { exportPortfolioNode } from '@/lib/utils/export-portfolio';

interface ProfileViewProps {
  profile: GitHubProfile;
  initialViews: number;
  initialTemplate?: TemplateType;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  initialViews,
  initialTemplate = 'github',
}) => {
  const [template, setTemplate] = useState<TemplateType>(initialTemplate);
  const [views, setViews] = useState(initialViews);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const exportRef = useRef<HTMLDivElement | null>(null);

  const profileUrl = typeof window !== 'undefined' ? window.location.href : '';

  useEffect(() => {
    // Fire-and-forget view beacon
    fetch('/api/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: profile.user.login }),
    }).catch(() => {});
  }, [profile.user.login]);

  const handleExport = async (format: ExportFormat) => {
    if (!exportRef.current || isExporting) return;
    try {
      setIsExporting(true);
      await exportPortfolioNode(exportRef.current, profile.user.login, format);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.user.name || profile.user.login}'s Portfolio`,
          url: profileUrl,
        });
        return;
      } catch {}
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(profileUrl);
      alert('Portfolio link copied to clipboard!');
    }
  };

  const handleQRCode = async () => {
    try {
      const dataUrl = await generateQRCode(profileUrl);
      setQrDataUrl(dataUrl);
      setQrOpen(true);
    } catch (err) {
      console.error('QR code generation failed:', err);
    }
  };

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `${profile.user.login}-qr.png`;
    link.href = qrDataUrl;
    link.click();
  };

  return (
    <>
      <Header
        username={profile.user.login}
        template={template}
        showControls
        isExporting={isExporting}
        onTemplateChange={setTemplate}
        onExport={handleExport}
        onShare={handleShare}
        onQRCode={handleQRCode}
      />

      <main className="min-h-screen">
        <div ref={exportRef} className="relative bg-[var(--color-bg-primary)]">
          {template === 'github' && <TemplateGitHub profile={profile} views={views} />}
          {template === 'project-focused' && (
            <TemplateProjectFocused profile={profile} views={views} />
          )}
        </div>
      </main>

      {qrOpen && (
        <QRModal
          qrDataUrl={qrDataUrl}
          url={profileUrl}
          onClose={() => setQrOpen(false)}
          onDownload={downloadQR}
        />
      )}

      <Footer />
    </>
  );
};

