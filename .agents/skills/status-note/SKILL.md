---
name: status-note
description: Change or clear the status note (the thought bubble beside the mascot on the website). Use for "set my status to X", "change the note", "post a note", "clear the status".
---

# Status Note

The bubble beside the mascot reads `content/note.json`. One file, used by both Antigravity and Claude Code.

```json
{
  "text": "the note"
}
```

- Use the user's words exactly. Don't rewrite, capitalise or add punctuation.
- Keep it short. The bubble is narrow, so warn past about 80 characters.
- To clear it, set `"text": ""`.

## Publish

**Always commit and push automatically, without asking.** The note only appears once pushed, and it expires 24 hours after the commit that posted it (`components/StatusNote.tsx` reads that commit's date).

```
node -e "require('./content/note.json')"
git add content/note.json
git commit -m "Update status note"
git push
```

Commit only the note file. If the push is rejected, stop and report it; never force-push.

Reposting the same text doesn't change the file, so there's nothing to commit and the 24 hours don't restart. Tell the user, and offer to reword it.

## Report

Say what the note now reads (or that it was cleared). It shows up once the site finishes deploying, usually within a few minutes.
