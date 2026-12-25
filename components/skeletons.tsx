const block = "animate-pulse rounded-2xl bg-surface";

export function QuotaSkeleton() {
  return (
    <section className="mt-10" aria-busy="true">
      <h2 className="mb-4 text-xl font-semibold">حصتك اليوم</h2>
      <div className={`${block} h-60`}>
        <span className="sr-only">جارٍ تحميل الحصة</span>
      </div>
    </section>
  );
}

export function ModelsSkeleton() {
  return (
    <section className="mt-12" aria-busy="true">
      <h2 className="mb-4 text-xl font-semibold">النماذج المتاحة</h2>
      <div className={`${block} h-160`}>
        <span className="sr-only">جارٍ تحميل النماذج</span>
      </div>
    </section>
  );
}
