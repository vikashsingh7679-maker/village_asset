import { SAMPLE_NOTICE } from "../data/sampleAssets.js";

export default function SampleDataBanner({ className = "" }) {
  return (
    <div
      role="status"
      className={`rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950 ${className}`}
    >
      <p>
        <span className="mr-2 inline-block rounded-md bg-amber-200 px-2 py-0.5 text-xs font-bold uppercase tracking-wide">
          Sample data
        </span>
        {SAMPLE_NOTICE}
      </p>
    </div>
  );
}
