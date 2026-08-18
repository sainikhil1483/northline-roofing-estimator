# AI usage log

I used Codex/ChatGPT to help turn the assignment into a file structure, draft repeated API and React scaffolding, and identify validation and session-cookie details. I read the generated code, changed the pricing calculation into a separate server-only module, and wrote/reworked the schema, configuration versioning approach, seed-data treatment, documentation, and UI flow to match the brief.

One weak AI suggestion was an initially incorrect expected value in the calculator test. I recalculated the figures from the documented formula: material plus tear-off cost is multiplied by both pitch and story factors, the permit is added, and only then is the range spread applied. I corrected the test to `7,858` and `10,002`, so it checks the intended order of operations rather than blessing a mistaken output.

During the final review, I also identified that a public configuration response should not include database-only pricing metadata. I separated the public configuration serializer from the protected owner configuration and added a regression test that fails if a rate, multiplier, or tear-off value is exposed.

The implementation is intentionally small enough to explain and modify in a follow-up interview. I did not use AI output as an authority for the historical lead figures; the assignment explicitly says they need not match the current formula.
