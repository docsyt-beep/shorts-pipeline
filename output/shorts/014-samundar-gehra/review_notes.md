# Review notes — 014-samundar-gehra

## Round 1 (build run 49700369544)
- qc.json: passed. Voice match 0.78–0.91 (lowest: closing line 0.78). Length 40.7 s, loudness -13.7 LUFS.
- Hook: line 1 is an open loop ("sabse gehri jagah par kya mila?"); scene 0 opens on a sub plunging into the trench with a depth counter. Re-hook in scene 4, payoff (plastic bag) in scene 7, 2 numbered choices at the end.
- Facts: every claim backed in sources (Oceanography 2021, NOAA, Britannica, NHM, National Geographic / Guinness).
- Visual check (separate reviewer sub-agent) found:
  - Scene 0: title touched the "SID EXPLAINS" label; counter still read 10 KM; "?" tiny. Fixed: title moved down, counter reaches 11 KM in 1.2 s, bigger "?".
  - Scene 2: no visible "2 KM" gap label; 11 KM title off-centre. Fixed: "2 KM PAANI ↑" pill + arrow appear earlier, title centred.
  - Scene 3: pill ran into Sid; trench too dark. Fixed: shorter pill, lighter overlay, Sid stays in "think".
  - Scene 5: counter still climbing (909x) when "1000" is spoken. Fixed: reaches 1000x+ in the first second.
  - Scene 7: "~11 KM" badge text small. Fixed: replaced with a readable pill.
  - Scene 8 (minor): 3-line caption ends near y 1610 (same caption layout as earlier Shorts); left as is.
- Re-render with the same voice (rerender touched).
