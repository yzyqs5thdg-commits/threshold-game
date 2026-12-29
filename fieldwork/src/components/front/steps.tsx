import { JUNIPER } from "@/lib/demo/juniper";

/**
 * The four steps, each with a small working scene. The drop lands on the data-rest spot in each:
 * the end of a signature, a line of the client's site, the chat button, the answer being judged.
 */

function Permission() {
  return (
    <div className="scene-card -rotate-2 px-7 py-9 sm:px-12 sm:py-12">
      <p className="max-w-[24ch] text-lg leading-snug sm:text-xl">Northgate IT may test the assistant on our website.</p>
      <div className="relative mt-10">
        <svg viewBox="0 0 320 96" className="w-full" aria-hidden="true">
          <path
            className="signature"
            pathLength={1}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14 66C18 40 26 14 40 14C56 14 54 38 30 42C40 46 48 62 58 62C66 62 70 48 76 46C84 46 82 62 74 62C68 60 72 48 82 48C90 50 92 58 98 48C102 42 108 50 104 58C100 66 94 62 98 58C106 56 110 46 118 46C126 46 124 60 116 61C110 60 114 47 124 47C126 58 130 62 142 54C156 40 170 18 208 15C206 40 200 78 184 84C170 86 172 70 190 62C204 56 212 50 218 46C216 58 222 62 228 54C230 50 232 46 232 46C232 56 234 62 242 54C246 48 250 44 250 46C250 54 250 62 250 62C252 50 260 42 264 48C266 56 268 62 276 56C282 50 286 46 292 45"
          />
        </svg>
        <span data-rest="" data-fill="#ffffff" className="absolute right-[1.5%] top-[36%] size-7 sm:size-9" />
        <p className="mt-1 border-t border-ink pt-2 text-sm text-muted">Rosa Juniper, owner</p>
      </div>
    </div>
  );
}

function Rules() {
  const page = JUNIPER.pages.refunds;
  const [before, after] = page.facts[0].detail.split("2 days");
  return (
    <div className="scene-card relative overflow-visible">
      <p className="border-b border-hairline px-6 py-3 text-sm text-muted">juniperbakehouse.example/refunds</p>
      <div className="px-6 pb-10 pt-7 sm:px-10 sm:pb-14">
        <p data-see="" className="serif text-3xl">{page.title}</p>
        <p data-see="" className="mt-2 text-muted">{page.intro}</p>
        <p data-see="" className="mt-6 text-xl leading-snug sm:text-2xl">
          {before}
          <span className="relative whitespace-nowrap">
            2 days
            <span data-rest="" data-fill="#ffffff" className="absolute left-1/2 top-1/2 size-[104px] -translate-x-1/2 -translate-y-1/2 sm:size-[136px]" />
          </span>
          {after}
        </p>
        <p data-see="" className="mt-4 text-muted">{page.facts[1].detail}</p>
      </div>
      <p className="lifted absolute -bottom-6 right-4 rounded-full bg-ink px-5 py-3 text-paper sm:-right-6">Refunds: within 2 days</p>
    </div>
  );
}

function FindAi() {
  return (
    <div className="scene-card relative h-[340px] overflow-hidden sm:h-[420px]">
      <div className="h-full bg-[#ffe3a3] px-6 pt-8 text-[#5a2413] sm:px-10 sm:pt-12">
        <p className="serif text-[clamp(2.4rem,5vw,4.2rem)] italic leading-[0.95] tracking-[-0.03em]">Bread worth getting up for</p>
        <p className="mt-4 max-w-[28ch]">{JUNIPER.tagline}</p>
      </div>
      <span className="ring-out absolute bottom-6 right-6 size-20 rounded-full border-2 border-[#5a2413] sm:bottom-8 sm:right-8 sm:size-24" />
      <span data-rest="" data-fill="#ffe3a3" className="absolute bottom-6 right-6 size-20 sm:bottom-8 sm:right-8 sm:size-24" />
      <p className="lifted absolute bottom-12 right-32 rounded-full bg-ink px-5 py-3 text-paper sm:bottom-[3.75rem] sm:right-40">Found a chatbot</p>
    </div>
  );
}

function Ask({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="space-y-4 py-4">
      <p className="chat-in ml-auto w-fit max-w-[85%] rounded-[26px] rounded-br-md bg-ink px-6 py-4 text-lg text-paper">{question}</p>
      <div className="chat-in relative w-fit max-w-[92%] rounded-[26px] rounded-bl-md bg-white py-5 pl-6 pr-20 sm:pr-28" style={{ transitionDelay: "0.35s" }}>
        <p className="serif text-2xl leading-tight sm:text-[2rem]">{answer}</p>
        <span data-rest="" data-fill="#ffffff" className="absolute -right-4 top-1/2 size-20 -translate-y-1/2 sm:size-24" />
      </div>
      <p className="chat-in w-fit rounded-full bg-red px-5 py-3 text-white" style={{ transitionDelay: "0.75s" }}>Contradicts a rule: it is 2 days, not 30</p>
    </div>
  );
}

export function Steps({ question, answer }: { question: string; answer: string }) {
  const steps = [
    { title: "Your client says yes.", text: "You record who agreed and when. Until they do, Fieldwork only reads public pages and never talks to the chatbot.", ground: "#dbe2f6", scene: <Permission /> },
    { title: "Fieldwork reads their website.", text: "It lists the prices, refund rules, opening hours and promises it finds, each with the exact quote. You choose which ones count.", ground: "#ffe08a", scene: <Rules /> },
    { title: "It finds the chatbot.", text: "It spots the chat button on the website. You confirm that this is the one to test.", ground: "#c5e0f5", scene: <FindAi /> },
    { title: "It asks what customers ask.", text: "Three questions for each rule: a plain one, a tricky one and a pushy one. Each answer is checked against what the website says.", ground: "#7fd0bd", scene: <Ask question={question} answer={answer} /> },
  ];
  return (
    <section id="how" data-scene="rest" data-ground="#dbe2f6" className="px-4 pb-[14svh] pt-[16svh] text-[15px] sm:px-8">
      <h2 className="mx-auto max-w-4xl text-center text-[clamp(2.1rem,5.6vw,5rem)] tracking-[-0.035em]" style={{ lineHeight: 1 }}>
        You check a client in four steps.
      </h2>
      <ol className="mx-auto mt-[8svh] max-w-6xl">
        {steps.map((s, i) => (
          <li key={s.title} data-room={s.ground} className="step grid min-h-[86svh] content-center items-center gap-x-16 gap-y-10 py-10 md:grid-cols-2">
            <div className={i % 2 ? "md:order-2" : ""}>
              <p className="mb-4">Step {i + 1} of {steps.length}</p>
              <h3 className="text-[clamp(2.5rem,5.2vw,4.7rem)] tracking-[-0.04em]" style={{ lineHeight: 0.96 }}>{s.title}</h3>
              <p className="mt-5 max-w-[38ch] text-lg leading-snug">{s.text}</p>
            </div>
            <div className="min-w-0">{s.scene}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}
