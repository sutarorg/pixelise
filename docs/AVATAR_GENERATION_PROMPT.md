# Avatar generation prompt (run after Prompt 4)

> The 50 avatar images were generated once (30 Nov 2026), then **deleted on purpose** because they pushed the
> workspace past its storage limit. The personas, IDs and pipeline are unchanged. Paste the prompt below into any AI
> agent that has an image-generation tool and access to this repo.

---

## Prompt to give the agent

```text
Generate the 50 Pixelise AI creator portraits for this repo.

SOURCE OF TRUTH: src/content/creators.json (50 personas, IDs IND_CREATOR_001–050). Never renumber, rename or add
personas. For each creator use: ageAppearance, presentation, visualDescription, styling, personality, setting.

RULES
- Fictional adults only (21+ in appearance). No children anywhere in frame (Parenting & Family = adult alone; toys/crib
  only as background props). No celebrities, real people or look-alikes.
- One person per image, one image per generation call. Never a grid or collage.
- Vertical 9:16, head to mid-torso centred with generous headroom (must survive 9:16 and 4:5 crops).
- No text, letters, signage, logos, brand marks or watermarks; props unbranded.
- Every face clearly distinct from the other 49.
- Generate at most 10 images per turn. Failed calls count toward the limit. After each batch of 10, stop and wait
  for the user to type CONTINUE.

PER-IMAGE PROMPT TEMPLATE (fill from creators.json)
"Photorealistic vertical 9:16 portrait photo of a single fictional adult {visualDescription} who appears about
{age} years old, wearing {styling}. {personality} expression, looking at the camera like a smartphone UGC
{category} creator. Head to mid-torso centred with generous headroom and space on all sides (crop-safe for 9:16
and 4:5). Setting: {setting}, softly blurred. Authentic smartphone photo, natural light, realistic skin texture.
No text, no logos, no watermark, one person only."

SAVE each original as: assets/avatars/originals/IND_CREATOR_0XX.png   (git-ignored)

AFTER EACH BATCH
1. node scripts/avatars.mjs process   → public/media/avatars/<ID>.webp (600×1067) + assets/avatars/start/<ID>.jpg (720×1280)
                                        (centre-crops any aspect to 9:16; needs ImageMagick `convert`)
2. node scripts/avatars.mjs check     → must print "avatar manifest consistent"
3. Review a contact sheet: distinct faces, adults, centred, no text/logos. Regenerate any that fail.
4. npm test (must pass), commit, then print exactly:
   "AVATAR BATCH N/5 COMPLETE — X of 50 saved. Type CONTINUE to generate the next 10."
   Use the true count. If an image failed, say so and carry it into the next batch.

Do not edit UI code. The site switches from "Portrait pending" cards to portraits automatically, based on files on disk.
When all 50 are generated, update docs/QA_PROMPT_1.md (append) and docs/CONTENT_AND_ASSET_MANIFEST.md.
```

---

## Notes for the agent / owner
- **Storage:** originals are about 3 MB each (≈160 MB for 50) and are git-ignored. Once `process` has run, delete
  them (`rm assets/avatars/originals/*.png`) to stay under the workspace size cap. Only the WebP previews (≈2.7 MB
  total) and JPEG starting frames (≈11 MB total) are needed. From Prompt 3, starting frames are uploaded to private R2.
  At that point they can also be removed from git.
- **Order:** 5 per category, in this order: Beauty & Skincare, Fashion & Lifestyle, Technology & Gadgets, Fitness &
  Wellness, Food & Beverages, Home & Kitchen, Parenting & Family, Education & Career, Travel & Experiences,
  General Products & Shopping.
- **Behaviour the first run proved:**
  - The `-crop 9:16` step works on 941×1672 and 1024×1536 originals.
  - The homepage grid becomes 7×2 once 14 or more portraits exist.
  - The feature card shows faces once 3 or more exist.
- Keep `testedLanguages` empty until each language is verified end-to-end with the video model.
