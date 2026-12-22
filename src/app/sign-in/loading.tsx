import { t } from '@/i18n';

export default function SignInLoading() {
  return (
    <p role="status" className="p-4 text-lg">
      {t('app.loading')}
    </p>
  );
}
