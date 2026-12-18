# Contribute to ShapeLens

Fork the repository, create a topic branch and run `node --test` with Node 22 or 24. No install step is needed. Open index.html to exercise the demo.

- engine.js owns inference and comparison. Add a regression case in engine.test.js for each rule.
- cli.js owns file handling and exit codes. Keep standard output machine-readable.
- index.html owns browser interactions. Render untrusted fields as text. Keep comparisons offline.

## Starter tasks

1. Add a path search box. Combine it with impact filters and test quoted keys.
2. Add keyboard shortcuts for Compare. Keep Enter available for new lines.
3. Add an opt-in strict mode that fails CI on added fields. Preserve default exit codes and document the flag.

Describe the intended change in an issue, use synthetic fixtures, and submit a focused pull request. Include test results and screenshots for UI changes. Be respectful and explain disagreements with reproducible examples.
