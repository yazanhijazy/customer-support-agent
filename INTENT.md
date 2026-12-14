# Intent evaluation protocol

Freeze the bilingual labels before inference. Each of the four target classes has three Arabic and three English cases. Use the same local model, schema, deterministic decoding settings, text and postprocessing for both prompts. Pass only the message body to inference. Report raw prompt and deployed accuracy, integer confusion counts and all mismatches. Count unknown as incorrect. No threshold selection or retuning on these cases.

Use primary desired outcome, independent of urgency or sentiment.

- support: restore operation or guide use of an existing service, including implicit fault reports.
- complaint: protest mistreatment, damage, loss or failed obligations, report account theft or a breach, or seek redress. A technical symptom alone is support.
- product: general information, availability, terms, pricing or business policy before a commitment.
- sales: initiate a commercial transaction or request a tailored commercial offer.

When mixed, explicit redress takes priority over technical help. Distinguish a custom offer from a general price question. Unclear requests remain unknown in production. This benchmark excludes ambiguous-only cases. Labels are author-assigned synthetic examples, without independent human annotation.

## Experiment history

The older holdout.json showed 9/16 correct. Five operational failures were classified as complaints. Two general information questions became support and sales. That diagnostic set informed prompt design and is excluded from the new accuracy estimates.

1. [First comparison](intent-report.md) uses intent-set.txt, frozen at 6ab281c. V2 distinguishes desired outcomes and redress. Both versions scored 20/24. V2 removed two support-to-complaint errors but predicted product on three support cases and one tailored quote. It was not adopted. After reviewing these errors this set was treated as development data.
2. [Final validation](validation-report.md) uses validation-set.txt, frozen at 8e69301 before either validation run. V3 pairs Arabic and English definitions and distinguishes using an existing service from learning what is offered. Both runs use the original triage-1 as the comparator. No new keyword rules were introduced. Do not pool scores across sets or compare 9/16 directly with a score on 24 different cases.

Ollama qwen3:1.7b, temperature 0, thinking disabled. Each arm runs sequentially on the same texts. Only the text field goes to Ollama. Each record stores raw structured output, classification after the existing rules, elapsed milliseconds and token counts. The report verifies the normalized label file hash and row alignment, then computes correct counts, four-class macro F1 and confusion matrices. The unknown column is retained even if empty. The benchmark only scores intent. It does not establish urgency, confidence, sentiment or routing quality.

3. V3 reached 6/6 support versus 3/6 but tied overall at 19/24. Freeze a single final policy before the confirmation set runs. Use V1 for all fields, consult V3 only for a V1 complaint, accept a change only to support. Keep the other fields and existing rules fixed. Score on confirmation-set.txt only. No further policy selection on this confirmation set. Reuse each V1 response as the matched baseline to avoid generating it twice. Log additional calls and tokens.

## Reproduction

- Rebuild archived reports offline with `node intent-report.mjs --first`, `node intent-report.mjs --validation` or `node intent-report.mjs` (confirmation). Use the same selection flag for live inference. Raw V4 is the two-prompt decision before existing application rules. V1 is the first pass. Review records store the second response where applicable. Per-case V4 totals include first-pass tokens and latency.
- Repeat local inference with `node intent-bench.mjs` then `node intent-report.mjs --rerun`. Add `--first` to both commands for experiment one. Reruns use separate *-rerun.json files. Archived results stay intact.
- Use `node test.mjs` for software regression checks only. Passing workflow tests provides no estimate of classifier accuracy.
