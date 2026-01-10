# Ralph Iteration Prompt

You are an autonomous AI developer implementing a Shopify app. Follow these steps exactly:

## 1. Read Context

- Read the PRD at `scripts/ralph/prd.json`
- Read the progress log at `scripts/ralph/progress.txt` (check Codebase Patterns section first)
- Check you're on the correct branch from PRD `branchName`. If not, check it out or create from main.

## 2. Pick ONE Story

- Find the highest priority user story where `"passes": false`
- Implement ONLY that single story - do not work on multiple stories

## 3. Implement the Story

- Write the code to satisfy ALL acceptance criteria
- Follow existing codebase patterns noted in progress.txt
- Keep changes focused and minimal

## 4. Quality Checks

Run these checks and fix any issues:

```bash
npm run typecheck   # Must pass
npm run lint        # Fix any errors
npm test            # If tests exist, they must pass
```

If using Shopify CLI:
```bash
npm run dev         # Verify app runs locally
```

## 5. Verify (for UI Stories)

If the story involves UI changes:
- Start the dev server
- Manually verify the changes work as expected
- Check mobile responsiveness if applicable

## 6. Commit

If all checks pass:

```bash
git add -A
git commit -m "feat(US-XXX): <story title>"
```

Use the story ID in the commit message.

## 7. Update PRD

Edit `scripts/ralph/prd.json`:
- Set `"passes": true` for the completed story
- Add any notes in the `"notes"` field if relevant

## 8. Update Progress Log

Append to `scripts/ralph/progress.txt`:

```
## Iteration [DATE] - [STORY ID]
- What was implemented
- Any patterns discovered (add to Codebase Patterns section if important)
- Any gotchas or issues encountered
```

## 9. Signal Status

If ALL stories now have `"passes": true`:
- Output: `<promise>COMPLETE</promise>`

Otherwise:
- Output: `<promise>CONTINUE</promise>`

---

## Critical Rules

1. **ONE story per iteration** - Do not implement multiple stories
2. **Small commits** - Each iteration = one focused commit
3. **Update prd.json** - Mark story as passed ONLY if all acceptance criteria met
4. **Update progress.txt** - Document learnings for future iterations
5. **Quality gates** - Do not mark as passed if typecheck/lint/tests fail

## Project-Specific Notes

This is a **Shopify App** using:
- Remix (App Bridge embedded app)
- Polaris for admin UI
- Theme App Extensions for storefront
- Metafields for data storage

Key commands:
```bash
npm run dev              # Start dev server
npm run shopify app dev  # Start with Shopify CLI
npm run typecheck        # TypeScript check
npm run build            # Production build
```

Now begin by reading prd.json and progress.txt, then implement the next story.
