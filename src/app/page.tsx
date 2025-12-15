import { AppHeader } from '@/components/app-header';
import { InvoiceProcessor } from '@/components/invoice-processor';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <InvoiceProcessor />
      </main>
    </div>
  );
}
