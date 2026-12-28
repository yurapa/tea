'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { useToast } from '@/hooks/use-toast';

const DbOutageToast = () => {
  const pathname = usePathname();
  const t = useTranslations('Toast');
  const { toast } = useToast();

  useEffect(() => {
    let shown = false;
    let frame = 0;

    const showIfUnavailable = () => {
      if (shown) return;
      if (!document.querySelector('[data-db-unavailable]')) return;

      shown = true;
      toast({
        title: t('error'),
        description: t('catalogUnavailable'),
        variant: 'destructive',
      });
    };

    showIfUnavailable();
    frame = window.requestAnimationFrame(showIfUnavailable);

    const observer = new MutationObserver(showIfUnavailable);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    const interval = window.setInterval(showIfUnavailable, 250);
    const timeout = window.setTimeout(() => {
      observer.disconnect();
      window.clearInterval(interval);
    }, 5000);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [pathname, t, toast]);

  return null;
};

export default DbOutageToast;
