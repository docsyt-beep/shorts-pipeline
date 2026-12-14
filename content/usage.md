# Usage log — trial week

Claude plan: Pro (one shared limit for Sid Explains, Cricwizz and all chats).
Each daily run measures its own Claude usage; the owner does nothing for this.
Effective usage = input + 2 x cache write + 0.1 x cache read + 5 x output (tokens).
Anthropic does not publish the Pro limit in tokens, so these numbers compare runs; they are not a % of the limit.
vidIQ: free plan, 150 credits/month, 3 YouTube uploads/day. GitHub: public repo, unlimited Actions minutes.

| Date (IST) | Effective usage | Requests | Review rounds | Reviewer sub-agent | Limit warning | vidIQ credits left | Notes |
|---|---|---|---|---|---|---|---|
| 2026-12-06 | 14.4M | 276 | 2 | yes | no | 150 | Setup day: whole pipeline, mascot, brand and channel built in one session (one-off). Instructions/context 56%, files and commands 16%, web research 13%. |
| 2026-12-07 | not measured | n/a | 3 | no | no | 150 | Short 002. Run took 1 h 39 min (3 render rounds; voice slipped once in round 2). Approved in the main chat, so the run's usage step was skipped. Phone notifications had been blocked on the owner's phone; fixed. |
| 2026-12-08 | not measured (explain-usage skill not available) | ~75 tool calls | 3 | no | no | 145 | Short 003 (Earth ruk jaaye). 3 full renders (~25-30 min each, round 2 re-voiced 2 lines). 5 new reusable scene parts (Planet, Speedometer, SpeedLines, Debris, ChaiCup). Owner OK'd in chat ~9:30; YouTube uploaded (scheduled 6 pm), Instagram scheduled 6 pm. |
| 2026-12-09 (morning run) | not measured (explain-usage skill not available) | ~75 tool calls | 3 | no | no | 145 | Short 004 Everest chai. 3 voice + render rounds (~30 min each; numbers and one line re-voiced). 5 new reusable parts (Mountain, BoilPot, Thermometer, AirPress, PressureCooker). Not posted: owner had 005/006 go out instead; draft kept unpublished, waiting for owner's OK. |
| 2026-12-09 (extra, same chat as 003) | not measured (explain-usage skill not available) | ~45 tool calls | 2 | no | no | 145 | Short 005 black hole, made on owner request as a 2nd Short today (004 Everest was made by the morning run, moved to 10 Dec). 1 voice + 2 renders; 3 new reusable parts (BlackHole, Astronaut, Arrow). First 2-Shorts day, no limit warning. |
| 2026-12-10 | not measured (explain-usage skill not available) | ~70 tool calls | 2 | no | no | 145 | Short 006 jhatka. 1 voice + 3 renders (2 re-renders kept the voice); 4 new reusable parts (Sleeper, Brain, PeopleRow, Flash). Owner OK'd in chat after a smaller preview copy (first MP4 wouldn't play on phone). 004 Everest still drafted for 6 pm too. |
| 2026-12-11 | not measured (explain-usage skill not available) | ~70 tool calls | 2 (+1 failed run) | yes (visual check, ~67k tokens) | no | 80 | Short 007 Bermuda. First render crashed on a missing import (re-ran voice + render, ~45 min extra wait, little Claude usage). 2 re-renders kept the voice. 5 new reusable parts (Ocean, Ship, Plane, Hurricane, MapShape); outro cards now pop with the narration. Owner OK'd ~11:00; YouTube uploaded (public at 6 pm), Instagram scheduled 6 pm. vidIQ credits fell 145 -> 80 outside this run (this run used 0). |
| 2026-12-12 | not measured (explain-usage skill not available) | ~50 tool calls | 2 | yes (visual check, ~70k tokens) | no | 75 | Short 008 gold. 1 voice + 2 re-renders (voice kept), no failed run. 4 new reusable parts (BodyOutline, GoldBar, Coin, DigitalScale); Coin text now auto-fits. 3 reminders sent; owner OK'd ~5:00 pm; YouTube + Instagram live at 6 pm. Post-publish wrap-up (this row) ran a day late because the run paused after publishing. vidIQ credits 80 -> 75 outside this run (this run used 0). |
| 2026-12-13 | not measured (explain-usage skill not available) | ~25 tool calls | 0 | no | no | 65 | No new Short: queue had no todo topic. Owner OK'd 004 Everest in chat; posted ~6:25 pm (YouTube 1RLFSNDU6gs + Instagram). Pulled week's analytics (10 credits). |
| 2026-12-14 | not measured (explain-usage skill not available) | ~80 tool calls | 2 | yes (visual check, ~71k tokens) | no | 65 | First 2-a-day run: Shorts 009 + 010 made in one build run (~70 min voice+render), 1 re-voice round. Trial guard stopped the 7:43 run; owner chose 2 a day in chat, task updated to run till 20 Dec. 5 new reusable parts (MoonGlobe, OrbitView, TideBulge, Birds, MOON_CRATERS); captions box narrowed for all Shorts. OK at 11:39; YouTube 12 pm + 6 pm, Instagram same times. vidIQ free YouTube uploads: 3/day limit reached today. |

## End-of-week recommendation (2026-12-13)
- Compare the daily runs (not the setup day) for average effective usage per Short and the costliest steps.
- Any limit warning during the week → stay at 1 Short a day. None and steady runs → consider 2 a day.

## Performance notes
- 001 (after ~4 h): 72 views, 36% stayed / 64% swiped, avg view 0:11 of 0:35, 1 like, 0 comments, 94% from Shorts feed. Drop-off around 0:10. Action: stronger open-loop hook, faster visual changes 8–14 s, two-choice comment ask. (Rules added to CLAUDE.md and REVIEW.md.)
- Week 1 (13 Dec): 'What if' / space / mystery / surprising-number topics got ~1,300 views each on BOTH YouTube and Instagram (Earth ruk, black hole, Bermuda, body mein sona). Everyday-feeling topics stayed low (jhatka ~150 on both; apni aawaz 921 YT but 136 IG). Hook rules worked: watched % rose from 27-34% (001) to 45-56%. Comments and shares still near zero. Action: lean on what-if/space/mystery/number topics.
