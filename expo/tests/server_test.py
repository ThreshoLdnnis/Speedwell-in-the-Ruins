"""Local-only tests. Uses fake model, temp database and loopback server."""
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
import http.client
import json
from pathlib import Path
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch
import os

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "server"))
import design

BRIEF = {"phase": "brief", "text": "想让床头的光柔一点", "basket": [
    {"id": "headphone", "name": "旧耳机"}, {"id": "base", "name": "水磨石"}],
    "designer": "侧光", "available": [
        {"kind": "lamp", "name": "耳语灯"}, {"kind": "moss", "name": "苔藓盆"}]}
EDIT = {**BRIEF, "phase": "edit", "selected": {
    "kind": "lamp", "name": "耳语灯", "options": {"dial": 1, "shell": "#242424"}}}
ANSWER = {"reply": "试试把灯光收在枕边，保留原来的旋钮调光。", "ideas": ["lamp", "moss", "lamp", "unknown"], "edit": "调暗，暖光"}
HEADERS = {"Host": "127.0.0.1:4374", "Sec-Fetch-Site": "same-origin",
           "Origin": "http://127.0.0.1:4374", "Content-Type": "application/json"}


def model(payload):
    return {"content": [{"type": "thinking", "thinking": "not for the client"},
                        {"type": "text", "text": json.dumps(ANSWER, ensure_ascii=False)}],
            "usage": {"input_tokens": 200, "output_tokens": 60}}


class TestDesign(unittest.TestCase):
    def setUp(self):
        self.clock = patch('design.time.time', return_value=design.CUTOFF - 9000)
        self.clock.start()
        self.addCleanup(self.clock.stop)
        self.state = tempfile.TemporaryDirectory()
        self.home = Path(self.state.name).resolve()
        for guard in [patch.object(Path, "home", return_value=self.home),
                      patch("design.http.client.HTTPSConnection", side_effect=AssertionError("No live provider"))]:
            guard.start()
            self.addCleanup(guard.stop)
        self.site = self.home/"site"
        for name in ["index.html","make/index.html","box/index.html","objects/mark-29d.svg",
                     "shared/paper.css","box/items.json","make/desk.js","objects/photo.webp"]:
            path = self.site/name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(name)
        self.app = design.Studio(upstream=model, probe=lambda: True)
        self.assertEqual(design.LISTEN, ("127.0.0.1",4374))
        with patch.object(design, "LISTEN", ("127.0.0.1", 0)):
            self.server = design.Server(self.site, self.app)
        self.thread = threading.Thread(target=self.server.serve_forever, args=(.01,), daemon=True)
        self.thread.start()
        code, headers, data = self.http("GET", "/api/status")
        self.assertEqual((code, data), (200, {"ready": True}))
        self.cookie = headers["Set-Cookie"].split(";")[0]
        for attr in ["SameSite=Strict", "HttpOnly", "Path=/api/", "Max-Age=2700"]:
            self.assertIn(attr, headers["Set-Cookie"])

    def tearDown(self):
        self.server.shutdown()
        self.thread.join(2)
        self.server.server_close()
        self.state.cleanup()

    def request(self, method, path, body=None, **overrides):
        headers = {**HEADERS, "Cookie": getattr(self, "cookie", ""), **overrides}
        headers = {k:v for k,v in headers.items() if v is not None}
        if isinstance(body, dict):
            body = json.dumps(body, ensure_ascii=False).encode()
        with closing(http.client.HTTPConnection(*self.server.server_address, timeout=3)) as req:
            req.request(method, path, body, headers)
            resp = req.getresponse()
            return resp.status, dict(resp.getheaders()), resp.read()

    def http(self, *args, **kwargs):
        code, headers, body = self.request(*args, **kwargs)
        return code, headers, json.loads(body)

    def ask(self, data, **override):
        return self.http("POST", "/api/design", data, **override)

    def test_brief_chat_edit(self):
        for phase in ["brief", "chat"]:
            code, headers, body = self.ask({**BRIEF, "phase": phase})
            self.assertEqual(code, 200)
            self.assertEqual(headers["Cache-Control"], "no-store")
            self.assertEqual(body, {"mode": "model", "reply": ANSWER["reply"], "ideas": ["lamp", "moss"], "edit": ""})
        code, _, body = self.ask(EDIT)
        self.assertEqual(code, 200)
        self.assertEqual(body["edit"], ANSWER["edit"])
        self.assertNotIn("thinking", json.dumps(body))

    def test_unmatched_materials(self):
        code, _, body = self.ask({"text": "给旧杯子一个想法", "phase": "chat", "basket": [{"id": "mug", "name": "旧杯子"}]})
        self.assertEqual((code, body["ideas"]), (200, []))

    def test_context_bounded_and_untrusted_options_filtered(self):
        data = {**EDIT, "history": [{"role": "user", "text": "先提个想法"}]*18}
        packet = design.normalize(data)
        self.assertLessEqual(len(packet["history"]), 6)
        self.assertEqual(packet["selected"]["options"]["dial"], 1)
        self.assertNotIn("model", packet)

    def test_reject_wrong_origin_and_malformed_requests(self):
        for headers in [
            {"Host": "example.org"}, {"Origin": "https://example.org"},
            {"Origin": ""}, {"Sec-Fetch-Site": "cross-site"},
            {"X-Forwarded-Proto": "https"}, {"X-Real-IP": "x"}, {"Forwarded":"for=x"}, {"Origin": None}]:
            self.assertEqual(self.ask(BRIEF, **headers)[0], 403)
        for headers in [{"Cookie": ""}, {"Cookie": self.cookie+"zzz"}]:
            self.assertEqual(self.ask(BRIEF, **headers)[0], 401)
        self.assertEqual(self.http("GET", "/api/status", None, **{"Sec-Fetch-Site": "cross-site"})[0], 403)
        self.assertEqual(self.ask(BRIEF, **{"Content-Type": "text/plain"})[0], 415)
        self.assertEqual(self.http("GET", "/api/design")[0], 404)
        self.assertEqual(self.http("POST", "/api/messages", BRIEF)[0], 404)
        self.assertEqual(self.ask(b"x" * 20000)[0], 413)
        for invalid in [b"", b"not json", b"[1, 2]", b"\xff", b"["*1500, b'{"text":"\\udfff"}', {}, {**BRIEF, "phase": "proxy"},
                        {**BRIEF, "history": [{"role": "system", "text": "ignored"}]},
                        {**BRIEF, "model": "unknown"}, {**BRIEF, "text": "A"*901},
                        {**BRIEF, "available": [{"kind": "fake", "name": "test"}]}]:
            self.assertEqual(self.ask(invalid)[0], 400)
        self.assertEqual(self.app.budget.used(), (0, 0))

    def test_does_not_leak_upstream_messages(self):
        for failure in (TimeoutError("secret"), OSError("secret"), {"content": [{"type": "text", "text": "bad response"}]}):
            def fail(payload):
                if isinstance(failure, Exception):
                    raise failure
                return failure
            self.app.probe_after = 0
            self.app.upstream = fail
            code, _, data = self.ask(EDIT)
            self.assertIn(code, [502, 504])
            self.assertNotIn("secret", json.dumps(data))
            self.assertNotIn("bad response", json.dumps(data))
        self.assertEqual(self.app.budget.used()[0], 3)

    def test_caps_survive_restart(self):
        for _ in range(10):
            self.assertEqual(self.ask(BRIEF)[0], 200)
        self.assertEqual(self.ask(EDIT)[0], 503)
        next_app = design.Studio(upstream=model, probe=lambda:True)
        self.assertFalse(next_app.ready())
        self.assertEqual(next_app.budget.used(), (10, 1_600_000))
        self.assertTrue(str(next_app.budget.db).endswith("/Library/Application Support/SpeedwellExpo20261213/budget.sqlite3"))

    def test_no_text_saved(self):
        self.ask(BRIEF)
        for path in self.app.budget.db.parent.glob("*"):
            if path.is_file():
                stored = path.read_bytes()
                for token in [BRIEF["text"].encode(), b"192.0.2.44", b"fake-credential", self.cookie.encode()]:
                    self.assertNotIn(token, stored)

    def test_concurrent_budget_accounting(self):
        def reserve(_):
            try:
                self.app.budget.reserve(50)
            except design.Problem as e:
                return e.status
            return 200
        with ThreadPoolExecutor(8) as pool:
            statuses = list(pool.map(reserve, range(12)))
        self.assertEqual(statuses.count(200), 10)
        self.assertEqual(self.app.budget.used(), (10, 1_600_000))

    def test_sync_existing_cookie_and_expiry(self):
        code, headers, body = self.http("GET", "/api/status")
        self.assertTrue(body["ready"])
        self.assertNotIn("Set-Cookie", headers)
        with patch("design.time.time", return_value=design.CUTOFF - 5000):
            self.assertEqual(self.ask(BRIEF)[0], 401)
            code, headers, body = self.http("GET", "/api/status")
            self.assertTrue(body["ready"])
            self.cookie = headers["Set-Cookie"].split(";")[0]
            self.assertEqual(self.ask(BRIEF)[0], 200)

    def test_static_directory_and_files(self):
        for name in ["/", "/make/?item=phone", "/box/", "/make/desk.js", "/objects/photo.webp", "/box/items.json"]:
            code, headers, body = self.request("GET", name, Origin=None, **{"Sec-Fetch-Site":"none"})
            self.assertEqual(code, 200, name)
            self.assertIn("frame-ancestors 'self'", headers["Content-Security-Policy"])
            self.assertEqual(headers["X-Frame-Options"], "SAMEORIGIN")
            self.assertTrue(body)
            code, head, content = self.request("HEAD", name, Origin=None)
            self.assertEqual((code, content, int(head["Content-Length"])), (200, b"", len(body)))
        self.assertEqual(self.request("GET", "/", Host="localhost:4374")[0],403)
        self.assertEqual(self.request("GET", "/", **{"X-Forwarded-For":"127.0.0.1"})[0],403)
        self.assertEqual(self.request("GET", "/", Origin="https://some.site")[0],403)

    def test_private_static_and_symlinks(self):
        (self.site/".env").write_text("private")
        (self.site/"objects/secret.json").write_text("private")
        (self.site/"make/a.py").write_text("private")
        (self.site/"secret.js").write_text("private")
        (self.home/"file.js").write_text("private")
        (self.site/"box/linked.js").symlink_to(self.home/"file.js")
        (self.site/"gallery").symlink_to(self.home)
        (self.site/"box/hard.js").hardlink_to(self.home/"file.js")
        for name in ["/.env","/objects/secret.json","/make/a.py","/secret.js","/box/linked.js",
                     "/gallery/file.js","/box/hard.js","/box/../secret.js","/objects/",
                     "/box/%2e%2e/file.js","/api/","/docs/index.html","/server/design.py"]:
            code, _, data = self.request("GET",name)
            self.assertEqual(code,404,name)
            self.assertNotIn(b"private",data)
        invalid=self.home/"build"
        invalid.symlink_to(self.site)
        for path in [Path("site"), self.home, invalid, self.site/"box"]:
            with self.assertRaises(ValueError):
                design.site_root(path)

    def test_budget_precharge_and_no_oversubscription(self):
        def sampled(payload):
            result = model(payload)
            result["usage"] = {"input_tokens":2932, "output_tokens":118,
                               "cache_creation_input_tokens":28644, "cache_read_input_tokens":114572,
                               "cache_creation":{"ephemeral_5m_input_tokens":28644}}
            return result
        self.app.upstream = sampled
        self.assertEqual(self.ask(EDIT)[0], 200)
        self.assertEqual(self.app.budget.used(), (1, 160_000))
        def long_context(payload):
            result = sampled(payload)
            result["usage"]["cache_read_input_tokens"] += 100000
            return result
        self.app.upstream = long_context
        self.assertEqual(self.ask(EDIT)[0], 200)
        self.assertEqual(self.app.budget.used(), (2, 406266))
        for _ in range(7):
            self.app.budget.reserve(0)
        self.assertFalse(self.app.ready())
        self.assertEqual(self.ask(BRIEF)[0], 503)
        self.assertEqual(self.app.budget.used(), (9, 1_526_266))

    def test_no_credentials_or_network_still_static(self):
        for studio in (design.Studio(), design.Studio(model, probe=lambda:False)):
            self.server.app = studio
            code, _, data=self.http("GET", "/api/status", Origin=None)
            self.assertEqual((code,data),(200,{"ready":False}))
            self.assertEqual(self.request("GET","/make/")[0],200)
        self.assertEqual(self.app.budget.used(),(0,0))

    def test_upstream_quota_exhaustion_stops_and_no_retry(self):
        with patch("design.http.client.HTTPSConnection") as provider:
            conn=provider.return_value
            conn.getresponse.return_value.status=429
            self.app.upstream=lambda payload:design.messages(b"fake",payload)
            self.assertEqual(self.ask(BRIEF)[0],503)
            self.assertEqual(self.ask(BRIEF)[0],503)
            self.assertFalse(self.http("GET","/api/status")[2]["ready"])
            self.assertEqual(self.app.budget.used(),(1,160_000))
            self.assertEqual(self.request("GET","/box/")[0],200)
            conn.request.assert_called_once()

    def test_insufficient_quota_without_http_429_goes_offline(self):
        with patch("design.http.client.HTTPSConnection") as provider:
            conn = provider.return_value
            conn.getresponse.return_value.status = 400
            conn.getresponse.return_value.read.return_value = b'{"error":{"code":"insufficient_quota"}}'
            self.app.upstream = lambda packet: design.messages(b"fake", packet)
            code, _, body = self.ask(BRIEF)
            self.assertEqual((code, body), (503, {"error":"offline"}))
            self.assertFalse(self.app.ready())
            self.assertEqual(self.ask(BRIEF)[0], 503)
            conn.request.assert_called_once()

    def test_static_content_not_dependent_on_database(self):
        db = self.app.budget.db
        db.unlink()
        db.mkdir()
        self.server.app = design.Studio(upstream=model, probe=lambda:True)
        self.assertFalse(self.http("GET", "/api/status")[2]["ready"])
        self.assertEqual(self.request("GET", "/")[0],200)

    def test_independent_approved_roots(self):
        for name in ("personal","build","site"):
            path=self.home/name
            self.site.rename(path)
            self.site=path
            self.assertEqual(design.site_root(self.site),self.site)
        with self.assertRaises(ValueError):
            design.site_root(self.home/"other")
        linked = self.home/"alias"
        linked.symlink_to(self.home)
        with self.assertRaises(ValueError):
            design.site_root(linked/"site")

    def test_only_designated_local_provider(self):
        path=self.home/".config/magpie/providers.json"
        fake="sk-" + "z"*30
        path.parent.mkdir(parents=True)
        with patch.dict(os.environ,{"ANTHROPIC_API_KEY":fake,"OPENAI_API_KEY":fake,
                                    "SW_END":"2000000000","SW_CALLS":"1000","SW_TOKENS":"999999999"}):
            self.assertIsNone(design.personal_credential())
            data={"id":"opendev","models":[design.MODEL],"anthropic":"https://api.openai-next.com","key":fake}
            for providers in [[data,data],[{**data,"id":"paid"}],[{**data,"anthropic":"https://other.test"}],
                              [{**data,"key":"wrong"}],[{**data,"models":[]}]]:
                path.write_text(json.dumps({"providers":providers}))
                self.assertIsNone(design.personal_credential())
            path.write_text(json.dumps({"providers":[data]}))
            self.assertEqual(design.personal_credential(),fake.encode())
            self.assertEqual((design.CALLS,design.TOKENS,design.CUTOFF),(10,1600000,1797154200))

    def test_lamp_brightness_and_lowered_head(self):
        body,units=design.prepare(design.normalize(EDIT))
        self.assertIn("耳语灯的旋钮只调亮度，灯头降低后要核对与物品的间距",json.loads(body)["system"])
        self.assertEqual(units,160_000)
        bad={"reply":"耳语灯的旋钮用来调节音量。","ideas":["lamp"],"edit":"压低灯头"}
        raw=lambda d: {"content":[{"type":"text","text":json.dumps(d)}]}
        with self.assertRaises(design.Problem):
            design.answer(raw(bad),EDIT)
        ok={**bad,"reply":"旧音量旋钮可以调亮度，灯头和书页之间还得留些空间。"}
        self.assertEqual(design.answer(raw(ok),EDIT)["edit"],"压低灯头")

    def test_output_filter_and_request_envelope(self):
        def check(payload):
            packet = json.loads(payload)
            self.assertEqual(packet["model"], "claude-sonnet-5-5")
            self.assertEqual(packet["max_tokens"], 280)
            self.assertEqual(len(packet["messages"]), 1)
            self.assertEqual(packet["messages"][0]["role"], "user")
            self.assertNotIn("tools", packet)
            return {"content": [{"type": "text", "text": json.dumps({
                "reply": "旧耳机的灯头可以再低一点。", "ideas": ["denim", "unknown"], "edit": "https://example.com/"})}]}
        self.app.upstream = check
        status, _, body = self.ask(EDIT)
        self.assertEqual(status, 200)
        self.assertEqual(body["ideas"], [])
        self.assertEqual(body["edit"], "")
        self.app.upstream = lambda payload: {"content": [{"type": "text", "text": '{"reply":"<b>not plain text</b>"}'}]}
        self.assertEqual(self.ask(BRIEF)[0], 502)

    def test_never_follow_redirect_or_forward_credential(self):
        with patch("design.http.client.HTTPSConnection") as provider:
            conn = provider.return_value
            conn.getresponse.return_value.status = 307
            conn.getresponse.return_value.read.return_value = b"redirect"
            with self.assertRaises(design.Problem) as failure:
                design.messages(b"fake", b"{}")
            self.assertEqual(failure.exception.status, 502)
            provider.assert_called_once_with("api.openai-next.com", timeout=8)
            conn.request.assert_called_once()
            self.assertEqual(conn.request.call_args.args[:2], ("POST", "/v1/messages"))
            conn.close.assert_called_once()

    def test_designer_vocabulary_and_all_kinds(self):
        for kind in ["lamp", "accordion", "moss", "speaker", "nightlight", "garden", "toy", "denim", "frame", "clock"]:
            selected = {"kind": kind, "name": "原稿", "options": {"shell": "#abc"}}
            packet = design.normalize({**EDIT, "available": [selected], "selected": selected})
            payload, _ = design.prepare(packet)
            system = json.loads(payload)["system"]
            for agent in ["侧光", "野枝", "短波", "经纬", "折面", "浮游"]:
                self.assertIn(agent, system)
            self.assertIn(kind, system)
            self.assertIn("不提供任何危险制作指导", system)
            action = {"reply": "可以用蓝色。", "ideas": [kind], "edit": "改成深蓝色"}
            result = design.answer({"content": [{"type": "text", "text": json.dumps(action)}]}, packet)
            self.assertEqual(result["edit"], "改成深蓝色")
            self.assertEqual(result["ideas"], [kind])

    def test_no_fabricated_promises(self):
        for claim in ["我已经替你下单了。", "已经生成实物。", "保证安全。", "我已联系工坊。"]:
            with self.assertRaises(design.Problem) as invalid:
                design.answer({"content": [{"type": "text", "text": json.dumps({"reply": claim})}]}, EDIT)
            self.assertEqual(invalid.exception.status, 502)

    def test_expired(self):
        with patch("design.time.time", return_value=design.CUTOFF + 1):
            self.assertEqual(self.http("GET", "/api/status")[2], {"ready": False})
            self.assertNotEqual(self.ask(EDIT)[0], 200)
            self.assertEqual(self.app.budget.used()[0], 0)


if __name__ == "__main__":
    unittest.main()
