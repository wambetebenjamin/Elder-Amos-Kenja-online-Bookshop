import { getTranslations } from "next-intl/server";
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  whatsappLink,
} from "@/lib/site";
import { InquiryForm } from "@/components/InquiryForm";
import { Reveal } from "@/components/Reveal";

interface InquirySectionProps {
  locale: string;
  showHeading?: boolean;
}

export async function InquirySection({
  locale,
  showHeading = true,
}: InquirySectionProps) {
  const t = await getTranslations({ locale, namespace: "inquiry" });

  return (
    <div>
      {showHeading && (
        <Reveal>
          <div className="section-heading">
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2>{t("heading")}</h2>
            <span className="section-dot" aria-hidden="true" />
            <p className="leading-relaxed text-ink-soft">{t("intro")}</p>
          </div>
        </Reveal>
      )}

      <Reveal>
        <div className="mx-auto mt-10 max-w-3xl text-center">
          <h3 className="font-serif text-2xl font-bold text-primary">
            {t("directTitle")}
          </h3>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-ink-soft">
            {t("directText")}
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-mpesa w-full sm:w-auto"
            >
              {t("whatsappButton")}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="btn-outline">
              {CONTACT_EMAIL}
            </a>
          </div>

          <p className="mt-4 text-sm">
            <span className="font-semibold text-primary">{t("phoneLabel")}:</span>{" "}
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="font-semibold text-primary underline decoration-accent decoration-2 underline-offset-4"
            >
              +{WHATSAPP_NUMBER}
            </a>
          </p>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ink-soft">
            {t("bulkNote")}
          </p>
          <p className="mt-3 font-semibold text-primary">{t("basedIn")}</p>
        </div>
      </Reveal>

      <Reveal>
        <div className="mx-auto mt-12 max-w-2xl">
          <h3 className="text-center font-serif text-2xl font-bold text-primary">
            {t("formTitle")}
          </h3>
          <div className="mt-6">
            <InquiryForm />
          </div>
        </div>
      </Reveal>
    </div>
  );
}
