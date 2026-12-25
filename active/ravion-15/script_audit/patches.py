"""The v3 script changes: what to cut from each recorded voiceover and what to put in its place.

Each change anchors on words in transcripts/vNN.words.json:
  replace: from `a` to `b` (inclusive) -> `new`
  insert:  after `after`               -> `new`
  cut:     from `a` to `b`             -> nothing (no pickup needed)
build_scripts.py turns this into SCRIPTS_v3.md (for reading) and out/patch_plan.json (for the splicer).
"""

CTA = "Comment the word {k}, and we'll DM you a free Ravion Lab audit."

CHANGES = {
 'v01': [
  dict(kind='replace', a='someone in your shop', b='while they walk', new="Still counting stock by hand? Your phone can do it now.", why='Hook: 22 words, 8 s -> 10 words'),
  dict(kind='replace', a='one man pointed', b='its price live', new="One man pointed OpenAI's new GPT-6.3 Astra out of a taxi window, and it named every passing car and its price.", why="Names GPT-6.3 Astra; drops \"live\", which the demo doesn't show"),
  dict(kind='insert', after='can finally see', new="Want that in your shop? " + CTA.format(k='stock'), why='No spoken call to action before'),
 ],
 'v02': [
  dict(kind='replace', a='your machine makes', b='really listening', new="Your compressor whines for weeks before it dies. Who's listening?", why='Hook: 15 words -> 10; a physical noun up front'),
  dict(kind='replace', a='someone gave an', b='in five of them', new="Someone gave OpenAI's new GPT-6.3 Astra six recordings of broken cars. Sound only, no picture. It named the faulty part in five.", why='Names GPT-6.3 Astra on the proof'),
  dict(kind='replace', a='now something can hear it', b='it something can hear', new="Now something can hear it. " + CTA.format(k='noise'), why='Removes the doubled ending; adds the call to action'),
 ],
 'v03': [
  dict(kind='replace', a="your shop's camera", b='single minute of it', new="Your CCTV recorded 300 hours last month. Nobody watched one.", why='Hook: a number up front (one camera, 10 h a day)'),
  dict(kind='replace', a='but ai can now watch', b='it got cheap', new="But OpenAI's new GPT-6.3 Astra can watch video and hear sound together. And it got cheap.", why='Names GPT-6.3 Astra (the model behind the price drop)'),
  dict(kind='insert', after='training for everyone else', new="Just tell your staff and customers first. In many places, that's the law.", why='Privacy line: the first objection to CCTV analysis'),
  dict(kind='insert', after='report you never had', new=CTA.format(k='CCTV'), why='No spoken call to action before'),
 ],
 'v04': [
  dict(kind='replace', a='every business has', b='replace it anymore', new="Your oldest software has no export button. And someone clicks through it every single morning. You don't have to replace it.", why='Hook: 31 words, 11 s -> two short lines'),
  dict(kind='replace', a="it's on mac for now", b='picture this', new="OpenAI says it's ten times faster than before. Here's a normal morning.", why='Removes "on Mac for now" (the Windows post contradicts it)'),
  dict(kind='insert', after='how to use it', new="Just try it on a copy first, never on your live billing. " + CTA.format(k='software'), why='Risk line plus the missing call to action'),
 ],
 'v05': [
  dict(kind='replace', a='someone in your business spends', b='need a person anymore', new="Your team still types every supplier bill. Stop. Snap a photo.", why='Hook: 21 words -> 10'),
  dict(kind='replace', a='knowing what you owe was', b='dm you a link', new="Knowing what you owe was. " + CTA.format(k='bills'), why='Keyword and deliverable instead of "comment it"; starts at the pause before "Knowing"'),
 ],
 'v06': [
  dict(kind='replace', a='every message your business', b='before anyone opens it', new="Your urgent emails still wait behind the spam. Nobody sorts them first. Now AI can, before anyone opens one. Zendesk already does it.", why='Hook: 27 words -> short lines; names the source'),
  dict(kind='cut', a='right now a person reads', b='same line as the spam', why='The new hook says this; the cut saves 5 s'),
  dict(kind='replace', a='where do your messages', b='dm you a link', new=CTA.format(k='inbox'), why='Keyword and deliverable'),
 ],
 'v07': [
  dict(kind='replace', a='if you resell products', b='and disappear', new="Your suppliers send hundreds of photos. Nobody catalogs a single one. They just scroll past on WhatsApp.", why='Hook: 24 words -> two short lines'),
  dict(kind='replace', a='the new kirti range', b='in a voice note', new="The new dress range, the shoe sizes back in stock, the price change buried in a voice note.", why='"Kurti" is India-specific; whole sentence so the splice sits at a pause'),
  dict(kind='replace', a='what do your suppliers', b='dm you a link', new=CTA.format(k='catalog'), why='Keyword and deliverable'),
 ],
 'v08': [
  dict(kind='replace', a="most businesses don't lose", b='to forgetting', new="You didn't lose that lead to a rival. You forgot it.", why='Hook: speaks to the viewer (45 -> 87)'),
  dict(kind='insert', after='who went quiet', new="Harvard Business Review found that replying within an hour makes you about seven times likelier to qualify a lead.", why='The number this topic was missing (HBR, on screen already)'),
  dict(kind='replace', a='how many leads did', b='dm you a link', new=CTA.format(k='leads'), why='Keyword and deliverable'),
 ],
 'v09': [
  dict(kind='replace', a='every day your customers', b="and it's gone", new="Your sales calls already hold the answer. Then the call ends, and it's gone.", why='Hook: 28 words, 10 s -> two short lines'),
  dict(kind='insert', after='never leave your business', new="Just tell callers they're being recorded. In many places, you have to.", why='Recording-consent line'),
  dict(kind='replace', a='what do your customers', b='dm you a link', new=CTA.format(k='calls'), why='Keyword and deliverable'),
 ],
 'v10': [
  dict(kind='insert', before='most owners start', new="Your inbox has three fires in it. Which one first?", why='New hook in front; your original first line stays, so "that digging" still points at something'),
  dict(kind='replace', a='it asks before it sends', b='grow with you', new="It asks before it sends, pays or deletes anything. And your morning brief can grow with you.", why='Drops "signs" (no source)'),
  dict(kind='replace', a="what's the first thing", b='dm you a link', new=CTA.format(k='brief'), why='Keyword and deliverable'),
 ],
 'v11': [
  dict(kind='replace', a='finding new clients', b='anyone to do it', new="Finding clients is a full-time job. Nobody on your team has it.", why='Hook: 17 words -> 12, with stakes'),
  dict(kind='insert', after='sent by you', new="Just follow the email rules: an easy opt-out, and a few a day, not hundreds.", why='Cold-email law and deliverability line'),
  dict(kind='replace', a='who would you love', b='dm you a link', new=CTA.format(k='clients'), why='Keyword and deliverable'),
 ],
 'v12': [
  dict(kind='replace', a='every time your price', b='rest alone', new="Your menu price changed. Don't pay a designer to redo it. AI can now edit just that part and leave the rest alone.", why='Hook: 25 words, 9 s -> short lines'),
  dict(kind='replace', a="google's new image model", b='into layers', new="Google's new Nano Banana 3 splits a picture into layers.", why='Names the model'),
  dict(kind='replace', a='what design do you', b='dm you a link', new=CTA.format(k='design'), why='Keyword and deliverable'),
 ],
 'v13': [
  dict(kind='replace', a='some companies are', b='better tools', new="The top 10% of companies use AI 8 times more. Not by buying more.", why='Hook: the number up front'),
  dict(kind='replace', a="openai's own data shows", b='got wider', new="That's OpenAI's own data. Between May and November, the gap between the top 10% and typical companies grew from about five times to eight.", why='Accurate framing: typical firms, 4.9x to 8.1x'),
  dict(kind='replace', a='book a free', b='find yours', new=CTA.format(k='leak') + " One session, and we'll find yours.", why="Keyword, plus what the audit is (one session, the site's \"Trace\")"),
 ],
 'v14': [
  dict(kind='replace', a='ai can now work', b='needs a manager', new="You can leave AI working overnight now. But it still needs a manager.", why='Hook speaks to the viewer (19 -> 63)'),
  dict(kind='replace', a='what done looks like', b='never checked', new="What done looks like. What it's allowed to touch. And when it has to stop and ask you. Get that wrong, and you get surprises. In one test, OpenAI's GPT-6.3 Astra marked a job complete, then admitted in the same reply that part of it was never checked.", why='Splits the 17 s run-on; names GPT-6.3 Astra; "a mess" overstated it'),
  dict(kind='replace', a='a free ravianlab audit', b='for your business', new=CTA.format(k='manager') + " We'll map it out for your business.", why='Keyword and deliverable'),
 ],
 'v15': [
  dict(kind='replace', a='the same job can cost', b='always better', new="Same job, your AI bill: $3 on one model, $40 on another. And the expensive one isn't always better.", why='Hook: about you, with the numbers first'),
  dict(kind='replace', a='in one test the same coding', b='almost $40 on another', new="In one coding test, OpenAI's GPT-6.2 Sol cost about $3 a run. GPT-6 Astra cost almost $40, and scored lower.", why='Names the models in the Vals test (Sol 79.5%, Astra 77.5%)'),
  dict(kind='replace', a='book a free raveonlab', b='should be paying', new=CTA.format(k='cost') + " We'll show you what you should be paying.", why='Keyword and deliverable'),
 ],
}

# shown in the MD, not recorded: things that need a real Lab test or the user's decision first
LATER = {
 'all': 'Lab line: add one honest "we tried it" sentence per video once Ravion has run the test (for example "We ran 40 of our own bills through it. It misread two."). Never invent one.',
 'v05': 'Optional: name the model (MiniCPM-OCR). Left out: hard for the voice to say.',
 'v07': 'Open question: how photos get out of WhatsApp groups (forward to one number, Business API). The script assumes it just works.',
 'v08': 'Optional: home loans and property narrow the audience to brokers and agents.',
 'v15': '"Around a tenth of the price" holds for some open models, not on average. Kept, because "around" hedges it.',
}
