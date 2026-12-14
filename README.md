# وصل | Assignment 2

مكتب دعم ومبيعات تجريبي لمستخدم واحد على جهاز موثوق. استخدم بيانات اصطناعية فقط. لا توجد وسيلة لإرسال بريد أو رسائل حقيقية. الموافقة تسجّل محاكاة فقط.

## تقييم نوع الطلب

يستخدم النظام triage-4. إذا توقّع التصنيف الأول شكوى، يراجع النموذج الرسالة بتعليمات ثنائية اللغة تميّز طلب المساعدة التقنية عن الاعتراض أو طلب التعويض. التعديل المسموح به في هذه الخطوة هو تحويل الشكوى إلى دعم فقط. تبقى قواعد التطبيق السابقة كما هي. مهلة 60 ثانية لكل استدعاء، وقد تعاد المرحلة كاملة مرة واحدة عند الفشل.

على 24 رسالة جديدة ثُبّتت تسمياتها قبل التشغيل في 41ac530، ارتفعت الدقة من 16/24 إلى 18/24. صُحّحت أربع حالات دعم، لكن شكويين حقيقيتين صُنّفتا دعمًا. تحتاج هذه الحالات إلى انتباه المراجع. بقيت خمسة أخطاء بالعربية وخطأ بالإنجليزية. العينة صغيرة واصطناعية. تطلبت المراجعة 11 استدعاء إضافيًا، وارتفع مجموع الرموز من 3754 إلى 6992 والزمن من 70.6 إلى 102.7 ثانية محليًا للمجموعة كلها.

[المصفوفات والأخطاء](confirmation-report.md) · [التعريفات والتجارب وإعادة التشغيل](INTENT.md) · [الاستجابات المسجلة](confirmation-results.json)

## التشغيل من PowerShell

يتطلب Node.js 24 وOllama مع النموذج المحلي qwen3:1.7b. لا يلزم تثبيت حزم للتطبيق. افتح هذا المجلد وشغّل نسخة واحدة فقط.

```powershell
ollama list
node --env-file-if-exists=.env server.mjs --demo
```

افتح http://127.0.0.1:3210 وانتظر معالجة ثماني رسائل بالتتابع. استخدم Ctrl+C للإيقاف واحذف الخيار --demo لتجنب إضافة الأمثلة عند التشغيل. تبقى البيانات السابقة محفوظة في desk.db. لا تشغّل نسختين على نفس القاعدة. المجلد داخل OneDrive وقد تتم مزامنته.

## Architecture

```mermaid
flowchart LR
  A[Webhook / Test inbox] --> B[Validate and deduplicate]
  B --> C[(SQLite queue and audit)]
  C --> D[Local Ollama JSON]
  D --> E[Rules and bilingual FAQ]
  D -->|Two failures| F[Manual retry]
  F --> C
  E -->|Risk or missing evidence| G[Staff review and close]
  E -->|Single match| H[Cited draft]
  H --> G
  H -->|Explicit approval| I[Simulated outcome]
  E --> J[Sales owner and reminder]
```

The Node HTTP backend serves a browser ES module UI. The worker recovers interrupted processing on startup. A 60 s inference timeout and one retry with 300 ms delay apply per run. Ollama has no tools, secrets or account permissions. Its constrained output enters ai.mjs where bilingual rules refine labels and select curated passages by intent and full-question patterns. Drafts use the source wording and a greeting. No free-form generated claims. Source IDs refer to the synthetic docs array. No external retrieval. Ambiguous matches, risk terms, complaints, low confidence and urgent requests go to staff. Keyword filters can miss paraphrases and select irrelevant passages. Always check the draft.

Each sales ticket starts a separate lead with a 24-hour reminder. Due reminders appear while the dashboard is open. Won and lost clear the reminder. No automatic contact. Conversation grouping uses channel and synthetic customer ID. Workflow state in tickets is authoritative. Result stores the initial routing decision. History records actions and inference metadata without copying customer text into logs.

## API

Loopback only. The local page obtains an in-memory session token in its meta tag and passes X-Session on dashboard requests. Reload after restart. Anyone with local access can open the desk. Do not expose through a proxy or share with untrusted users. Webhook bearer credentials cannot approve. To enable a known webhook key, create .env once in a fresh checkout and keep it private.

```powershell
$key = node -p "require('node:crypto').randomBytes(32).toString('hex')"
if (!(Test-Path .env)) { "WEBHOOK_KEY=$key" | Set-Content .env -Encoding ascii }
# Restart the server with --env-file-if-exists=.env in another terminal
$body = @{channel='chat';event='evt-1';customer='demo-42';text='What is the Starter price?'} | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:3210/webhook -Method Post -Headers @{Authorization="Bearer $key"} -ContentType application/json -Body $body
```

If .env exists, use its original key. Without a configured key the server generates an ephemeral secret. JSON POST bodies are limited to 8192 bytes. IDs and owner accept 1–48 ASCII letters, digits, hyphen or underscore. Text requires 1–1200 characters.

| Endpoint | Input and result |
|---|---|
| POST /webhook | Bearer key. email or chat mock channel, event, customer, text. 202 returns id and duplicate=false. Identical channel/event retry returns 200 and duplicate=true. Changed payload returns 409. |
| POST /inbox | Session. Same fields except channel is forced to test. |
| GET /tickets | Session. Array with state, owner, lead, due, result and history. Classification contains language, intent, sentiment, urgency and confidence. Times are Unix milliseconds. |
| POST /action | Session. Numeric id and action. Returns id and state. assign requires owner. lead requires lead (new/contacted/won/lost) and due (milliseconds or null). retry for failed, escalate for review, resolve for escalated. approve_simulation requires review and the exact current draft after human confirmation. |

Errors include 400 invalid input, 403 access denied, 404 missing route or ticket, 409 invalid transition, 413 oversized request, 415 wrong content type and 500 internal failure.

## Verification and weekly report · 15 December 2026

- node test.mjs covers authenticated HTTP, duplicate conflicts, invalid input, injection routing, urgent complaint, low confidence, retry exhaustion and recovery, bounded complaint review and replay of the original 24 cases.
- node smoke.cjs passed with Playwright available via NODE_PATH and installed Chrome. Uses an isolated in-memory database and real Ollama. Checks Arabic lead, due reminder, cancel, explicit simulation and mobile width.
- node bench.mjs runs live and writes evaluation-current.json. node bench.mjs --replay reuses recorded model output. samples.txt lists expected language, intent, sentiment, urgency then message. The frozen evaluation.json results below used live inference with rule replay after adjusting urgency on this same development set.

| Correct / 24 | Language | Intent | Sentiment | Urgency |
|---|---:|---:|---:|---:|
| Raw | 22 | 23 | 23 | 4 |
| With rules | 24 | 23 | 23 | 24 |

12 review drafts and 12 escalations. The model treated every message as urgent. The historical rules used only explicit terms to determine priority. The vague Arabic case was misread as a negative complaint and still escalated. These are development scores. Test unseen dialects and subtle urgent cases before relying on them. Ollama 0.40.22, qwen3:1.7b CPU, prompt triage-1, 3614 reported tokens, 85.378 seconds total, zero provider fees. Hardware and electricity excluded. Failed calls record latency without unavailable token counts.

## مراجعة الإصلاحات

**المسودات قوالب ثابتة بالعربية والإنجليزية.** يستخدم النظام Ollama للتصنيف فقط. يطابق coveredTopic السؤال كاملًا مع موضوع معتمد، ثم يضيف route تحية إلى نص المصدر بلغة العميل. يتطلب التكليف استرجاع معرفة مناسبة وإعداد مسودة مستندة إليها، ويشترط استدلالًا فعليًا في المشروع. يحقق هذا التصميم الوظيفة للحالات المغطاة، ولا يحدد النص صراحة أن النموذج نفسه يجب أن يصوغ الرد. إذا كان المقيم يشترط صياغة توليدية فهذا الجانب غير منفذ. قد تُحال أسئلة صحيحة بصياغات غير معروفة إلى موظف. لا تكفي كلمة Starter وحدها لتقديم سعر عند غياب بيانات المقارنة أو الضرائب أو المزايا.

- بعد نجاح retry عبر POST /action يبدأ العامل تلقائيًا. اختبرنا فشلين متتاليين باستجابة 503 من بديل محلي للنموذج ثم وصول التذكرة نفسها إلى review دون رسالة إضافية.
- يستخدم الموعد توقيت المتصفح المحلي. اختبر smoke.cjs في Chrome بتوقيت Asia/Hebron الساعة 12:30 بتاريخ 15 يناير و15 يوليو 2025. تحقق من 10:30 و09:30 بالتوقيت العالمي على الترتيب ثم أعاد تحميل الصفحة وتحقق من الساعة المحلية. لم نعدّل مواعيد قديمة محفوظة.
- يحتفظ النظام بإشارة النموذج العاجلة إلا للطلبات الروتينية المغطاة أو نفي الاستعجال، مع أولوية لمؤشرات الخطر والاستعجال الصريحة. قد تبقى إنذارات زائدة.

### Independent urgency check

Run `node bench.mjs --holdout` for fresh local inference on holdout.txt. This writes holdout-current.json and preserves holdout.json. The 16 synthetic examples include eight per language and eight per urgency class. The original 24 examples and evaluation.json remain unchanged. Historical scores describe the earlier policy only.

| Policy on 16 new messages | True urgent | Missed urgent | False alarms | True normal | Accuracy |
|---|---:|---:|---:|---:|---:|
| Ollama alone | 8 | 0 | 8 | 0 | 50% |
| Previous keyword policy (1d3e94c) | 1 | 7 | 1 | 7 | 50% |
| Revised policy | 8 | 0 | 4 | 4 | 75% |

Urgent recall 100%, precision 66.7%. The four false alarms were two discount questions and two sales requests. Language 16/16, intent 9/16, sentiment 13/16. This small balanced set cannot establish production accuracy. The HTTP test uses mock-model.mjs only in its child process. The browser and benchmark use real Ollama.

## عرض عملي لأربع دقائق

1. الدقيقة الأولى — اعرض صندوق الوارد وسجل العميل demo-1 ثم أضف رسالة تجريبية.
2. الثانية — افتح الشكوى العاجلة والحالة الغامضة وقارن سبب الإحالة مع مسودة سعر الباقة ومصدرها.
3. الثالثة — اختر طلب شراء وحدد مسؤولًا وموعدًا سابقًا. افتح المتابعات المستحقة ثم ألغِ التأكيد أولًا ووافق على المحاكاة بعد مراجعة النص.
4. الرابعة — افتح سجل العمليات وأعد طلب Webhook مرتين ثم اعرض الاختبارات ونتائج الدقة.

## المتبقي للمراجعة والتسليم

راجع بيانات المنتجات والسياسات مع صاحب النشاط قبل تخصيصها. أي تكامل حقيقي يحتاج تفويضًا منفصلًا وآلية تحقق من هوية المراجع وموافقة صريحة لكل رسالة. لا توجد حسابات متصلة. حدّث التقرير أسبوعيًا مع سجل Git والعوائق والخطوات التالية. جهّز عرض نهاية الشهر وراجع الكود بنفسك. لم يُرفع المستودع ولم يُسجّل فيديو التسليم أو يُرسل تقرير. موعد نهاية التدريب بانتظار تأكيد الإدارة.
