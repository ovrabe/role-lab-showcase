import { ShieldAlert } from "lucide-react";
import type { SensitiveFind } from "./sensitiveData";
import { t } from "../i18n";

/** What the check found in the text about to be sent: blocking finds stop the sending. */
export function SensitiveNotice({ finds }: { finds: SensitiveFind[] }) {
  if (finds.length === 0) return null;
  const blocking = finds.some((find) => find.blocking);
  const text = t().customTask.sensitive;
  return (
    <div role="alert" className="flex gap-2 rounded-control bg-notice p-3 text-sm text-notice-ink">
      <ShieldAlert aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">
          {blocking ? text.blocking : text.maybePhone}
        </p>
        <ul className="mt-1 list-disc pl-5">
          {finds.map((find, index) => (
            <li key={index}>
              {text.kinds[find.kind]}: <code>{find.text}</code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
