import BackendArchitecture from '@/components/illustration/backend-architecture';
import CloudAndDevOps from '@/components/illustration/cloud-and-devops';
import IntegrationsIllustration from '@/components/illustration/integrations';

// The box sizes the illustrations really get: skill cards and the full-screen view.
const PREVIEW_SIZES = [
  { label: 'Mobile card', w: 311, h: 224 },
  { label: 'Desktop card', w: 460, h: 288 },
  { label: 'Mobile full screen', w: 343, h: 600 },
  { label: 'Desktop full screen', w: 1100, h: 700 },
];

export default function page() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-8 overflow-hidden bg-neutral-900 p-8">
      {[
        { name: 'Cloud', Illustration: CloudAndDevOps },
        { name: 'Integrations', Illustration: IntegrationsIllustration },
        { name: 'Backend', Illustration: BackendArchitecture },
      ].map(({ name, Illustration }) => (
        <section key={name} className="flex w-full flex-col items-center gap-3">
          <h2 className="text-sm font-bold text-neutral-300">{name}</h2>
          <div className="flex w-full flex-wrap items-start justify-center gap-6 text-neutral-200">
            {PREVIEW_SIZES.map((p) => (
              <div key={p.label} className="flex flex-col gap-2">
                <span className="font-mono text-xs text-neutral-500">
                  {p.label} · {p.w}×{p.h}
                </span>
                <div
                  data-preview={`${name} ${p.label}`}
                  className="relative overflow-hidden rounded-2xl bg-white/[0.04]"
                  style={{ width: p.w, height: p.h }}
                >
                  <Illustration />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
