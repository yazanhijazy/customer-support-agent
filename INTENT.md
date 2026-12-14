# Intent evaluation protocol

Freeze the bilingual labels before inference. Each of the four target classes has three Arabic and three English cases. Use the same local model, schema, deterministic decoding settings, text and postprocessing for both prompts. Pass only the message body to inference. Report raw prompt and deployed accuracy, integer confusion counts and all mismatches. Count unknown as incorrect. No threshold selection or retuning on these cases.

Use primary desired outcome, independent of urgency or sentiment.

- support: restore operation or guide use of an existing service, including implicit fault reports.
- complaint: protest mistreatment, damage, loss or failed obligations, report account theft or a breach, or seek redress. A technical symptom alone is support.
- product: general information, availability, terms, pricing or business policy before a commitment.
- sales: initiate a commercial transaction or request a tailored commercial offer.

When mixed, explicit redress takes priority over technical help. Distinguish a custom offer from a general price question. Unclear requests remain unknown in production. This benchmark excludes ambiguous-only cases. Labels are author-assigned synthetic examples, without independent human annotation.
