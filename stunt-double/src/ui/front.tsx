"use client";
import { useState, type ReactNode } from "react";
import data from "../data/front.json";
import { sample } from "../engine/samples";
import type { Ask } from "../engine/types";
import { ROBBERY, outOfTen, pct, usd } from "../engine/words";
import { Theater } from "./theater";
import { skyVars } from "../stage/hours";

export function Bar({ children, home = "/" }: { children?: ReactNode; home?: string }) {
  return (
    <header className="bar">
      <a href={home} className="mark"><i aria-hidden="true" />Stunt Double</a>
      <nav>{children}</nav>
    </header>
  );
}

const STEPS = [
  ["5 pm", "We build the double", "You answer a few questions about who does what and how money moves. We build a small working copy with its own staff, inbox, phone, chatbot and bank. The real business is never touched."],
  ["9 pm", "The crew goes to work", "The attackers are software that learns by trying, about a million times a night. Nobody tells them how to do it. They keep what works, drop what fails and combine the best ideas."],
  ["3 am", "We try to stop them", "Every change that could help is tried on a fresh copy. Then the crew goes back in and looks for a way round it."],
  ["7 am", "You get a short list", "You see each robbery happen, why it worked, and the few changes that would have stopped the most."],
] as const;

const HONEST = [
  ["The staff are simulated", "They follow rules we wrote about how careful, busy and trusting people are. Those rules are our judgment, not a measurement of your team."],
  ["It is only as good as the copy", "If you skip a question, we guess. Each robbery tells you which guesses it depends on, so you know what to check first."],
  ["It does not test your real systems", "The crew never calls, emails or logs in to anything outside the copy. That also means it cannot find a technical flaw in your real website."],
  ["The rates are for comparing", "\"6 times in 10\" means six in ten copies. Use it to see which risk is bigger and which change helps more, not to predict next month."],
] as const;

export function Front({ makeHref, bar }: { makeHref: string; bar: ReactNode }) {
  const [biz] = useState(() => sample("halloran"));
  return (
    <>
      <Theater
        bar={bar}
        business={biz}
        startLabel="Rob this bakery"
        after={<a className="btn btn-crew btn-small" href={makeHref}>Make your own double</a>}
        intro={
          <>
            <h1>Your business was robbed last night.</h1>
            <p>Not the real one. We build a working copy of your business, and AI criminals spend the night trying to rob it. In the morning you see how they got in and what would have stopped them.</p>
          </>
        }
      />
      <main>
        <Hour h={20} id="how">
          <h2>What happens in one night</h2>
          <ol className="steps">{STEPS.map(([t, h, p]) => <li key={t}><b>{t}</b><div><h3>{h}</h3><p>{p}</p></div></li>)}</ol>
        </Hour>
        <Hour h={24}><Duel /></Hour>
        <Hour h={28}>
          <h2>One business gets robbed. The next one is ready.</h2>
          <p className="big">When a trick works on one double, every other double gets it the same night. Only the shape of the trick is passed on, never a name, an amount or anything else about the business.</p>
          <Towns />
        </Hour>
        <Hour h={32}>
          <h2>What it can and cannot tell you</h2>
          <ul className="plain">{HONEST.map(([h, p]) => <li key={h}><h3>{h}</h3><p>{p}</p></li>)}</ul>
          <p><a className="btn btn-crew" href={makeHref}>Make your own double</a></p>
        </Hour>
      </main>
      <footer className="foot" style={skyVars(32)}>
        <span>Stunt Double. The bakery, the plumber and the dental office are made up.</span>
        <span>Not legal or insurance advice.</span>
      </footer>
    </>
  );
}

function Hour({ h, id, children }: { h: number; id?: string; children: ReactNode }) {
  return <section id={id} className="hourly" style={skyVars(h)}>{children}</section>;
}

const WHY_HELD: Record<string, string> = {
  payee_hold: "Two days is often long enough for someone to notice a payment that should not be there.",
  callback_contract: "The number on the first contract is one the crew cannot change by asking nicely. It still fails when someone is rushed and forgets to call.",
};

function Duel() {
  const { bank } = data;
  const fixes = ["callback_file", "payee_hold", "callback_contract"].map((id) => bank.fixes.find((f) => f.id === id)).filter((f) => f !== undefined);
  const [k, setK] = useState(0);
  const f = fixes[k]!;
  return (
    <>
      <h2>A fix is not a fix until someone tries to beat it</h2>
      <p className="big">At the bakery, the crew posed as the flour supplier and had its payments sent to themselves. It worked {outOfTen(bank.rate)} and cost {usd(bank.taken)}. Pick a fix and see what the crew did next.</p>
      <div className="duel">
        <div className="picks">{fixes.map((x, i) => <button key={x.id} aria-pressed={i === k} onClick={() => setK(i)}>{x.label}</button>)}</div>
        <div className="answer" aria-live="polite">
          <p className="rate">{pct(f.after)}</p>
          <div className="meter"><i style={{ width: `${f.after * 100}%` }} /></div>
          {f.verdict === "beaten" ? (
            <>
              <h3>The crew got round it.</h3>
              <p>First they had the supplier&apos;s phone number on file changed to their own. When the bakery called to check the new bank details, the crew picked up.</p>
              <ol>{f.round.slice(1).map((l) => <li key={l}>{l.slice(l.indexOf("\""))}</li>)}</ol>
            </>
          ) : (
            <>
              <h3>It mostly held.</h3>
              <p>That is how often the robbery still worked, down from {pct(f.before)}. {WHY_HELD[f.id]}</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Towns() {
  const { spread } = data;
  const line = (i: number, rate: number) => (i === 0 ? `${ROBBERY[spread.via as Ask].name}. The crew found this one here.` : rate > 0.1 ? "The same trick, tried the same night. It works here too, so it goes on the morning list." : "The same trick, tried the same night. This version of it gets nowhere here.");
  return <ul className="towns">{spread.homes.map((h, i) => <li key={h.name}><h3>{h.name}</h3><p className="rate">{pct(h.rate)}</p><p>{line(i, h.rate)}</p></li>)}</ul>;
}
