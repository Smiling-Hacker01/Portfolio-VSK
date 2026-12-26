import { useState, type CSSProperties, type ReactNode } from 'react';

// Checked against Smiling-Hacker01/Raghvi-V2, main branch, commit 8a35ed5.

type NodeId = keyof typeof nodes;

/** Every part a request can pass through. `row` places it in its column on wide screens. */
const nodes = {
  speech: { row: 1, name: 'Speech to text', detail: 'Runs on the phone' },
  stream: { row: 2, name: 'Live stream', detail: 'Server events, one connection' },
  card: { row: 3, name: 'Action card', detail: 'You confirm, then it runs' },
  window: { row: 1, name: 'Conversation window', detail: 'Last 8 messages, 30 minutes' },
  intent: { row: 2, name: 'Intent', detail: 'LLM call, typed JSON output' },
  parsers: { row: 3, name: 'Pattern parsers', detail: 'Same result, no LLM' },
  guard: { row: 2, name: 'Guardrails', detail: 'Code checks times, names and links' },
  router: { row: 3, name: 'Action router', detail: 'One typed action, one service' },
  calendar: { row: 1, name: 'Calendar and Meet', detail: 'Events, links, invites' },
  mail: { row: 2, name: 'Gmail', detail: 'Answers from the real inbox' },
  whatsapp: { row: 3, name: 'WhatsApp', detail: 'Finds the contact, drafts' },
  clock: { row: 4, name: 'Alarms and timers', detail: 'Through the phone’s clock' },
  recall: { row: 1, name: 'Semantic recall', detail: 'Embedding call, pgvector top 9' },
  prompt: { row: 2, name: 'Prompt builder', detail: 'Persona, memories, tasks, facts' },
  keywords: { row: 3, name: 'Keyword recall', detail: 'TF-IDF over recent memories' },
  reply: { row: 1, name: 'Reply', detail: 'LLM call, streamed' },
  voice: { row: 2, name: 'Voice synthesis', detail: 'Dates and numbers said naturally' },
  failover: { row: 3, name: 'Failover chain', detail: 'The next LLM provider in line' },
} as const;

const stages: { name: string; nodes: NodeId[] }[] = [
  { name: 'Phone', nodes: ['speech', 'stream', 'card'] },
  { name: 'Understand', nodes: ['window', 'intent', 'parsers'] },
  { name: 'Check', nodes: ['guard', 'router'] },
  { name: 'Act', nodes: ['calendar', 'mail', 'whatsapp', 'clock'] },
  { name: 'Remember', nodes: ['recall', 'prompt', 'keywords'] },
  { name: 'Answer', nodes: ['reply', 'voice', 'failover'] },
];

const requests: { label: string; said: string; service: NodeId; needsYes: boolean; result: string }[] = [
  {
    label: 'Book a meeting',
    said: 'Kal shaam 4 baje Rahul ke saath meeting rakh do',
    service: 'calendar',
    needsYes: true,
    result: 'The event, Meet link and invite go out when you confirm.',
  },
  {
    label: 'Ask about mail',
    said: 'Aaj koi zaroori mail aaya kya?',
    service: 'mail',
    needsYes: false,
    result: 'The answer comes from your real inbox.',
  },
  {
    label: 'Send a WhatsApp',
    said: 'Rahul ko WhatsApp karo ki main das minute late hoon',
    service: 'whatsapp',
    needsYes: true,
    result: 'The draft is ready. The last tap is yours.',
  },
  {
    label: 'Set an alarm',
    said: 'Kal subah saadhe chhe baje uthana',
    service: 'clock',
    needsYes: false,
    result: 'The alarm goes straight into the phone’s clock.',
  },
];

/** The calls a visitor can take down, and what covers for each. */
const covers = { intent: 'parsers', recall: 'keywords', reply: 'failover' } as const;
type Breakable = keyof typeof covers;
const notes: Record<Breakable, string> = {
  intent: 'The intent LLM call is down, so pattern parsers read the request.',
  recall: 'Embeddings are down, so memories are found by keyword.',
  reply: 'The reply LLM call is down, so the next provider answers.',
};

const isBreakable = (id: NodeId): id is Breakable => id in covers;
const isFallback = (id: NodeId) => (Object.values(covers) as NodeId[]).includes(id);
const columnOf = (id: NodeId) => stages.findIndex((stage) => stage.nodes.includes(id));

/** Lines run from centre to centre, behind the boxes, and turn halfway between two columns. */
function line(from: NodeId, to: NodeId) {
  const [x1, y1] = [columnOf(from) * 100 + 50, nodes[from].row * 100 - 50];
  const [x2, y2] = [columnOf(to) * 100 + 50, nodes[to].row * 100 - 50];
  if (x1 === x2) return `M${x1} ${y1}V${y2}`;
  return `M${x1} ${y1}H${(x1 + x2) / 2}V${y2}H${x2}`;
}

const allLinks: [NodeId, NodeId][] = [
  ['speech', 'stream'],
  ['stream', 'card'],
  ['window', 'intent'],
  ['stream', 'intent'],
  ['stream', 'parsers'],
  ['intent', 'guard'],
  ['guard', 'router'],
  ['parsers', 'router'],
  ...requests.flatMap(({ service }): [NodeId, NodeId][] => [
    ['router', service],
    [service, 'prompt'],
  ]),
  ['recall', 'prompt'],
  ['keywords', 'prompt'],
  ['prompt', 'reply'],
  ['prompt', 'failover'],
  ['reply', 'voice'],
  ['failover', 'voice'],
];

const llmCalls: NodeId[] = ['intent', 'recall', 'reply'];

function Box({ name, detail, className, children }: { name: string; detail: string; className: string; children?: ReactNode }) {
  return (
    <div className={`flex h-full flex-col rounded-xl border-2 px-3 py-2 text-left transition-colors duration-300 ${className}`}>
      <span className="text-small leading-tight font-semibold">{name}</span>
      <span className="mt-0.5 text-label">{detail}</span>
      {children}
    </div>
  );
}

const background = [
  [
    { name: 'Job queue', detail: 'Survives restarts, three attempts' },
    { name: 'Fact extraction', detail: 'LLM call for facts and tasks', isLlm: true },
    { name: 'Sensitivity check', detail: 'Scores every fact before saving' },
    { name: 'Memory store', detail: 'Secrets encrypted with AES-256' },
  ],
  [
    { name: 'Scheduler', detail: 'Reminders, briefing, mail sync' },
    { name: 'Push', detail: 'On your phone when it is due' },
  ],
];

/** Raghvi's real architecture. The reader picks a request, watches its path, and can take LLM calls down. */
export function Architecture() {
  const [picked, setPicked] = useState(0);
  const [down, setDown] = useState<Breakable[]>([]);
  const request = requests[picked];

  const active = new Set<NodeId>(['speech', 'stream', 'window', 'guard', 'router', 'prompt', 'voice', request.service]);
  if (request.needsYes) active.add('card');
  for (const id of Object.keys(covers) as Breakable[]) active.add(down.includes(id) ? covers[id] : id);
  // The parsers hand over directly; the guardrails check what the LLM returned.
  if (down.includes('intent')) {
    active.delete('guard');
    active.delete('window');
  }

  const isLive = ([from, to]: [NodeId, NodeId]) => active.has(from) && active.has(to);
  const isDetour = ([from, to]: [NodeId, NodeId]) => isFallback(from) || isFallback(to);
  const toggle = (id: Breakable) => setDown(down.includes(id) ? down.filter((other) => other !== id) : [...down, id]);

  const style = (id: NodeId) => {
    if (isBreakable(id) && down.includes(id)) return 'border-dashed border-yellow bg-ground text-yellow';
    if (!active.has(id)) return 'border-line bg-ground text-ink-soft';
    if (isFallback(id)) return 'border-yellow bg-yellow text-ground';
    if (llmCalls.includes(id)) return 'border-lilac bg-lilac text-ground';
    return 'border-lilac bg-raised';
  };

  return (
    <figure>
      <figcaption>
        <span className="block text-heading">Inside Raghvi: what happens to one sentence</span>
        <span className="mt-1 block max-w-[62ch] text-ink-soft">
          Every message goes through up to four LLM calls, with code in between that checks the work.
          <span className="needs-script"> Pick a request, then take an LLM call down and see what covers for it.</span>
        </span>
      </figcaption>

      <div className="needs-script mt-6 flex flex-wrap gap-2">
        {requests.map((option, index) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={index === picked}
            onClick={() => setPicked(index)}
            className={`min-h-11 cursor-pointer rounded-full border px-4 text-small font-semibold ${
              index === picked ? 'border-ink bg-ink text-ground' : 'border-line-strong hover:border-ink'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="mt-5 text-lead">“{request.said}”</p>
      <p aria-live="polite" className={`mt-1 ${down.length ? 'text-yellow' : 'text-ink-soft'}`}>
        {down.map((id) => `${notes[id]} `)}
        {request.result}
      </p>

      <div className="arch mt-8">
        <svg className="arch-lines" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden>
          {allLinks.map((link) => (
            <path key={link.join()} d={line(...link)} className="stroke-line" />
          ))}
          {allLinks.filter(isLive).map((link) => (
            <path key={link.join()} d={line(...link)} className={isDetour(link) ? 'stroke-yellow' : 'stroke-lilac'} />
          ))}
          {allLinks.filter(isLive).map((link) => (
            <path key={link.join()} d={line(...link)} className="arch-pulse stroke-ink" />
          ))}
        </svg>
        <ol className="arch-stages">
          {stages.map((stage) => (
            <li key={stage.name} className="arch-stage">
              <span className="arch-name text-small text-ink-soft">{stage.name}</span>
              <ul className="arch-nodes">
                {stage.nodes.map((id) => (
                  <li key={id} style={{ '--row': nodes[id].row } as CSSProperties}>
                    {isBreakable(id) ? (
                      <button type="button" onClick={() => toggle(id)} className="block h-full w-full cursor-pointer">
                        <Box {...nodes[id]} className={`${style(id)} hover:border-ink`}>
                          <span className="needs-script mt-auto text-label underline underline-offset-3">
                            {down.includes(id) ? 'Restore' : 'Break it'}
                          </span>
                        </Box>
                      </button>
                    ) : (
                      <Box {...nodes[id]} className={style(id)} />
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 grid gap-x-8 gap-y-6 border-t border-line pt-6 xl:grid-cols-[2fr_1fr]">
        {background.map((chain, index) => (
          <div key={chain[0].name}>
            <p className="text-small text-ink-soft">{index ? 'Without being asked' : 'After the reply, in the background'}</p>
            <ol className={`mt-3 grid grid-cols-2 gap-2 xl:gap-0 ${index ? '' : 'sm:grid-cols-4'}`}>
              {chain.map((item, step) => (
                <li key={item.name} className={`relative ${step ? 'arch-next' : ''} xl:not-last:pr-6`}>
                  <Box {...item} className={'isLlm' in item ? 'border-lilac bg-lilac text-ground' : 'border-line bg-raised'} />
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </figure>
  );
}
