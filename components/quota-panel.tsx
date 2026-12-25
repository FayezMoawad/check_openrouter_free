import { UNKNOWN, formatNumber } from "@/lib/format";
import type { Quota, QuotaResult } from "@/lib/types";
import { Notice } from "./notice";
import { ResetCountdown } from "./reset-countdown";

const MAX_CELLS = 50;

export function QuotaPanel({ result }: { result: QuotaResult }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-semibold">حصتك اليوم</h2>
      {result.ok ? <QuotaDetails quota={result.quota} /> : <QuotaProblem result={result} />}
    </section>
  );
}

function QuotaDetails({ quota }: { quota: Quota }) {
  const { used, limit, remaining, isFreeTier } = quota;
  const account = isFreeTier === null ? UNKNOWN : isFreeTier ? "مجاني" : "مدفوع";

  return (
    <div className="rounded-2xl bg-surface p-5 sm:p-8">
      <p className="text-lg leading-relaxed sm:text-xl">
        {remaining === null ? (
          "عدد الطلبات المتبقية غير متاح"
        ) : (
          <>
            الطلبات المتبقية:{" "}
            <strong className="text-3xl font-semibold sm:text-4xl">{formatNumber(remaining)}</strong>
            {limit !== null && ` من ${formatNumber(limit)}`}
          </>
        )}
      </p>

      {limit !== null && limit > 0 && remaining !== null && (
        <QuotaStrip limit={limit} remaining={remaining} />
      )}

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        <Fact label="المستخدم">{formatNumber(used)}</Fact>
        <Fact label="الحد اليومي">{formatNumber(limit)}</Fact>
        <Fact label="نوع الحساب">{account}</Fact>
        <Fact label="تتجدد الحصة">
          <ResetCountdown />
        </Fact>
      </dl>
    </div>
  );
}

/** One cell per request, or per equal batch of requests when the limit is large. */
function QuotaStrip({ limit, remaining }: { limit: number; remaining: number }) {
  const perCell = Math.ceil(limit / MAX_CELLS);
  const cells = Math.ceil(limit / perCell);
  const left = Math.min(cells, Math.max(0, Math.ceil(remaining / perCell)));

  return (
    <>
      <div
        role="img"
        aria-label={`بقي ${remaining} من ${limit} طلب`}
        className="mt-5 flex h-12 gap-0.5 sm:gap-1"
      >
        {Array.from({ length: cells }, (_, i) => (
          <span key={i} className={`flex-1 rounded-xs ${i < left ? "bg-left" : "bg-spent"}`} />
        ))}
      </div>
      {perCell > 1 && (
        <p className="mt-2 text-xs text-muted">كل خانة تمثل {formatNumber(perCell)} من الطلبات</p>
      )}
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-medium">{children}</dd>
    </div>
  );
}

function QuotaProblem({ result }: { result: Extract<QuotaResult, { ok: false }> }) {
  const file = <code dir="ltr">web/.env.local</code>;
  const variable = <code dir="ltr">OPENROUTER_API_KEY</code>;

  if (result.reason === "missing-key") {
    return (
      <Notice title="أضف مفتاح OpenRouter لعرض حصتك">
        ضع المفتاح في المتغير {variable} داخل الملف {file} ثم أعد تشغيل الخادم. قائمة النماذج تعمل
        بدون مفتاح.
      </Notice>
    );
  }
  if (result.reason === "invalid-key") {
    return (
      <Notice title="رفض OpenRouter المفتاح">
        تأكد أن قيمة {variable} في الملف {file} صحيحة وأن المفتاح ما زال فعالًا، ثم أعد تشغيل
        الخادم.
      </Notice>
    );
  }
  return (
    <Notice title="تعذّر تحميل الحصة">
      {result.status
        ? `ردّ OpenRouter بالخطأ ${result.status}. `
        : "لم يصل رد من OpenRouter. تحقق من اتصالك بالإنترنت. "}
      اضغط «تحديث» للمحاولة مرة أخرى.
    </Notice>
  );
}
