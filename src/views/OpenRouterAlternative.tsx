import { FaqList } from "@/components/FaqSection";
import { modelFamilies } from "@/data/pricing";
import { gatewayIntegration, gatewayLinks, openRouterFacts } from "@/data/products";
import { content, useContent } from "@/i18n/content";
import { LocalLink, withLocale } from "@/i18n/locale";
import ProductLayout, { CodeExample, ComparisonTable, PlatformLink } from "./products/ProductLayout";

const { cardFeeMinUsd, cardFeePercent, faqUrl, pricingUrl } = openRouterFacts;
const usd = (value: number) => `$${value.toFixed(2)}`;
const cardFee = (topUp: number) => Math.max(topUp * cardFeePercent / 100, cardFeeMinUsd);
const topUps = [5, 10, 50];
const en = content.en;
const smallestPlan = en.plans.tokenPlans[0];

const switchExample = `import OpenAI from "openai";

const client = new OpenAI({
  // OpenRouter: https://openrouter.ai/api/v1
  baseURL: "${gatewayIntegration.baseUrl}",
  apiKey: process.env.ORVIX_API_KEY,
});

const response = await client.chat.completions.create({
  model: "${gatewayIntegration.model}",
  messages: [{ role: "user", content: "Hello Orvix!" }],
});
console.log(response.model, response.choices[0].message.content);`;

const comparison = [
  ["How you pay", "QRIS, the Indonesian QR payment standard, from a banking or e-wallet app", "Credit or debit card, or USDC. AliPay for billing addresses in a few countries, Indonesia not included"],
  ["Currency", "Rupiah", "US dollars"],
  ["Pricing model", "Prepaid plans with a set token quota, or a daily quota on AI Plan", "Prepaid credits charged at each model's dollar rate"],
  ["Fee on a card top-up", "Card top-ups are not offered", `${cardFeePercent}%, at least ${usd(cardFeeMinUsd)}, before taxes`],
  ["API format", "OpenAI Chat Completions", "OpenAI Chat Completions and Responses"],
  ["Automatic model choice", "orvix/auto", "openrouter/auto"],
  ["Your own provider keys", "Supported", "Supported, free up to a monthly allowance"],
];

export const openRouterAlternativeFaqs = [
  { question: "Can I pay for Orvix with a credit card?", answer: "No. Orvix balances are topped up in rupiah with QRIS, so you need a banking or e-wallet app that can pay a QRIS code. If a card is the only method you have, OpenRouter is the easier choice." },
  { question: "Do I have to rewrite my code to move from OpenRouter?", answer: `Usually not. Both accept the OpenAI chat completions format. Change the base URL to ${gatewayIntegration.baseUrl}, use an Orvix API key, and replace the model IDs with the ones in your Orvix catalog. Test tool calls, streaming, and structured output again, because support depends on the model.` },
  { question: "Which models can I use on Orvix?", answer: `The text catalog covers families such as ${modelFamilies.text.slice(0, 6).join(", ")}. The lineup can change, so check the model catalog on the platform before you plan a migration.` },
  { question: "What is the smallest amount I can spend?", answer: `The smallest Token Plan is ${smallestPlan.name}: ${en.format.idr(smallestPlan.priceIdr)} for ${en.format.tokens(smallestPlan.tokens!)}, valid for ${en.format.validity(smallestPlan.validityDays)}. Tokens are used at each model's own rate.` },
];

function OpenRouterAlternative() {
  const { common, plans: { pricingCopy }, products: { gatewayPlans } } = useContent();
  const link = "font-semibold text-primary underline underline-offset-4";
  const copy = "mt-4 max-w-3xl leading-relaxed text-text-secondary";
  return (
    <ProductLayout
      title="An OpenRouter alternative billed in rupiah"
      description="Orvix is an OpenAI-compatible AI gateway for developers in Indonesia. You top up with QRIS and buy prepaid plans in rupiah, so you do not need an international credit card or a dollar balance."
      actions={<><PlatformLink href={gatewayLinks.apiKeys}>Create an API key</PlatformLink><LocalLink to="/ai-gateway" className="text-sm font-semibold text-primary hover:underline">See how the gateway works</LocalLink></>}
    >
      <section aria-labelledby="fit-title">
        <h2 id="fit-title" className="text-3xl font-bold">Which one fits you</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-14">
          <div>
            <h3 className="text-xl font-bold">Choose Orvix if</h3>
            <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-text-secondary">
              <li>You or your finance team pay in rupiah, and dollar card charges are hard to reconcile.</li>
              <li>You do not have a card that works for overseas subscriptions.</li>
              <li>You want a small prepaid plan with a known price for one project.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold">Stay with OpenRouter if</h3>
            <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-text-secondary">
              <li>You need a specific model that is not in the Orvix catalog.</li>
              <li>You are outside Indonesia and cannot pay a QRIS code.</li>
              <li>Your app relies on the Responses API or on OpenRouter's own routing options.</li>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="compare-title">
        <h2 id="compare-title" className="text-3xl font-bold">Orvix and OpenRouter side by side</h2>
        <ComparisonTable caption="Orvix and OpenRouter side by side" columns={["Compared", "Orvix", "OpenRouter"]} rows={comparison} />
        <p className="mt-5 text-sm leading-relaxed text-text-secondary">OpenRouter details come from its <a href={faqUrl} className={link}>FAQ</a> and <a href={pricingUrl} className={link}>pricing page</a>, read on 28 December 2026. Check both pages for changes before you decide.</p>
      </section>

      <section aria-labelledby="fee-title">
        <h2 id="fee-title" className="text-3xl font-bold">What the top-up fee does to small amounts</h2>
        <p className={copy}>OpenRouter adds {cardFeePercent}% to card purchases, with a minimum of {usd(cardFeeMinUsd)}. The minimum applies to any top-up below about ${(cardFeeMinUsd / cardFeePercent * 100).toFixed(2)}, so small top-ups cost more in relative terms. The amounts below leave out taxes and your bank's exchange rate.</p>
        <ComparisonTable caption="OpenRouter card fee by top-up amount" columns={["Credits bought", "Fee", "Charged to the card", "Fee as a share of credits"]} rows={topUps.map((amount) => [usd(amount), usd(cardFee(amount)), usd(amount + cardFee(amount)), `${(cardFee(amount) / amount * 100).toFixed(1)}%`])} />
      </section>

      <section aria-labelledby="switch-title">
        <h2 id="switch-title" className="text-3xl font-bold">Switch by changing three values</h2>
        <p className={copy}>Point the OpenAI SDK at the Orvix base URL, use an Orvix API key, and pick a model ID from your project catalog. Managed Orvix models start with <code>orvix/</code>. With <code>{gatewayIntegration.model}</code>, the gateway picks a model and returns its name in the response.</p>
        <div className="mt-8"><CodeExample language="javascript" label="JavaScript · OpenAI SDK" code={switchExample} /></div>
        <p className="mt-5 max-w-3xl leading-relaxed text-text-secondary">Before you move production traffic, send the same 20 or 30 real prompts through both gateways. Compare how many answers you can use, how long they take, and what each finished task costs.</p>
      </section>

      <section aria-labelledby="plans-title">
        <h2 id="plans-title" className="text-3xl font-bold">Orvix plans</h2>
        <ComparisonTable caption="Orvix plans" columns={["Plan", "Price", "Quota", "Good for"]} rows={gatewayPlans.map((plan) => [<LocalLink to={plan.path} suffix={common.inIndonesian} className={link}>{plan.name}</LocalLink>, plan.price, plan.quota, plan.fit])} />
        <p className="mt-5 text-sm leading-relaxed text-text-secondary">{pricingCopy.footnote} <LocalLink to="/harga" className={link}>Compare all plan sizes</LocalLink>.</p>
      </section>

      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-3xl font-bold">Questions about switching</h2>
        <div className="mt-6"><FaqList items={openRouterAlternativeFaqs} /></div>
      </section>
    </ProductLayout>
  );
}

export default withLocale(OpenRouterAlternative);
