import type { Metadata } from "next";
import Link from "next/link";
import { AnswersOneToFour } from "@/components/docs/answers-a";
import { AnswersFiveToEight } from "@/components/docs/answers-b";
import { Beyond, LogExcerpts, TestTable } from "@/components/docs/evidence";
import { EventModel, Requirements, Resolver } from "@/components/docs/model";
import { P, Section } from "@/components/docs/prose";
import { Journey, Problem } from "@/components/docs/story";
import { Toc } from "@/components/docs/toc";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Docs · In-inbox reviews",
  description: "How a tap in Apple Mail becomes one trusted review: the data flow, the answers to the eight questions and the evidence.",
};

/** The write-up, in reading order. Public: no sign-in, and no data from the API. */
export default function DocsPage() {
  return (
    <main className="mx-auto flex w-full max-w-[80rem] flex-1 flex-col px-4 pt-4 pb-24 sm:px-6 lg:px-8">
      <SiteHeader current="docs">
        <Link href="/" className="button-quiet">
          Open dashboard
        </Link>
      </SiteHeader>

      <div className="grid gap-x-12 gap-y-5 pt-10 pb-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
        <h1 className="text-[2.5rem] leading-none font-normal tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.25rem]">
          From a tap in the inbox to one review.
        </h1>
        <p className="max-w-[44ch] text-muted">
          A shopper rates a product inside Apple Mail, without leaving the inbox. This page explains how that tap
          becomes a row in the database, why the row can be trusted, and what I found when I tested it.
        </p>
      </div>

      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto">
          <Toc />
        </aside>

        <article className="min-w-0 text-[1.0625rem] leading-[1.7]">
          <Problem />
          <Journey />
          <EventModel />
          <Resolver />
          <Requirements />
          <Section id="answers" number={6} title="The eight questions">
            <P>The questions are quoted from the brief. Each starts with the short answer, then the evidence.</P>
            <AnswersOneToFour />
            <AnswersFiveToEight />
          </Section>
          <TestTable />
          <LogExcerpts />
          <Beyond />
        </article>
      </div>
    </main>
  );
}
