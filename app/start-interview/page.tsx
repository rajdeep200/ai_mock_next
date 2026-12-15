import { bricolage, figtree } from "@/lib/fonts";
import "./start.css";
import AppHeader from "@/component/home/AppHeader";
import HomeFooter from "@/component/home/HomeFooter";
import StartInterviewClient from "@/component/start-interview/StartInterviewClient";
import { parseStartParams } from "@/lib/start-params";

export default async function StartInterviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const preset = parseStartParams(await searchParams);

  return (
    <div className={`mqs ${bricolage.variable} ${figtree.variable}`}>
      <AppHeader active={null} />
      <main className="page">
        <div className="disc" aria-hidden="true"></div>
        <StartInterviewClient preset={preset} />
      </main>
      <HomeFooter />
    </div>
  );
}
