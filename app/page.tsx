import { Suspense } from "react";
import { HeaderActions } from "@/components/header-actions";
import { ModelsExplorer } from "@/components/models-explorer";
import { Notice } from "@/components/notice";
import { QuotaPanel } from "@/components/quota-panel";
import { ModelsSkeleton, QuotaSkeleton } from "@/components/skeletons";
import { UpdatedAt } from "@/components/updated-at";
import { getFreeModels, getQuota } from "@/lib/openrouter";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-2xl font-semibold leading-snug sm:text-3xl">
            نماذج OpenRouter المجانية
          </h1>
          <p className="mt-1 min-h-6 text-sm leading-6 text-muted">
            <Suspense>
              <LastUpdate />
            </Suspense>
          </p>
        </div>
        <HeaderActions />
      </header>

      <Suspense fallback={<QuotaSkeleton />}>
        <QuotaSection />
      </Suspense>

      <Suspense fallback={<ModelsSkeleton />}>
        <ModelsSection />
      </Suspense>
    </main>
  );
}

async function LastUpdate() {
  const result = await getFreeModels();
  return result.ok ? <UpdatedAt timestamp={result.fetchedAt} /> : null;
}

async function QuotaSection() {
  return <QuotaPanel result={await getQuota()} />;
}

async function ModelsSection() {
  const result = await getFreeModels();
  if (!result.ok) {
    return (
      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold">النماذج المتاحة</h2>
        <Notice title="تعذّر تحميل قائمة النماذج">
          {result.status
            ? `ردّ OpenRouter بالخطأ ${result.status}. `
            : "لم يصل رد من OpenRouter. تحقق من اتصالك بالإنترنت. "}
          اضغط «تحديث» للمحاولة مرة أخرى.
        </Notice>
      </section>
    );
  }
  return <ModelsExplorer models={result.models} total={result.total} />;
}
