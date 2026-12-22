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
    <div className="grid gap-8 lg:grid-cols-2">
      <Reveal>
        <div>
          {showHeading && (
            <>
              <p className="eyebrow">{t("eyebrow")}</p>
              <h2 className="mt-2 font-serif text-3xl font-black text-primary">
                {t("heading")}
              </h2>
              <p className="mt-3 leading-relaxed text-ink-soft">{t("intro")}</p>
            </>
          )}

          <div className="card-soft mt-6 p-6">
            <h3 className="font-serif text-xl font-bold text-primary">
              {t("directTitle")}
            </h3>
            <p className="mt-2 leading-relaxed text-ink-soft">
              {t("directText")}
            </p>

            <div className="mt-5 flex flex-col gap-3">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-mpesa w-full sm:w-auto"
              >
                {t("whatsappButton")}
              </a>
              <p className="text-sm">
                <span className="font-semibold text-primary">
                  {t("phoneLabel")}:
                </span>{" "}
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  className="font-semibold text-primary underline decoration-accent decoration-2 underline-offset-4"
                >
                  +{WHATSAPP_NUMBER}
                </a>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-primary">
                  {t("emailLabel")}:
                </span>{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-semibold break-all text-primary underline decoration-accent decoration-2 underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>

            <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-ink-soft">
              {t("bulkNote")}
            </p>
            <p className="mt-3 text-sm font-semibold text-primary">
              {t("basedIn")}
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div className="card-soft p-6">
          <h3 className="font-serif text-xl font-bold text-primary">
            {t("formTitle")}
          </h3>
          <div className="mt-4">
            <InquiryForm />
          </div>
        </div>
      </Reveal>
    </div>
  );
}
