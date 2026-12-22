import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { LabExplainer } from "@/components/lab/explainer";

export const metadata: Metadata = {
  title: "How the lab works · Immy Yousafzai",
  description:
    "An animated walk through the iTradeAIMS lab: sealed data, small rule families, random-twin judging, a luck test, kit certification on planted edges, forward scoring and the money door.",
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <>
      <Header />
      <main>
        <header className="wrap pb-10 pt-[clamp(40px,6vw,72px)]">
          <p className="eyebrow text-q-blue">The lab</p>
          <h1 className="mt-5 max-w-[1000px] text-balance text-[clamp(34px,5vw,64px)] font-bold leading-[1] tracking-[-0.045em]">
            How the lab hunts for an edge, and stops luck passing as one
          </h1>
          <p className="mt-6 max-w-[760px] text-pretty text-[clamp(17px,1.6vw,19px)] leading-[1.6] text-q-body2">
            The iTradeAIMS lab looks for trading rules that hold up after costs. Most of its machinery exists to throw ideas out.
            Here is the line every idea rides, one station at a time.
          </p>
        </header>
        <section className="wrap pb-12">
          <LabExplainer />
          <p className="mt-4 max-w-[760px] text-[13px] leading-[1.5] text-q-muted">
            Machinery as of December 2026. Research, not advice: a result is a past fact and promises no return. For tested ideas
            and their results, see{" "}
            <Link href="/research" className="text-q-blue underline-offset-4 hover:underline">
              Research
            </Link>
            .
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
