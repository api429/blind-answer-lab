# Blind Answer Lab

[По-русски](README.ru.md) · Runs locally in a browser · MIT

Does a new prompt make your support answers clearer? Have a teammate compare two sets without seeing which is which. Answer positions change independently for each case. The names appear after the last vote.

![Demo round comparing two explanations of a solar eclipse](preview.png)

## Run the five-case demo

Download the [ZIP](https://github.com/api429/blind-answer-lab/archive/refs/heads/main.zip), extract it and open **index.html** with **logic.js** in the same folder. No server, package install or API key. The demo contains invented answers and model names.

1. Pick a criterion before voting, such as factual accuracy or clarity. Choose A, B, equal quality or skip. Undo is available while the round is in progress.
2. On the final screen, inspect which model was on each side. The headline compares wins. A tie and a skipped case both give zero wins.
3. Save the results as JSON before closing or reloading the page. No votes are persisted automatically.

## Compare your own models or prompts

Select **Compare my answers** and paste JSON or open a file like [example.json](example.json). In every case, keep both answers in the same order as the names under `models`. Use different labels for two prompt versions of the same model.

```json
{
  "models": ["Original", "Revision"],
  "cases": [
    {"prompt": "What is 7 × 8?", "answers": ["56", "54"]}
  ]
}
```

A vote for “56” credits Original on either side. In the export, `number` starts at 1 in input order. `leftModel` and numeric `decision` use model indexes 0 and 1. Other decisions are `"tie"` and `"skip"`. Reports contain the model labels and vote data only. Keep a private copy of the input to interpret the case numbers later.

Limit the file to 2 MiB and 1–500 cases. Each label allows 80 UTF-16 units, a question 10,000 and each answer 30,000. Text is displayed literally. The app makes no remote requests. Avoid private data in model labels, which appear in exports.

## How to use the scores

For a fairer round, let someone else prepare the input and remove signatures. A person who edits the JSON, recognizes a writing style or inspects the browser can identify the models. This is a local preference exercise with a single evaluator. Keep the tasks representative and inspect individual disagreements before changing production settings.

To collect real responses separately, see [API429 Chat Completions](https://api429.com/en/docs/api-reference/chat-completions). Reuse identical questions and record versioned model IDs before stripping identifying details. Generating responses through a provider can cost money.

## Tests

Run `node --test` with Node.js 22 or later. The tests check both assignments, ties, skips, undo, input validation, example parity and the data included in exports.
