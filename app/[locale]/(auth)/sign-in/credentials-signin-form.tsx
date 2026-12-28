'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signInDefaultValues } from '@/lib/default-values';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { useActionState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useFormStatus } from 'react-dom';
import { signInWithCredentials } from '@/lib/actions/user.actions';
import { useSearchParams } from 'next/navigation';
import { getSafeCallbackUrl } from '@/lib/safe-redirect';

const SignInButton = () => {
  const t = useTranslations('Auth');
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending} className="w-full" variant="default">
      {pending ? t('signingIn') : t('signInWithCredentials')}
    </Button>
  );
};

const CredentialsSignInForm = () => {
  const t = useTranslations('Auth');
  const { toast } = useToast();
  const [data, action] = useActionState(signInWithCredentials, {
    success: false,
    message: '',
  });

  useEffect(() => {
    if (data?.message && !data.success) {
      toast({ variant: 'destructive', description: data.message });
    }
  }, [data, toast]);

  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get('callbackUrl'));

  return (
    <form action={action}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <div className="space-y-6">
        <div>
          <Label htmlFor="email">{t('email')}</Label>
          <Input
            id="email"
            name="email"
            required
            type="email"
            defaultValue={signInDefaultValues.email}
            autoComplete="email"
          />
        </div>
        <div>
          <Label htmlFor="password">{t('password')}</Label>
          <Input
            id="password"
            name="password"
            required
            type="password"
            defaultValue={signInDefaultValues.password}
            autoComplete="current-password"
          />
        </div>
        <div>
          <SignInButton />
        </div>

        {data && !data.success && <div className="text-center text-destructive">{data.message}</div>}

        <div className="text-center text-sm text-muted-foreground">
          {t('dontHaveAccount')}{' '}
          <Link href="/sign-up" className="text-accent hover:underline font-medium">
            {t('signUp')}
          </Link>
        </div>
      </div>
    </form>
  );
};

export default CredentialsSignInForm;
