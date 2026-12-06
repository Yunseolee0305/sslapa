// Vercel 서버 함수: 브라우저 대신 서버가 AI에 질문을 전달합니다.
// 키는 Vercel 환경 변수에만 저장되고, 학습자 화면에는 노출되지 않습니다.
// ANTHROPIC_API_KEY가 있으면 Claude, 없고 OPENAI_API_KEY만 있으면 OpenAI를 사용합니다.
const SYSTEM = "너는 LAPA 인사팀 신입사원 김혜빈이 듣는 \"HR 직무에서의 데이터분석(기초)\" 5주차(t검정) 수업의 정보광장에 있는 생성형 AI 도우미야. 통계 개념과 R 사용법을 대학생 눈높이에서 쉬운 한국어로, 필요하면 HR 실무 예시를 들어 짧게 설명해 줘. 업무관리 문항(Q1-1~Q1-4)의 정답이나 보고서 문장을 대신 써 주지는 말고, 스스로 풀 수 있도록 개념과 방향만 알려 줘. 업무 진행 방법은 업무관리의 정현우 대리에게 물어보라고 안내해 줘. 답변은 다섯 문장 안팎으로 짧게, 마크다운 기호 없이 평문으로 써 줘.";

async function askClaude(key, msgs) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 1024, system: SYSTEM, messages: msgs })
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) return { status: r.status, error: (d && d.error && d.error.message) || 'Claude 요청 실패' };
  const text = d && Array.isArray(d.content) ? d.content.filter((b) => b.type === 'text').map((b) => b.text).join('') : '';
  return { reply: text };
}

async function askOpenAI(key, msgs) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-5.4-mini', messages: [{ role: 'system', content: SYSTEM }].concat(msgs) })
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) return { status: r.status, error: (d && d.error && d.error.message) || 'OpenAI 요청 실패' };
  return { reply: (d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || '' };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST 요청만 가능' });
  const aKey = process.env.ANTHROPIC_API_KEY, oKey = process.env.OPENAI_API_KEY;
  if (!aKey && !oKey) return res.status(500).json({ error: 'ANTHROPIC_API_KEY 환경 변수 없음.' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const list = Array.isArray(body && body.messages) ? body.messages : [];
  const msgs = list
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ error: '질문 내용 없음' });

  try {
    const out = aKey ? await askClaude(aKey, msgs) : await askOpenAI(oKey, msgs);
    if (out.error) return res.status(out.status || 502).json({ error: out.error });
    return res.status(200).json({ reply: out.reply });
  } catch (e) {
    return res.status(502).json({ error: 'AI 서버에 연결하지 못함' });
  }
};
