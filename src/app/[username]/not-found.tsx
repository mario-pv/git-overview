import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <>
      <Header />
      <div className="flex min-h-[70vh] flex-col items-center justify-center p-8 text-center">
        <div className="rounded-full bg-[var(--color-bg-secondary)] p-4 border border-[var(--color-border-default)]">
          <svg className="h-10 w-10 text-[var(--color-text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
          User Not Found
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)] max-w-md">
          We couldn&apos;t find this username on GitHub. Please check the spelling or search for another developer.
        </p>
        <div className="mt-6">
          <Button variant="primary" href="/" size="md">
            Back to Home
          </Button>
        </div>
      </div>
      <Footer />
    </>
  );
}

