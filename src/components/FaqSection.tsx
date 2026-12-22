import { useId } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { faqs, whatsappUrl } from "@/data/siteContent";

// Same markup as the former Radix accordion; closed answers stay in the HTML. Behaviour: src/scripts/faq.ts.
export const FaqList = ({ items }: { items: { question: string; answer: string }[] }) => {
  const id = useId();
  return (
    <div data-faq className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]" data-orientation="vertical">
      {items.map((item, index) => (
        <div key={item.question} data-faq-item data-state="closed" data-orientation="vertical" className="border-b border-white/10 last:border-0">
          <h3 data-orientation="vertical" data-state="closed">
            <button type="button" aria-controls={`${id}-answer-${index}`} aria-expanded="false" data-state="closed" data-orientation="vertical" id={`${id}-question-${index}`} className="faq-trigger flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-sm font-medium text-foreground sm:px-6">
              {item.question}
              <ChevronDown size={17} className="shrink-0 text-text-muted transition-transform duration-200" />
            </button>
          </h3>
          <div data-state="closed" id={`${id}-answer-${index}`} role="region" aria-labelledby={`${id}-question-${index}`} data-orientation="vertical" className="faq-content overflow-hidden text-sm leading-7 text-text-secondary data-[state=closed]:hidden">
            <div className="px-5 pb-5 sm:px-6">{item.answer}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const FaqSection = () => (
  <section id="faq" className="px-4 py-24 sm:px-6 lg:px-8">
    <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="max-w-lg">
        <span className="section-eyebrow text-text-muted">FAQ</span>
        <h2 className="section-title mt-4">Jawaban sebelum mulai.</h2>
        <p className="section-copy mt-4">
          Tentang token, paket AI, pembayaran, dan produk yang tersedia hari ini.
        </p>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          Tanya melalui WhatsApp <ArrowRight size={15} />
        </a>
      </div>

      <FaqList items={faqs} />
    </div>
  </section>
);

export default FaqSection;
