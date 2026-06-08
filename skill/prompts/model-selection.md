# Prompt — Model Selection

## Purpose

A reusable prompt that drives an agent to select the right Grok model for a task by checking modalities and pricing in the live catalog — instead of guessing an id.

## Reusable template

```text
Task: {{task_description}}
Constraints:
- Output type: {{output_type}}            (text | image | reasoning-heavy text)
- Needs vision (image input)?: {{vision}} (yes | no)
- Quality vs cost: {{posture}}            (cheapest | balanced | quality first)

Do this:
1. If output_type == image -> call xai_models {detail:"image"};
   pick grok-imagine-image (cheap) or grok-imagine-image-quality (better) per "{{posture}}".
2. Else -> call xai_models {detail:"language"}; list candidates with id,
   input_modalities, output_modalities, and per-token prices.
3. If {{vision}} == yes -> drop models whose input_modalities lack images.
4. For reasoning-heavy text -> keep grok-4.3 and plan reasoning_effort:"high".
5. Output: chosen model id, why (modality + price), and the planned params
   (max_tokens, reasoning_effort if any).
Never hardcode ids without confirming them in the live catalog.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{task_description}}` | What the model must do |
| `{{output_type}}` | text / image / reasoning-heavy text |
| `{{vision}}` | Whether image input is required |
| `{{posture}}` | Cost vs quality preference |

## Example (filled)

```text
Task: Caption 50 product photos.
Constraints:
- Output type: text
- Needs vision (image input)?: yes
- Quality vs cost: balanced
...
```

Expected selection: a vision-capable Grok model (confirmed `input_modalities` includes images) with `max_tokens` sized to a short caption.

## Bad

```text
Use grok.        # not an exact id, modality not confirmed, no params
```

## Good

```text
Chosen: grok-4.3 (input_modalities include images -> supports the photos).
Params: max_tokens 60, default reasoning_effort.
Confirmed via xai_models {detail:"language"}.
```

See [reference/models.md](../reference/models.md).
