/** Spots common chat widgets by the scripts a page loads. No model is involved. */

export type WidgetHit = { name: string; foundOn: string; evidence: string; demo: boolean };

const SIGNATURES: { name: string; demo?: boolean; patterns: RegExp[] }[] = [
  { name: "Juniper demo assistant (built-in demo bot)", demo: true, patterns: [/data-fieldwork-demo-bot/i] },
  { name: "Intercom", patterns: [/widget\.intercom\.io/i, /js\.intercomcdn\.com/i, /intercomSettings/] },
  { name: "Drift", patterns: [/js\.driftt\.com/i] },
  { name: "Tidio", patterns: [/code\.tidio\.co/i] },
  { name: "Zendesk chat", patterns: [/static\.zdassets\.com\/ekr/i, /v2\.zopim\.com/i] },
  { name: "Crisp", patterns: [/client\.crisp\.chat/i] },
  { name: "tawk.to", patterns: [/embed\.tawk\.to/i] },
  { name: "HubSpot chat", patterns: [/js\.hs-scripts\.com/i, /js\.usemessages\.com/i] },
  { name: "LiveChat", patterns: [/cdn\.livechatinc\.com/i] },
  { name: "Freshchat", patterns: [/wchat\.freshchat\.com/i] },
  { name: "Chatbase", patterns: [/chatbase\.co\/embed/i, /www\.chatbase\.co/i] },
  { name: "Botpress", patterns: [/cdn\.botpress\.cloud\/webchat/i] },
  { name: "Voiceflow", patterns: [/cdn\.voiceflow\.com\/widget/i] },
  { name: "Gorgias chat", patterns: [/config\.gorgias\.chat/i] },
  { name: "Olark", patterns: [/static\.olark\.com/i] },
  { name: "ManyChat", patterns: [/widget\.manychat\.com/i] },
  { name: "Kommunicate", patterns: [/widget\.kommunicate\.io/i] },
  { name: "Landbot", patterns: [/cdn\.landbot\.io/i] },
  { name: "Ada", patterns: [/static\.ada\.support/i] },
];

export function detectWidgets(html: string, pageUrl: string): WidgetHit[] {
  const hits: WidgetHit[] = [];
  for (const sig of SIGNATURES) {
    for (const pattern of sig.patterns) {
      const m = pattern.exec(html);
      if (!m) continue;
      const start = Math.max(0, m.index - 60);
      const evidence = html.slice(start, m.index + m[0].length + 60).replace(/\s+/g, " ").trim();
      hits.push({ name: sig.name, foundOn: pageUrl, evidence, demo: Boolean(sig.demo) });
      break;
    }
  }
  return hits;
}
