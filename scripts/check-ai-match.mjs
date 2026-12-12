import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { aiConfig, createMatchHandler } from "./ai-match.mjs";
import { isSiteFile } from "./site-files.mjs";

// 用本机假接口代替真实模型，只检查转发、校验、超时和记录。
const logDirectory = join(mkdtempSync(join(tmpdir(), "reform-ai-")), "log");
const KEY = "check-only-key";
const IMAGE = "data:image/jpeg;base64,AAAA";
let upstream = { status: 200, content: "", delay: 0 };
let received;
const listen = (handler) => new Promise((resolve) => {
  const server = createServer(handler).listen(0, "127.0.0.1", () => resolve(server));
});
const address = (server) => `http://127.0.0.1:${server.address().port}`;
const model = await listen(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  received = { url: req.url, authorization: req.headers.authorization, body: JSON.parse(body) };
  setTimeout(() => {
    res.writeHead(upstream.status, { "content-type": "application/json" });
    res.end(JSON.stringify({ choices: [{ message: { content: upstream.content } }] }));
  }, upstream.delay);
});
const env = { AI_API_KEY: KEY, AI_BASE_URL: `${address(model)}/v1/`, AI_MODEL: "check-model", AI_TIMEOUT_MS: "200" };
const api = await listen(createMatchHandler({ config: aiConfig(env), logDirectory }));
const unconfigured = await listen(createMatchHandler({ config: aiConfig({}), logDirectory }));
const post = async (server, body, type = "application/json") => {
  const response = await fetch(address(server), { method: "POST", headers: { "content-type": type }, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
};
const logs = () => (existsSync(logDirectory) ? readdirSync(logDirectory) : []);
const errorLog = console.error;
console.error = () => {};

try {
  assert.equal(aiConfig({}).timeoutMs, 8000);
  assert.deepEqual(await post(unconfigured, { image: IMAGE }), { status: 503, body: { error: "not_configured" } });
  assert.equal((await post(api, { image: "data:text/html;base64,AAAA" })).status, 400);
  assert.equal((await post(api, { image: IMAGE }, "text/plain")).status, 415);
  assert.equal(logs().length, 0);

  const answer = {
    recognized: [
      { materialId: "MAT-C01", why: "圆形玻璃", confidence: 0.9 },
      { materialId: "MAT-NEW", why: "清单外", confidence: 1 },
      { materialId: "MAT-S01", why: "没有给数量", confidence: 0.8 },
      { materialId: "MAT-F01", why: "金属件", confidence: 7 }
    ],
    inventory: { "MAT-C01": 1, "MAT-NEW": 3, "MAT-F01": 8, "MAT-P01": 1 },
    plans: [{ planId: "PLAN-B", why: "用到镜头" }, { planId: "PLAN-Z", why: "清单外" }]
  };
  upstream.content = `\`\`\`json\n${JSON.stringify(answer)}\n\`\`\``;
  const matched = await post(api, { image: IMAGE, description: "旧相机" });
  assert.equal(matched.status, 200);
  assert.deepEqual(matched.body.recognized.map((item) => [item.materialId, item.confidence]), [["MAT-C01", 0.9], ["MAT-F01", null]]);
  assert.deepEqual(matched.body.inventory, { "MAT-C01": 1, "MAT-F01": 8 });
  assert.deepEqual(matched.body.plans.map((item) => item.planId), ["PLAN-B"]);
  assert.equal(received.url, "/v1/chat/completions");
  assert.equal(received.authorization, `Bearer ${KEY}`);
  assert.equal(received.body.messages[0].content[1].image_url.url, IMAGE);
  assert.match(received.body.messages[0].content[0].text, /MAT-T01[\s\S]*PLAN-A[\s\S]*旧相机/);
  assert.equal(logs().length, 1);
  const saved = readFileSync(join(logDirectory, logs()[0]), "utf8");
  assert.equal(JSON.parse(saved).model, "check-model");
  assert.equal(JSON.parse(saved).response.choices[0].message.content, upstream.content);
  assert.ok(!saved.includes(KEY));

  upstream.content = "我看到一个镜头";
  assert.deepEqual(await post(api, { image: IMAGE }), { status: 502, body: { error: "bad_model_output" } });
  upstream = { status: 401, content: "", delay: 0 };
  assert.deepEqual(await post(api, { image: IMAGE }), { status: 502, body: { error: "upstream_error" } });
  upstream = { status: 200, content: "{}", delay: 600 };
  assert.deepEqual(await post(api, { image: IMAGE }), { status: 504, body: { error: "timeout" } });

  assert.equal(isSiteFile("workbench/ai-log/a.json"), false);
  assert.equal(isSiteFile("workbench/data/sample-case.json"), true);
  console.log("AI 识别接口检查通过");
} finally {
  console.error = errorLog;
  for (const server of [model, api, unconfigured]) server.close(), server.closeAllConnections();
  rmSync(join(logDirectory, ".."), { recursive: true, force: true });
}
