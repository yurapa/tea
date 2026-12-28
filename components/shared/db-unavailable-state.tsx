import Link from 'next/link';

import { Button } from '@/components/ui/button';
import DbUnavailableMarker from '@/components/shared/db-unavailable-marker';

const DbUnavailableState = ({
  title,
  description,
  actionHref = '/search',
  actionLabel,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel: string;
}) => {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center">
      <DbUnavailableMarker show />
      <h1 className="font-playfair text-2xl font-bold text-foreground">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
      <Button asChild>
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    </div>
  );
};

export default DbUnavailableState;
