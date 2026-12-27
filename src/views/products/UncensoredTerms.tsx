import { uncensoredPlanPath, uncensoredTermsPath } from "@/data/siteContent";
import { useContent } from "@/i18n/content";
import { withLocale } from "@/i18n/locale";
import ProductLayout from "./ProductLayout";

function UncensoredTerms() {
  const { uncensoredTerms: t } = useContent();
  const [home, plan, terms] = t.breadcrumb;
  return (
    <ProductLayout
      eyebrow={t.eyebrow}
      title={t.title}
      description={t.effective}
      breadcrumb={[{ name: home, path: "/" }, { name: plan, path: uncensoredPlanPath }, { name: terms, path: uncensoredTermsPath }]}
    >
      <ol className="max-w-3xl space-y-12">
        {t.sections.map(({ title, body, rules }, index) => (
          <li key={title}>
            <h2 className="text-2xl font-bold leading-tight text-foreground">{index + 1}. {title}</h2>
            {body && <p className="mt-4 leading-7 text-text-secondary">{body}</p>}
            {rules && (
              <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-text-secondary">
                {rules.map((rule) => <li key={rule}>{rule}</li>)}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </ProductLayout>
  );
}

export default withLocale(UncensoredTerms);
