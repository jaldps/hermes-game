// THE RED THREAD, second reel: who saw what, what it costs to keep it quiet, beautiful unnecessary things,
// premium work, and the long way round to a sixth ending. Pure data, same formats as script.js. English, ASCII.
//
// Flags of this file (see docs/BRAWL_GIRLS_STORY.md):
//   affair_<id>   true while a romance outside the main three goes on (counted by the engine in `romances`)
//   hush_<id>     "money" | "favour" | "love" | "truth" | "told" | "none": how a witness was dealt with
//   job_w_<id>    true: that person's favour job is open
//   drift         0..n: how much she lets the question "are we something?" hang in the air (it only grows)
//   morn_<id>     true: there has been a morning with two coffee cups
//   cand_<id>     true: one of the names on the napkin (set in who_napkin)
//   expecting_unknown  true: she is expecting, and nobody knows whose it is

export const CAST2 = {
  dario: { n: "Dario", kind: "guest", sex: "m", look: 11, role: "trumpet player, arrives and leaves" },
  anselm: { n: "Anselm Roth", kind: "guest", sex: "m", look: 15, role: "jeweller, married to his shop" },
  paloma: { n: "Paloma Serrat", kind: "guest", sex: "f", look: 14, role: "owner of a yacht and of a weak stomach" },
};

export const SCENES2 = {
  // ================================================================ THE LONG WAY ROUND: the path to the sixth ending
  // ---------------------------------------------------------------- chapter 1
  who_trumpet: { set: "bar", time: "night", beats: [
    ["put", "dario", "seatB", "sit_lean"], ["put", "gus", "backR", "idle"], ["put", "me", "mid", "idle"], ["cam", "wide"], ["music", "bar"],
    ["narr", "Ten minutes later. The band is packing up. The band is Dario, a trumpet, and a drummer who has gone home."],
    ["say", "dario", "Eleven Fridays I've played you off that plank. I'm running out of exits."],
    ["say", "me", "You could try playing me on.", "flirt"],
    ["walk", "dario", "right"], ["say", "dario", "I did. You were already leaving. You're always half a bar early.", "laugh"],
    ["say", "gus", "Those two are like cat and mouse! In the sense that they're both in my kitchen!"], ["exit", "gus", "offR"],
    ["cam", "close", "dario"], ["think", "He tastes of mint and brass. I know because of the ninth Friday. And the tenth."],
    ["say", "dario", "So. Are we something? I've only got the one question. I keep it oiled.", "shy"],
    ["choice", [
      { t: "We're Fridays.", fx: { drift: 1, affair_dario: true, charm: 1 }, beats: [["do", "me", "flirt"], ["say", "dario", "Fridays. There are fifty-two of those. I've had worse contracts.", "nod"]] },
      { t: "Ask me on a day I'm not leaving", fx: { drift: 1, affair_dario: true }, beats: [["say", "dario", "Which day's that?"], ["say", "me", "We'll find out.", "look_back"], ["think", "I heard myself say it. It sounded like somebody I was going to be for a while."]] },
      { t: "We're friends. With a very good band.", fx: { friend_dario: 2, dario_friend: true }, beats: [["say", "dario", "Friends. In E flat. I can live in that.", "nod"], ["do", "me", "cheek_kiss", "dario"]] },
    ]],
    ["say", "dario", "I've left my toothbrush in the staff bathroom. It's not a declaration. I forget things where I'm happy."],
    ["exit", "dario", "offR"], ["do", "me", "laugh"], ["cam", "close", "me"], ["think", "Gus will charge it rent."],
  ] },

  who_calendar: { set: "home", time: "night", beats: [
    ["put", "mum", "right", "idle"], ["put", "me", "mid", "idle"], ["cam", "two", "mum"], ["music", "soft"],
    ["say", "mum", "And this. The butcher's calendar. Write things down, love. In ink.", "point"],
    ["say", "me", "There's a ham on every month.", "laugh"], ["say", "mum", "April's a chop."],
    ["say", "mum", "I never kept one at your age. I got you, and a very approximate idea of when."],
    ["do", "me", "surprise"], ["say", "me", "Approximate?"],
    ["say", "mum", "Spring-ish. Don't pull that face. You were on time. I was the one who was vague.", "shrug"],
    ["cam", "close", "me"], ["choice", [
      { t: "Ink. Every day. I promise.", fx: { calendar: "ink", rep: 1 }, beats: [["do", "me", "nod"], ["say", "mum", "You said that about piano.", "laugh"]] },
      { t: "I'll write 'dentist' for anything nice", fx: { calendar: "dentist", drift: 1, charm: 1 }, beats: [["do", "me", "flirt"], ["say", "mum", "Then they'll think you've terrible teeth. ...I put 'choir'. Your gran was so proud.", "laugh"]] },
      { t: "Calendars are for people who stay", fx: { calendar: "blank", drift: 1, run: 1 }, beats: [["do", "me", "shrug"], ["say", "mum", "No, love. They're for people who'll be asked questions later."]] },
    ]],
    ["do", "mum", "hug", "me"], ["think", "She pinned it behind the door, where I'd see it last. She knows where I look."],
  ] },

  who_bakery: { set: "street", time: "night", beats: [
    ["put", "dario", "seatA", "sit_lean"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["narr", "Four in the morning. The show is over, the bakery is not. Somebody is playing very softly at a bus stop."],
    ["say", "me", "You came all the way into the city?", "surprise"], ["if", { dario_friend: true }, [["say", "dario", "Friends are allowed to play at bus stops. I looked it up."]]],
    ["say", "dario", "The party upstairs needed a trumpet. They don't know it yet. I've been asked to leave twice."],
    ["walk", "dario", "right"], ["cam", "two", "dario"], ["say", "dario", "I heard you got to the end of a runway and stayed for the applause."],
    ["say", "me", "I left a second early.", "shy"], ["say", "dario", "Good. I'd have worried."],
    ["choice", [
      { t: "Stay up till the sun does. Then breakfast.", fx: { affair_dario: true, dario_friend: false, morn_dario: true, drift: 1, energy: -10, wild: 1 }, beats: [
        ["do", "me", "kiss", "dario"], ["fx", "hearts"], ["cam", "orbit", "me"], ["fx", "fade"],
        ["narr", "Later. The same bakery, a good deal more sun. Two coffee cups, one spoon."],
        ["walk", "dario", "seatA"], ["do", "dario", "sit_lean"], ["say", "dario", "You're humming my exit. You don't know you're doing it."],
        ["cam", "close", "me"], ["think", "Two cups. I liked how they looked. I didn't say so. I said the coffee was good."]] },
      { t: "One kiss for the debut. Then my own bed.", fx: { affair_dario: true, dario_friend: false, charm: 1 }, beats: [["do", "me", "kiss", "dario"], ["fx", "hearts"], ["say", "dario", "That's a chord, not a song. I'll wait for the rest.", "shy"], ["exit", "me", "offR"]] },
      { t: "Walk me home. Play the whole way.", fx: { friend_dario: 2, inf: 1 }, beats: [["do", "me", "link_arms", "dario"], ["fx", "phones"], ["think", "Eleven windows opened. Nobody complained. One old man asked for a waltz, and got it."]] },
    ]],
    ["fx", "fade"],
  ] },

  // ---------------------------------------------------------------- chapter 2
  who_brush: { set: "loft", time: "night", beats: [
    ["put", "yuna", "left", "think"], ["put", "me", "mid", "idle"], ["enter", "lola", "right", "offR"], ["cam", "wide"], ["music", "soft"],
    ["say", "lola", "I forgot my hairspray. What are you two staring at? Is it a mouse? Is it a DEAD mouse?"],
    ["say", "yuna", "There are five toothbrushes in the glass. Two of us live here.", "point"],
    ["say", "me", "The green one's Dario's.", "shrug"], ["say", "lola", "And the yellow?"], ["say", "me", "Also Dario's. He forgets that he's forgotten one."],
    ["say", "yuna", "The blue one says 'Property of the Grand Hotel'.", "surprise"],
    ["say", "lola", "Santa Rita. You're not dating, you're stocking a chemist's.", "laugh"], ["cam", "close", "me"],
    ["choice", [
      { t: "Leave them. I like a full glass.", fx: { brushes: "kept", drift: 1 }, beats: [["do", "me", "proud"], ["say", "yuna", "Can I have the hotel one? For guests?"], ["say", "me", "It IS a guest."]] },
      { t: "Label them. We're not animals.", fx: { brushes: "labels", friend_yuna: 1 }, beats: [["do", "me", "write"], ["say", "yuna", "'T, for trumpet.' 'T, for the other trumpet.' That's really clear.", "nod"]] },
      { t: "One each. The rest go in the bin.", fx: { brushes: "thrown", rep: 1 }, beats: [["say", "lola", "Look at her. A housewife. I'm going to be sick.", "laugh"]] },
    ]],
    ["cam", "two", "lola"], ["say", "lola", "One day there'll be a tiny one in that glass, and you won't know who to ring.", "point"],
    ["do", "me", "surprise"], ["say", "me", "LOLA!"], ["say", "lola", "I'm only saying! My aunt said it to my cousin. He's seven now. He's lovely.", "shrug"],
    ["think", "She touched the wood of the door frame. Then I did. It was painted metal."],
  ] },

  who_pavement: { set: "street", time: "night", beats: [
    ["put", "dario", "right", "idle"], ["enter", "me", "mid", "offL"], ["cam", "two", "dario"], ["music", "sad"], ["fx", "rain"],
    ["narr", "Two streets further on, under the only awning that is still open."],
    ["say", "dario", "Six weeks on a cruise ship. Nine hundred pensioners and one waltz. I sail at six."],
    ["say", "me", "You'll be sick. You were sick on the ferry.", "laugh"], ["say", "dario", "Artistically."], ["wait", 0.8],
    ["say", "dario", "Are we something? I can ask it quickly. The meter's running, that's my taxi."], ["cam", "close", "me"],
    ["choice", [
      { t: "Don't ask me that on a pavement", fx: { drift: 1, dario_away: true }, beats: [["do", "me", "look_back"], ["say", "dario", "Name a surface. I'll ask on any surface."], ["say", "me", "Six weeks. Bring me back a surface.", "flirt"]] },
      { t: "Yes. I think so. Yes.", fx: { dario_yes: true, dario_away: true, rep: 1 }, beats: [["do", "dario", "surprise"], ["say", "dario", "Nobody's ever ANSWERED. I haven't got a second question!"], ["do", "me", "kiss", "dario"], ["fx", "hearts"]] },
      { t: "No. Go and play them their waltz.", fx: { affair_dario: false, dario_friend: true, friend_dario: 1 }, beats: [["wait", 1], ["say", "dario", "That's a clean note. I can respect a clean note.", "nod"], ["do", "me", "hug", "dario"]] },
    ]],
    ["say", "dario", "Mind my mouthpiece. I've left it in your coat. On purpose, this time."], ["exit", "dario", "offR"],
    ["think", "He always leaves something behind. I used to think that was carelessness."],
  ] },

  // ---------------------------------------------------------------- chapter 3
  who_pier: { set: "beach", time: "night", beats: [
    ["put", "leo", "right", "proud"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["narr", "The last train has gone. Leo has a boat. He says it as if it were an advantage."],
    ["say", "leo", "She's called Second Edition. She was cheaper than parking."], ["say", "me", "She's got a hole in her.", "point"],
    ["say", "leo", "She has several. They talk to each other. If we both bail, we'll have an hour and a half."], ["do", "me", "laugh"],
    ["cam", "two", "leo"], ["say", "leo", "I'm a grown man with a bucket, {name}. I've never felt so well dressed.", "shy"],
    ["choice", [
      { t: "Bail with him till the sun comes up", fx: { love_leo: 1, morn_leo: true, drift: 1, energy: -15, wild: 1 }, beats: [
        ["do", "me", "kiss", "leo"], ["fx", "hearts"], ["cam", "orbit", "me"], ["fx", "fade"],
        ["narr", "Seven o'clock. The boat has sunk, politely, in half a metre of water. Two paper cups on the pier."],
        ["walk", "leo", "seatA"], ["do", "leo", "sit_lean"], ["say", "leo", "I ordered you the one with the sugar. I noticed the sugar on Tuesday."],
        ["cam", "close", "me"], ["think", "Two cups. That's a different set of two cups. I ought to write that down somewhere."]] },
      { t: "Kiss him, and walk to the night bus", fx: { love_leo: 1, charm: 1 }, beats: [["do", "me", "cheek_kiss", "leo"], ["fx", "hearts"], ["say", "leo", "She leaves before the end. I'm told it's a style.", "flirt"], ["exit", "me", "offL"]] },
      { t: "Photograph the boat. Not him. The boat.", fx: { mag: 1, friend_ruby: 1 }, beats: [["do", "me", "camera"], ["fx", "flash"], ["say", "leo", "Ruby will want it for page nine. 'Publisher, taking on water.'", "laugh"]] },
    ]],
    ["fx", "fade"],
  ] },

  who_dentist: { set: "loft", time: "night", beats: [
    ["put", "vesna", "left", "crossed"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "tense"],
    ["say", "me", "Vesna! How did you get in?", "surprise"], ["say", "vesna", "Yuna let me in and fell asleep. I came about Thursday. I have read your wall instead."],
    ["if", { calendar: "ink" }, [["say", "vesna", "You have written it all down. In ink. With initials. That is not a calendar. That is evidence.", "point"]],
      [["if", { calendar: "dentist" }, [["say", "vesna", "Nine dentists in one month. You have the healthiest teeth in Europe.", "point"]], [["say", "vesna", "There is a ham, and thirty empty squares. In March you did not exist.", "point"]]]]],
    ["do", "me", "shy"], ["say", "me", "It's private."], ["say", "vesna", "It is behind a door. That is not the same thing."],
    ["cam", "close", "vesna"], ["say", "vesna", "I had a feeling about a Tuesday once. I was sure. I was wrong by a fortnight. Dates are kinder."],
    ["choice", [
      { t: "Then you keep count. You're better at it.", fx: { vesna_counts: true, friend_vesna: 1, drift: 1 }, beats: [["wait", 0.8], ["say", "vesna", "I have already started. I use a green pen for the trumpet.", "write"]] },
      { t: "I like not knowing what day it is", fx: { drift: 1, wild: 1 }, beats: [["do", "me", "shrug"], ["say", "vesna", "It is Wednesday. It is always SOMETHING, {name}.", "shake_head"]] },
      { t: "Give me the pen. You're right.", fx: { calendar: "ink", rep: 1, friend_vesna: 1 }, beats: [["do", "me", "write"], ["think", "It took me an hour. I'd had a much busier spring than I remembered."]] },
    ]],
    ["say", "vesna", "One day you will need one date. Only one. And you will come to me.", "nod"], ["exit", "vesna", "offL"],
    ["think", "She took a photograph of the ham on her way out."],
  ] },

  // ---------------------------------------------------------------- chapter 4
  who_doors: { set: "loft", time: "day", beats: [
    ["put", "mateo", "left", "think"], ["put", "me", "mid", "idle"], ["cam", "two", "mateo"], ["music", "soft"],
    ["say", "mateo", "I've come about the shelf."], ["think", "There is no shelf. There has never been a shelf."],
    ["fx", "shake"], ["enter", "leo", "right", "offR"], ["cam", "wide"], ["say", "leo", "I've come about the cover.", "wave"],
    ["think", "There is no cover until May. He's carrying tulips."], ["do", "mateo", "crossed"], ["wait", 0.8],
    ["fx", "shake"], ["enter", "dario", "backR", "offR"], ["music", "tense"], ["say", "dario", "I'm back! I've come about the toothbrush!", "cheers"],
    ["think", "At least somebody's telling the truth."],
    ["if", { brushes: "labels" }, [["say", "mateo", "'T, for trumpet.' ...I did wonder.", "think"]]], ["if", { brushes: "thrown" }, [["think", "It went in the bin in spring. I'll have to buy him one just like it, and wear it in."]]], ["cam", "close", "me"],
    ["choice", [
      { t: "Gentlemen. My joiner, my editor, my dentist.", fx: { drift: 1, doors: "joke", charm: 1, heat: 6 }, beats: [["do", "me", "proud"], ["say", "leo", "Which of us is the dentist?", "think"], ["say", "dario", "I'll be the dentist. I've got the brush."], ["say", "mateo", "She said she had a lot of appointments.", "shy"]] },
      { t: "Everybody out. By different doors.", fx: { drift: 1, doors: "exits", energy: -10, walk: 1, heat: 4 }, beats: [["do", "me", "point"], ["exit", "mateo", "offL"], ["exit", "leo", "offR"], ["say", "dario", "We've only got two doors."], ["say", "me", "We've got a fire escape."], ["fx", "shake"], ["exit", "dario", "offR"], ["think", "Three exits in nineteen seconds. I've been in shows with worse choreography."]] },
      { t: "I'm seeing all three of you. There. Said.", if: { love_mateo: ">=1", love_leo: ">=1" }, fx: { drift: 1, doors: "said", rep: 4, heat: -20 }, beats: [["do", "me", "crossed"], ["wait", 1], ["say", "leo", "I'm rather flattered to be a third of anything.", "nod"], ["say", "mateo", "Right. ...So nobody actually wants a shelf.", "shrug"], ["say", "dario", "That's still not an answer. But it's a chord.", "applaud"]] },
    ]],
    ["fx", "fade"],
  ] },

  who_cups_mateo: { set: "backstage", time: "morning", beats: [
    ["put", "mateo", "right", "idle"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["narr", "Mateo has a job, a key to the theatre, and nowhere to live. He sleeps in the set of a play about a lighthouse."],
    ["set", { morn_mateo: true }],
    ["say", "mateo", "Two coffees. That one's got the crack. I've turned the crack to my side."],
    ["say", "me", "Your lighthouse has a bed in it.", "laugh"], ["say", "mateo", "It's nailed down. Everything here's nailed down except the lighthouse.", "shy"],
    ["cam", "close", "mateo"], ["say", "mateo", "I was thinking of the word 'us'. I'm only thinking of it. I haven't cut anything."],
    ["choice", [
      { t: "Say it. Out loud. 'Us.'", fx: { love_mateo: 2, rep: 1, said_us: true }, beats: [["do", "me", "hold_hands", "mateo"], ["fx", "hearts"], ["say", "mateo", "Us. ...It's got good joints, that word."]] },
      { t: "Swap the cups. I'll have the crack.", fx: { love_mateo: 2, energy: 10 }, beats: [["do", "me", "cheek_kiss", "mateo"], ["say", "mateo", "Careful. It leaks from the left. So do I, a bit."]] },
      { t: "Don't cut anything yet, Mateo", fx: { drift: 1 }, beats: [["wait", 1], ["say", "mateo", "No. All right. I'll just leave the pencil mark.", "nod"], ["think", "He builds quickly on very little. He'd told me so himself."]] },
    ]],
    ["fx", "spotlight"], ["say", "mateo", "That's the lamp test. Nine o'clock. We've got about a minute to be decent people having coffee."], ["do", "me", "laugh"],
  ] },

  who_cups_leo: { set: "penthouse", time: "morning", beats: [
    ["put", "leo", "right", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["narr", "The penthouse, the morning after everybody. One balloon. No waiter."],
    ["if", { morn_leo: true }, [["say", "leo", "We should stop meeting over paper cups. I've found china. It's rented, so be tender with it."]],
      [["set", { morn_leo: true }], ["say", "leo", "I've made coffee. It's my first. I followed the instructions for the fire extinguisher."]]],
    ["say", "me", "Leo, that's soup.", "surprise"], ["say", "leo", "Then I've made soup!", "proud"],
    ["cam", "two", "leo"], ["say", "leo", "I find I want to be told what this is. I publish captions for a living. Give me a caption."],
    ["choice", [
      { t: "'Untitled.' That's what the good ones are.", fx: { drift: 1, charm: 1 }, beats: [["do", "me", "flirt"], ["say", "leo", "Untitled. Artist unknown. I'll hang it anyway."]] },
      { t: "'Two people, one spoon.'", fx: { love_leo: 2 }, beats: [["do", "me", "kiss", "leo"], ["fx", "hearts"], ["say", "leo", "It's a runner. We'll run it."]] },
      { t: "'The publisher does the washing up.'", fx: { love_leo: 1, rep: 1 }, beats: [["do", "leo", "surprise"], ["say", "leo", "With my HANDS? How marvellous. Which end is the tap?", "laugh"]] },
    ]],
    ["think", "The sun came all the way in and didn't find a single thing he owned."],
  ] },

  who_cups_dario: { set: "cafe", time: "morning", beats: [
    ["put", "dario", "seatA", "sit"], ["enter", "me", "mid", "offL"], ["walk", "me", "seatB"], ["do", "me", "sit_lean"], ["cam", "two", "dario"], ["music", "soft"],
    ["narr", "A week after the party. A man with a trumpet case has been the first customer every day since."],
    ["say", "dario", "I brought you a surface. From the ship. It's a coaster."], ["do", "me", "laugh"],
    ["say", "dario", "So here I am, on a surface. Are we something?"],
    ["if", { dario_yes: true }, [["say", "me", "I said yes. In the rain. You dropped your case."], ["say", "dario", "I wanted to hear it dry.", "shy"]]],
    ["choice", [
      { t: "We're this. Is this nothing?", fx: { drift: 1, affair_dario: true }, beats: [
        ["say", "dario", "No. No, this is a good deal more than nothing."],
        ["set", { morn_dario: true }],
        ["walk", "me", "mid"], ["walk", "dario", "right"], ["do", "me", "kiss", "dario"], ["fx", "hearts"], ["fx", "fade"],
        ["narr", "The day after. The same table, much too early. Two cups, and a coaster between them."],
        ["think", "He'd slept in his socks. I don't know why that's the thing I remember."]] },
      { t: "We're late, is what we are. Drink up.", fx: { drift: 1, energy: 5 }, beats: [["say", "dario", "That's the trouble with you. Even your excuses have good timing.", "laugh"]] },
      { t: "We were something, Dario. It was lovely.", fx: { affair_dario: false, friend_dario: 2, rep: 1 }, beats: [["wait", 1], ["say", "dario", "Past tense. In E flat. ...Keep the coaster."], ["do", "me", "cry"]] },
    ]],
    ["fx", "fade"],
  ] },

  // ---------------------------------------------------------------- chapter 5
  who_strange: { set: "atelier", time: "day", beats: [
    ["put", "ottilie", "right", "think"], ["put", "tess", "left", "idle"], ["put", "me", "mid", "think"], ["cam", "wide"], ["music", "tense"],
    ["narr", "Ten minutes' break. Tess has brought sandwiches. Herring."],
    ["do", "me", "surprise"], ["say", "me", "Who opened that? Who opened that in a ROOM?", "shake_head"],
    ["say", "tess", "You love herring. You named a cat Herring.", "surprise"], ["cam", "close", "me"],
    ["think", "The floor went a long way away, and came back slowly, as if it had forgotten something."],
    ["cam", "close", "ottilie"], ["say", "ottilie", "Sit. ...How odd. The last girl to wear this went exactly that colour. I blamed the lining."],
    ["think", "She said it to the dress, not to me."], ["exit", "ottilie", "offR"],
    ["say", "tess", "Can I ask one question?"], ["say", "me", "No.", "crossed"], ["say", "tess", "All right.", "nod"], ["wait", 1],
    ["choice", [
      { t: "...Is there a chemist near here?", fx: { strange: true }, beats: [["say", "tess", "On the corner. I looked when I bought the bread. I don't know why I looked.", "shy"]] },
      { t: "Count backwards. Stop. Count again.", fx: { strange: true, drift: 1 }, beats: [["do", "me", "think"], ["think", "Friday, boat, party, lighthouse, Friday. I ran out of fingers and began on Tess's."], ["say", "tess", "Shall I go to the chemist? I'll go to the chemist."]] },
      { t: "It's the herring. It's definitely the herring.", fx: { herring: true, energy: 10 }, beats: [["do", "me", "nod"], ["narr", "It was the herring. By four o'clock she was eating a bun, and the moment had passed for good."]] },
    ]],
    ["do", "tess", "hold_hands", "me"], ["fx", "fade"],
  ] },

  who_test: { set: "loft", time: "night", beats: [
    ["put", "me", "mid", "crossed"], ["put", "tess", "right", "write"], ["cam", "wide"], ["music", "tense"],
    ["narr", "The bathroom is too small for three people. So the test is on the kitchen table, next to the salt."],
    ["say", "tess", "It says to wait three minutes. It says not to shake it. You shook it."], ["say", "me", "I was NERVOUS!", "plead"],
    ["if", { betrayed_lola: true },
      [["fx", "phones"], ["say", "me", "It's Lola. It's seven o'clock. She rings and hangs up.", "phone"], ["wait", 0.8], ["say", "me", "Lola, don't hang up. I'm waiting for a stick.", "phone"], ["think", "Silence. Then, very quietly: 'How many lines?'"]],
      [["fx", "shake"], ["enter", "lola", "left", "offL"], ["say", "lola", "I RAN! From the STATION! In HEELS! What does it say? Don't tell me! What does it SAY?", "surprise"]]],
    ["say", "tess", "A minute and a half."], ["do", "me", "think"], ["cam", "close", "me"],
    ["say", "me", "If it's one line, I'm going to feel stupid. If it's two, I'm going to feel..."], ["say", "tess", "Which one are you hoping for?"],
    ["wait", 1.2], ["think", "That's the whole trouble with Tess. She only ever asks the one."],
    ["choice", [
      { t: "Two. God help me. I'm hoping for two.", fx: { wants: "yes" }, beats: [["do", "me", "cry"], ["say", "tess", "Then you already know what to do. I'll read it out.", "nod"]] },
      { t: "I'm terrified, and I've already named it", fx: { wants: "both" }, beats: [["say", "tess", "What's it called?"], ["say", "me", "I'm not telling you. It's a very silly name.", "shy"]] },
      { t: "Ask me when I've stopped shaking the table", fx: { wants: "wait" }, beats: [["say", "tess", "That's not the table. That's your knee. I'll hold the knee."]] },
    ]],
    ["say", "tess", "Two lines.", "shy"], ["wait", 1], ["set", { expecting: true }], ["fx", "hearts"], ["music", "soft"], ["do", "me", "belly"], ["cam", "orbit", "me"],
    ["if", { betrayed_lola: true },
      [["think", "Down the line, something was dropped. Then: 'Santa Rita. I'm still furious. I'm coming on Sunday with soup.'"], ["set", { friend_lola: 1 }]],
      [["do", "lola", "hug", "me"], ["say", "lola", "I'm an AUNT! I'm going to teach it to SHOUT!", "cry"], ["wait", 0.6], ["say", "lola", "...Whose is it?", "think"]]],
    ["cam", "close", "me"], ["wait", 1], ["say", "me", "Has anybody got a napkin?", "shy"], ["fx", "fade"], ["go", "who_napkin"],
  ] },

  who_napkin: { set: "cafe", time: "night", beats: [
    ["put", "vesna", "seatA", "sit_cross"], ["put", "tess", "back", "write"], ["enter", "me", "mid", "offL"], ["walk", "me", "seatB"], ["do", "me", "sit_lean"], ["cam", "wide"], ["music", "soft"],
    ["say", "vesna", "You said 'a date'. I brought eleven months.", "sit"],
    ["if", { vesna_counts: true }, [["say", "vesna", "Colour coded, as you asked. The green ran out in March."]], [["say", "vesna", "You did not ask me to keep count. I am sorry. I cannot stop it. It is like breathing."]]],
    ["cam", "two", "me"], ["say", "me", "Tess, write. Names. Only the possible ones.", "sit_lean"],
    ["if", { morn_dario: true, affair_dario: true }, [["set", { cand_dario: true }], ["say", "tess", "Dario. With one R?"], ["think", "The bakery. The coaster. The socks."]]],
    ["if", { morn_leo: true, love_leo: ">=1" }, [["set", { cand_leo: true }], ["say", "tess", "Leo. 'The boat.' Which boat?"], ["say", "me", "It isn't one any more."]]],
    ["if", { morn_mateo: true, hurt_mateo: false }, [["set", { cand_mateo: true }], ["say", "tess", "...Our Mateo?", "surprise"], ["think", "She wrote it smaller than the others. That's how she's kind."]]],
    ["if", { morn_bruno: true, affair_bruno: true }, [["set", { cand_bruno: true }], ["say", "tess", "BRUNO?", "surprise"], ["say", "me", "He was very kind about the pears.", "sit_sad"]]],
    ["say", "tess", "There's one missing.", "think"], ["think", "She wrote mine at the top. Bigger than the others. And underlined it."],
    ["cam", "close", "vesna"], ["say", "vesna", "I have done the sum twice. The margin is nine days. All of them are standing in it."],
    ["say", "me", "All of them?"], ["say", "vesna", "It is a very crowded nine days. I do not judge. I was impressed.", "nod"],
    ["do", "me", "sit_sad"], ["wait", 0.8], ["do", "me", "laugh"], ["say", "tess", "Are you laughing or crying?"], ["say", "me", "Yes.", "cry"],
    ["say", "vesna", "There are laboratories. In some months you could know."], ["say", "me", "I could. I notice you all said that before asking if I wanted to."],
    ["choice", [
      { t: "Fold the napkin. Put it in my shoe.", fx: { napkin: "shoe" }, beats: [["say", "tess", "Your SHOE?"], ["say", "me", "I'll be able to say I walked on it."]] },
      { t: "Give Vesna the napkin. She'll guard it.", fx: { napkin: "vesna", friend_vesna: 1 }, beats: [["say", "vesna", "I will tell nobody. I will tell nobody the number of people I have not told.", "shy"]] },
      { t: "Drop it in the soup and watch the ink go", fx: { napkin: "soup", charm: 1 }, beats: [["wait", 1], ["say", "vesna", "That was my soup.", "shake_head"], ["think", "The names swam about for a bit. Then they were all the same blue."]] },
    ]],
    ["set", { expecting_unknown: true, heat: -10 }],
    ["say", "tess", "What will you tell them?"], ["do", "me", "think"], ["say", "me", "That I've got a gala on Saturday. One thing at a time."], ["fx", "fade"],
  ] },

  who_tell: { set: "loft", time: "morning", beats: [
    ["put", "tess", "left", "think"], ["put", "me", "mid", "belly"], ["cam", "wide"], ["music", "soft"],
    ["narr", "The day after the gala. Her mother's secret is over. Hers has had breakfast."],
    ["say", "tess", "You had toast, a pickle, and jam. In that order. On that. Do I write it down?"],
    ["say", "me", "Mum went twenty-four years without saying a thing out loud.", "think"], ["say", "tess", "Did it help?"],
    ["wait", 1], ["say", "me", "No. It made lovely hems.", "shrug"], ["cam", "close", "me"],
    ["choice", [
      { t: "All of them. One table. One sentence.", fx: { told_who: "all", rep: 4, heat: -30 }, go: "who_table" },
      { t: "One at a time. Each deserves his own face.", fx: { told_who: "each", rep: 2, heat: -20 }, go: "who_doorstep" },
      { t: "Nobody. Not till I know what I want to say.", fx: { told_who: "none", energy: 10 }, beats: [["say", "tess", "I won't say anything. I'll only say that I'm not saying anything.", "nod"], ["think", "Which, in Port Amparo, is a full-page advertisement."]] },
    ]],
    ["do", "tess", "hug", "me"], ["fx", "fade"],
  ] },

  who_table: { set: "bar", time: "day", beats: [
    ["put", "me", "mid", "proud"], ["cam", "low", "me"], ["music", "tense"],
    ["narr", "The Halfway, before opening. She has asked for one table and no knives."],
    ["if", { cand_mateo: true }, [["enter", "mateo", "left", "offL"], ["say", "mateo", "Is this about the shelf?"]]],
    ["if", { cand_leo: true }, [["enter", "leo", "right", "offR"], ["say", "leo", "I've brought tulips. I see I should have brought more.", "surprise"]]],
    ["if", { cand_dario: true }, [["enter", "dario", "back", "offR"], ["say", "dario", "Is it a gig?", "wave"]]],
    ["cam", "wide"], ["say", "me", "I'm having a baby. It might be yours. It might be his. I don't know, and I'm not sorry.", "belly"],
    ["wait", 1.4], ["if", { doors: "said" }, [["think", "They'd known about each other since the shelf. It helped. It helped a great deal."]]], ["if", { doors: "joke" }, [["think", "'My joiner, my editor, my dentist.' Nobody made the joke. Everybody thought of it."]]],
    ["fx", "shake"], ["think", "Somewhere behind the bar, Gus dropped a glass, and then, out of respect, another."],
    ["if", { cand_mateo: true }, [["cam", "close", "mateo"], ["do", "mateo", "kneel_ring", "me"], ["say", "mateo", "Marry me. It's a washer. It's off the tap. It's what I had in my pocket."],
      ["choice", [
        { t: "Get up, you lovely man. Not because of sums.", fx: { mateo_asks: "no", love_mateo: 1, rep: 1 }, beats: [["do", "me", "hug", "mateo"], ["say", "mateo", "Can I still build the cot?"], ["say", "me", "I was counting on it."]] },
        { t: "Ask me again when it isn't an emergency", fx: { mateo_asks: "later", love_mateo: 2 }, beats: [["say", "mateo", "How will I know?"], ["say", "me", "You won't be holding a piece of the sink.", "laugh"]] },
      ]]]],
    ["if", { cand_leo: true }, [["cam", "close", "leo"], ["do", "leo", "think"], ["say", "leo", "Excuse me. I must see a man about a pram.", "point"], ["exit", "leo", "offR"], ["set", { pram: true }], ["think", "He hasn't got the money for a pram. He hasn't got the money for the taxi."]]],
    ["if", { cand_dario: true }, [["cam", "close", "dario"], ["wait", 0.8], ["say", "dario", "I've... left something. In Lisbon.", "shy"], ["exit", "dario", "offR"], ["set", { dario_gone: true }], ["cam", "close", "me"], ["think", "He's left his trumpet on the table. He has never, ever left the trumpet."]]],
    ["if", { cand_bruno: true }, [["fx", "phones"], ["think", "Bruno answered by crate. Forty pears, and a card: 'I'm very complicated. IS IT ME?'"], ["set", { pears: true }]]],
    ["cam", "orbit", "me"], ["think", "I said it out loud. One sentence. The ceiling's still up. Somebody ought to tell my mother."], ["do", "me", "proud"], ["fx", "fade"],
  ] },

  who_doorstep: { set: "home", time: "day", beats: [
    ["put", "mum", "seatA", "sit_lean"], ["put", "me", "mid", "idle"], ["cam", "wide"], ["music", "soft"],
    ["narr", "Port Amparo. Mum's kitchen. She has given each of them half an hour and a biscuit."],
    ["if", { cand_mateo: true }, [["enter", "mateo", "right", "offR"], ["cam", "two", "mateo"], ["say", "me", "There's a baby. It might be yours, Mateo. It might not.", "belly"], ["wait", 1],
      ["say", "mateo", "Right. ...Has it got somewhere to sleep?"], ["do", "mateo", "kneel_ring", "me"], ["say", "mateo", "While I'm down here measuring. Would you marry me?"],
      ["choice", [
        { t: "Not today. Measure the cot.", fx: { mateo_asks: "no", love_mateo: 1 }, beats: [["say", "mateo", "Fair. Sixty by one-twenty. Walnut. It'll outlive the lot of us.", "nod"]] },
        { t: "Ask me in a year, with dry hands", fx: { mateo_asks: "later", love_mateo: 2 }, beats: [["say", "mateo", "I'll write it on the plank.", "shy"]] },
      ]], ["exit", "mateo", "offR"]]],
    ["if", { cand_leo: true }, [["enter", "leo", "right", "offR"], ["cam", "two", "leo"], ["say", "me", "I'm expecting, Leo. The father is one of several."], ["say", "leo", "Several! What marvellous company.", "surprise"], ["wait", 0.8],
      ["say", "leo", "I had a speech for bankruptcy, one for prizes, and none for this. I'm going to buy something with wheels."], ["exit", "leo", "offR"], ["set", { pram: true }], ["say", "mum", "He paid for my biscuit. Nobody's ever paid for the biscuit."]]],
    ["if", { cand_dario: true }, [["enter", "dario", "right", "offR"], ["cam", "two", "dario"], ["say", "me", "You always ask if we're something. We might be somebody.", "belly"], ["wait", 1.2],
      ["say", "dario", "I... I've left the gas on. In Lisbon.", "shy"], ["exit", "dario", "offR"], ["set", { dario_gone: true }], ["say", "mum", "He's left his trumpet, love."], ["think", "He's never left the trumpet."]]],
    ["if", { cand_bruno: true }, [["fx", "phones"], ["say", "mum", "There's a crate come. Forty pears, and a card. 'Is it me? I'm very complicated.'"], ["set", { pears: true }]]],
    ["walk", "mum", "left"], ["say", "mum", "Well. That's more than I managed."], ["choice", [
      { t: "What did YOU manage, Mum?", fx: { asked_mum_who: true }, beats: [["wait", 0.8], ["say", "mum", "Another day, love. When you're sitting down.", "shy"]] },
      { t: "Say nothing. Eat all their biscuits.", fx: { energy: 20, friend_mum: 1 }, beats: [["do", "me", "nod"], ["say", "mum", "That's what they were for.", "laugh"]] },
    ]],
    ["do", "mum", "hug", "me"], ["fx", "fade"],
  ] },

  // ---------------------------------------------------------------- chapter 6
  who_sides: { set: "bar", time: "night", beats: [
    ["put", "gus", "backR", "write"], ["put", "ruby", "left", "cheers"], ["put", "yuna", "right", "cheers"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "bar"],
    ["fx", "phones"], ["say", "gus", "Nobody look at the blackboard! There is no blackboard!", "surprise"],
    ["if", { told_who: "none" }, [["say", "yuna", "Tess told us she wasn't telling us anything. She was so good at it that we worked it out.", "shy"], ["set", { rep: -2 }]]],
    ["think", "On the blackboard, under 'Soup', somebody has chalked my love life, with odds."],
    ["if", { cand_leo: true }, [["say", "ruby", "Ten on Leo, darling. He's been pushing things that don't work uphill for years.", "laugh"]], [["say", "ruby", "I've put ten on 'none of your business'. I invented that one. It's four to one.", "laugh"]]],
    ["if", { cand_dario: true }, [["say", "yuna", "Twenty on Dario! I haven't GOT twenty. But he left the trumpet. You don't leave the trumpet."]]],
    ["if", { cand_mateo: true }, [["say", "gus", "The whole harbour's on Mateo. He's a horse for courses! In the sense that he's got a van."]]],
    ["say", "gus", "And Vesna's put a hundred on 'insufficient data'."], ["cam", "close", "me"],
    ["choice", [
      { t: "I'll take the whole pot. For nappies.", fx: { cash: 340, sweep: "pot", charm: 1 }, beats: [["do", "me", "proud"], ["wait", 0.8], ["do", "ruby", "applaud"], ["say", "gus", "That's... that's actually legal. Give the lady the jar!"]] },
      { t: "Ten on me. It's definitely mine.", fx: { cash: -10, sweep: "me", rep: 3 }, beats: [["do", "me", "belly"], ["say", "gus", "She's right! It's the only certainty in the race! I'm RUINED!", "laugh"]] },
      { t: "Wipe it off, Gus. This one isn't a horse.", fx: { sweep: "wiped", rep: 2, friend_gus: 1 }, beats: [["wait", 1], ["do", "gus", "shy"], ["say", "gus", "No. Sorry, love. It was wiped before you'd finished the sentence."]] },
    ]],
    ["if", { pram: true }, [["exit", "yuna", "offR"], ["fx", "shake"], ["enter", "leo", "right", "offR"], ["cam", "two", "leo"], ["say", "leo", "It won't come through the door! It has suspension! It has a NUMBER PLATE!", "proud"], ["say", "me", "Leo, that's bigger than my first flat.", "laugh"], ["say", "leo", "I sold the last of the china. One wants to arrive prepared."]]],
    ["do", "me", "laugh"], ["fx", "fade"],
  ] },

  who_door: { set: "bar", time: "night", beats: [
    ["put", "mum", "seatB", "sit_lean"], ["put", "me", "mid", "belly"], ["cam", "wide"], ["music", "soft"],
    ["narr", "The same Friday, later. The chairs are going up. One more letter came, and it did not come by post."],
    ["enter", "quist", "right", "offR"], ["say", "quist", "I know a man with a laboratory and no tact. It's all in this envelope. Who, for certain."],
    ["say", "me", "I never asked for that.", "surprise"], ["say", "quist", "No. Vesna did. She can't sleep. She says a sum with no answer hums.", "shrug"],
    ["say", "quist", "I haven't read it. I told my ferns I hadn't, and one doesn't lie to ferns."], ["exit", "quist", "offR"],
    ["if", { dario_gone: true }, [["enter", "dario", "left", "offL"], ["cam", "two", "dario"], ["say", "dario", "I went to ask my father how it's done. He didn't know either. He never had. So I came back.", "shy"], ["do", "me", "hug", "dario"], ["say", "dario", "And I'd left my trumpet."], ["exit", "dario", "offL"]]],
    ["cam", "close", "me"], ["think", "It weighs nothing. I've carried heavier programmes."],
    ["choice", [
      { t: "Sew it in a hem. Let whoever it is decide.", fx: { envelope: "hem", friend_mum: 1 }, beats: [["say", "mum", "Small, small, long?"], ["say", "me", "And red. So it's easy to find. When somebody wants to look.", "nod"]] },
      { t: "Put it in the stove", fx: { envelope: "fire", charm: 1 }, beats: [["fx", "flash"], ["wait", 1], ["say", "mum", "It burns the same as a gas bill."], ["think", "It was the warmest thing anybody told me all winter."]] },
      { t: "Slide it under the leg of the wobbly table", fx: { envelope: "table", rep: 1 }, beats: [["do", "me", "proud"], ["say", "mum", "Forty years Gus has been meaning to fix that table."], ["say", "me", "There. It's finally good for something.", "laugh"]] },
    ]],
    ["walk", "mum", "right"], ["cam", "two", "mum"], ["say", "mum", "So what will you call it? Not the baby. All this."],
    ["choice", [
      { t: "Everybody gets a day. On the ham. In ink.", fx: { shape: "days", rep: 2 }, beats: [["say", "mum", "And who gets Fridays?"], ["say", "me", "Fridays are mine.", "proud"]] },
      { t: "Me and mine. The rest can knock.", fx: { shape: "mine", run: 1 }, beats: [["say", "mum", "I'll knock too, then."], ["say", "me", "You've got a key, Mum. You've got all the keys.", "laugh"]] },
      { t: "One at my table. The others at my door.", if: { any: [{ partner: "mateo" }, { partner: "leo" }, { partner: "emily" }] }, fx: { shape: "partner" }, beats: [["say", "mum", "Does the one at the table know?"], ["say", "me", "Everything. It took two pots of tea.", "nod"]] },
    ]],
    ["do", "mum", "hold_hands", "me"], ["say", "mum", "Come and stand on that plank a minute. Before you're too grand to see it."],
    ["do", "me", "look_back"], ["fx", "spotlight"], ["fx", "fade"],
  ] },

  // ---------------------------------------------------------------- THE SIXTH ENDING: the bar, a Friday, the third plank
  end_who: { set: "bar", time: "night", beats: [
    ["set", { pregnant: true }], ["put", "gus", "backR", "crossed"], ["put", "lola", "left", "hip"], ["cam", "wide"], ["music", "bar"],
    ["narr", "Port Amparo. The Halfway, some months later. A Friday. Halfway between everything else and the harbour."],
    ["say", "gus", "Nine Fridays she's been back! Nine! And now she brings a guest! I'm a bar, not a nursery with lamps!"],
    ["if", { lola_home: true }, [["say", "lola", "I flew three hours to carry this tray, Gus. Pay her in money or I'll do your eyebrows.", "talk2"]], [["say", "lola", "I'm here for the tray, Gus. The tray and I had unfinished business. Pay her in money.", "talk2"]]],
    ["enter", "me", "mid", "offL"], ["cam", "low", "me"], ["do", "me", "belly"],
    ["say", "lola", "Tonic water. Three limes. Santa Rita, you've turned into HER.", "laugh"],
    ["say", "me", "I look at the inside of things. It saves time.", "flirt"],
    ["if", { path: "run" }, [["think", "Paris kept the letter open. I told them I had a prior engagement, and patted it."]],
      [["if", { path: "mag" }, [["think", "Ruby sent the issue. On page nine, nobody's been made smaller. There's a gap beside me: 'Reserved.'"]], [["think", "Eleven million of them, asking who. I wrote back one word: 'Friday.'"]]]]],
    ["exit", "lola", "offL"], ["exit", "gus", "offR"], ["cam", "wide"],
    ["if", { cand_mateo: true }, [["enter", "mateo", "left", "offL"], ["say", "mateo", "It kicks when I hammer. I'm not saying anything. I'm only saying it's got rhythm.", "shy"],
      ["if", { mateo_asks: "later" }, [["say", "mateo", "It still isn't a year. I'm just standing here with dry hands."]]]]],
    ["if", { cand_leo: true }, [["enter", "leo", "right", "offR"], ["say", "leo", "It turns away from bad light. That's a Castell. ...Or anybody with eyes.", "proud"]]],
    ["if", { cand_dario: true }, [["enter", "dario", "backL", "offL"], ["say", "dario", "It goes quiet for the trumpet. Either it's mine, or it's polite."]]],
    ["if", { cand_bruno: true }, [["think", "Bruno's outside with a lawyer and a pear tree. The lawyer's only there to carry the tree."]]],
    ["cam", "close", "me"], ["think", "Each of them is nearly sure. It's the 'nearly' that's made such nice men of them."],
    ["choice", [
      { t: "'It has my nose, and that's all I'll swear to'", fx: { said_who: "nose" }, beats: [["do", "me", "proud"], ["fx", "phones"], ["think", "Nobody argued. It's a very common nose. It isn't."]] },
      { t: "'Whoever's sure can do the four o'clock feed'", fx: { said_who: "feed" }, beats: [["do", "me", "point"], ["wait", 1], ["think", "All the hands went up. I hadn't expected that. I looked at the limes for a bit."]] },
      { t: "'You're asking who. Nobody's asked how I am.'", fx: { said_who: "how" }, beats: [["wait", 1], ["think", "There was a scramble for the chair. It arrived with a cushion, a blanket, and three opinions."], ["say", "me", "I'm wonderful. Thank you. My feet are a rumour.", "laugh"]] },
    ]],
    ["if", { cand_mateo: true }, [["exit", "mateo", "offL"]]], ["if", { cand_leo: true }, [["exit", "leo", "offR"]]], ["if", { cand_dario: true }, [["exit", "dario", "offL"]]],
    ["music", "soft"], ["enter", "mum", "right", "offR"], ["cam", "two", "mum"],
    ["say", "mum", "I've let it out again. There's no more dress to let out, love. From here on it's hope."],
    ["if", { asked_mum_who: true }, [["say", "me", "You said 'another day, when you're sitting down'. I can't sit down. I'd never get up."]]], ["say", "me", "Mum. The saxophone.", "think"], ["wait", 1],
    ["say", "mum", "I told you there was a saxophone.", "shy"], ["say", "mum", "I never told you how MANY saxophones."],
    ["do", "me", "surprise"], ["cam", "close", "me"], ["wait", 1.2], ["do", "me", "laugh"],
    ["say", "me", "Twenty-four years! Did you ever find out?"], ["say", "mum", "I looked at you, and I forgot to ask.", "shy"],
    ["do", "me", "hug", "mum"], ["fx", "hearts"], ["say", "mum", "Go on. They're all looking. Third plank."], ["fx", "fade"], ["go", "end_who2"],
  ] },

  end_who2: { set: "bar", time: "night", beats: [
    ["put", "gus", "backR", "crossed"], ["put", "lola", "left", "idle"], ["put", "tess", "seatA", "sit_cross"], ["cam", "wide"], ["music", "bar"],
    ["if", { sweep: "pot" }, [["think", "The jar's still on the bar. It says 'NAPPIES'. People put money in it who've never met me."]]], ["say", "gus", "Ladies and gentlemen! Eating for two, walking for one! NINE Fridays running!"],
    ["fx", "spotlight"], ["enter", "me", "mid", "offL"], ["cam", "low", "me"], ["do", "me", "hip"],
    ["say", "gus", "Careful on the third plank! Mateo's fixed it! I don't trust it!", "point"],
    ["say", "me", "The plank's survived two of us before. It just didn't know.", "flirt"],
    ["think", "She stood here in a dressing gown once, with me. This big."], ["do", "me", "belly"], ["cam", "orbit", "me"],
    ["do", "lola", "applaud"], ["say", "lola", "Two men forgot their beers! One remembered his MOTHER! Turn around again!", "laugh"],
    ["do", "me", "look_back"], ["fx", "phones"], ["walk", "me", "right"], ["cam", "low", "me"], ["do", "me", "proud"],
    ["say", "tess", "Table nine wants to know if you're famous. What do I tell them?"],
    ["choice", [
      { t: "'Not yet.'", beats: [["do", "me", "flirt"], ["if", { nine: "yet" }, [["say", "tess", "You said that the first time. I kept it.", "sit"]], [["say", "tess", "Not yet. That's good. That's still good.", "sit"]]]] },
      { t: "'Tell them she's off duty and he's kicking'", beats: [["do", "me", "belly"], ["say", "tess", "It might be a she."], ["say", "me", "Then she's kicking, and she'll want paying.", "laugh"]] },
      { t: "'Tell them it costs a tonic to find out'", beats: [["do", "me", "wave"], ["say", "lola", "They're sending it over. With three limes. Those are serious people."]] },
    ]],
    ["if", { envelope: "table" }, [["think", "Table nine doesn't wobble any more. Nobody's ever asked what's under it."]]],
    ["if", { envelope: "hem" }, [["think", "There's an envelope in a hem at home, in red, easy to find. It isn't addressed to me."]]],
    ["if", { envelope: "fire" }, [["think", "There was an answer once. It kept a stove going for a minute and a half. I don't miss it."]]],
    ["if", { napkin: "shoe" }, [["think", "There's a napkin in my left shoe. I've walked on it for months. It's gone very soft."]]],
    ["if", { napkin: "vesna" }, [["think", "Vesna's got the napkin in a safe. She sends me a postcard on the first of every month. 'Still here.'"]]],
    ["if", { shape: "days" }, [["think", "On the ham, in ink, everybody has a day. Nobody has Fridays. Fridays are mine."]]],
    ["if", { shape: "partner" }, [["think", "Somebody at my table is keeping my supper warm. Somebody else is at the door with a rattle."]]],
    ["if", { shape: "mine" }, [["think", "Tonight they'll all knock. I'll take my time with the stairs. I like the sound."]]],
    ["exit", "gus", "offR"], ["walk", "me", "mid"], ["cam", "two", "me"],
    ["say", "tess", "Can I ask one question?"], ["say", "me", "You can.", "nod"], ["say", "tess", "Don't you want to know?"], ["wait", 1.2], ["cam", "close", "me"],
    ["choice", [
      { t: "'I know who it's coming to. That's plenty.'", beats: [["say", "me", "I know who it's coming to. That's plenty.", "belly"]] },
      { t: "'I left early all my life. I'm staying to see.'", beats: [["say", "me", "I've left early my whole life. This time I'm staying to see how it ends.", "belly"]] },
    ]],
    ["do", "tess", "nod"], ["music", "triumph"], ["cam", "wide"], ["do", "lola", "cheers"], ["fx", "confetti"],
    ["think", "A year ago I walked off this stage a second before the end. Everybody thought it was style."],
    ["do", "me", "hip"], ["fx", "flash"], ["if", { wants: "both" }, [["think", "It's got a very silly name already. I say it out loud when nobody's about."]]], ["think", "Small, small, long. Somebody in there is already keeping time."],
    ["fx", "spotlight"], ["cam", "low", "me"], ["do", "me", "proud"], ["wait", 1.2], ["cam", "orbit", "me"], ["do", "me", "belly"], ["wait", 2.2],
    ["narr", "Ending: NAMES ON A NAPKIN"], ["wait", 1.5],
  ] },

  // ================================================================ WITNESSES: somebody saw something
  // ---------------------------------------------------------------- the ones money, favours or a dinner can reach
  wit_yuna: { set: "loft", time: "night", beats: [
    ["put", "yuna", "seatA", "sit"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "soft"],
    ["say", "yuna", "I wasn't spying. I was eating cereal on the stairs. It's where the cereal is loudest."],
    ["say", "yuna", "On Tuesday you kissed somebody goodnight. On Thursday you kissed somebody ELSE goodnight.", "surprise"],
    ["say", "me", "You eat a lot of cereal, Yuna.", "crossed"], ["say", "yuna", "It's four times a day. Sorry."], ["cam", "close", "me"],
    ["choice", [
      { t: "Here's two hundred. Eat it in the kitchen.", if: { cash: ">=200" }, fx: { cash: -200, hush_yuna: "money", friend_yuna: 1 }, beats: [["do", "yuna", "surprise"], ["say", "yuna", "For NOT saying something? I've been doing my whole life wrong."]] },
      { t: "I'll do your dishes till you're thirty", fx: { hush_yuna: "favour", energy: -15, friend_yuna: 2 }, beats: [["say", "yuna", "There are a lot of dishes. I haven't got any bowls left. I've been using the hat.", "shy"], ["think", "It took till three in the morning. One of them was indeed a hat."]] },
      { t: "It was two rehearsals. For a play.", fx: { hush_yuna: "none", heat: 5 }, beats: [["say", "yuna", "Oh! Which play?"], ["think", "It's now a real play. I've had to buy her a ticket."], ["set", { cash: -30 }]] },
      { t: "Yes. Both. I like them both.", fx: { hush_yuna: "truth", friend_yuna: 1, rep: 1 }, beats: [["wait", 0.8], ["say", "yuna", "That's allowed? Nobody told me that's allowed. I've been feeling guilty about two SOUPS."]] },
    ]],
    ["do", "yuna", "nod"], ["fx", "fade"],
  ] },
  wit_yuna2: { set: "loft", time: "day", beats: [
    ["put", "yuna", "left", "proud"], ["enter", "me", "mid", "offR"], ["cam", "two", "yuna"], ["music", "soft"],
    ["say", "yuna", "Somebody rang. A man with a very quiet voice. He offered me three hundred for your Thursdays."],
    ["do", "me", "surprise"], ["say", "me", "What did you say?"],
    ["if", { hush_yuna: "favour" }, [["say", "yuna", "I said you were at the dentist. I said you've got shocking teeth. I was REALLY good.", "proud"], ["set", { rep: 2, friend_yuna: 1 }]],
      [["if", { hush_yuna: "money" }, [["say", "yuna", "I said I'd already been paid. ...Was that wrong? He went very happy and hung up.", "shy"], ["set", { heat: 10, rep: -2 }]], [["say", "yuna", "I said ask HER, she's not even hiding it. He said, 'then it's worth nothing.' And he sighed!", "laugh"], ["set", { heat: -10 }]]]]],
    ["choice", [
      { t: "You could have had a coat for that money", fx: { friend_yuna: 1 }, beats: [["say", "yuna", "I know. I looked at one. It had a hood."]] },
      { t: "Buy her the coat", if: { cash: ">=150" }, fx: { cash: -150, friend_yuna: 2, rep: 1 }, beats: [["do", "yuna", "hug", "me"], ["say", "yuna", "It's got a hood AND a pocket for a roll!", "cheers"]] },
      { t: "What did his voice sound like, exactly?", fx: { friend_yuna: 1, quiet_voice: true }, beats: [["say", "yuna", "Like a bill being folded."]] },
    ]],
  ] },

  wit_vesna: { set: "backstage", time: "night", beats: [
    ["put", "vesna", "seatA", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["say", "vesna", "Four perfumes this week. One of them is engine oil. One of them is sawdust. You wear neither."],
    ["say", "me", "You're counting my perfumes?", "surprise"], ["say", "vesna", "I sit next to you. It would be rude not to count."],
    ["say", "vesna", "I say nothing to anyone. But I am a bad liar. If I am asked, my neck goes red.", "shy"], ["cam", "close", "me"],
    ["choice", [
      { t: "Two hundred and fifty. Buy a scarf.", if: { cash: ">=250" }, fx: { cash: -250, hush_vesna: "money" }, beats: [["do", "vesna", "think"], ["say", "vesna", "I accept. I will issue a receipt.", "write"], ["say", "me", "You'll WHAT?", "surprise"]] },
      { t: "Take my place in the late rehearsal", fx: { hush_vesna: "favour", job_w_vesna: true }, beats: [["say", "me", "And I'll take yours at five. In the morning. All week."], ["say", "vesna", "I have wanted to sleep until six since I was eleven.", "cry"]] },
      { t: "Then I'll make sure nobody asks", fx: { hush_vesna: "none", heat: -5 }, beats: [["say", "vesna", "People always ask. It is why I arrive early and leave through the kitchen."]] },
      { t: "How many is too many, in your opinion?", fx: { hush_vesna: "truth", friend_vesna: 1 }, beats: [["wait", 1], ["say", "vesna", "I had one. I let her go for reasons one to nineteen. Do not ask me.", "shy"]] },
    ]],
    ["do", "vesna", "nod"],
  ] },
  wit_vesna2: { set: "backstage", time: "day", beats: [
    ["put", "vesna", "right", "crossed"], ["put", "dot", "left", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["if", { hush_vesna: "money" }, [
      ["say", "dot", "I've found a receipt. It's beautifully done. 'For silence, one unit. Two hundred and fifty.'"], ["say", "vesna", "I am required to keep them for six years.", "shy"],
      ["choice", [
        { t: "It was a yoga class", beats: [["say", "dot", "One unit of silence. I'd pay that myself. ...I'll let this one go. It's too well typed.", "laugh"], ["set", { heat: 5 }]] },
        { t: "It says silence. So: silence.", fx: { rep: -3, charm: 1 }, beats: [["say", "dot", "Quote: '...'. End quote. That'll do nicely.", "write"]] },
      ]]],
      [["say", "dot", "Miss R. Is it true about {name} and her full diary?"], ["wait", 1], ["cam", "close", "vesna"],
       ["say", "vesna", "I am asked if she is busy. She is. She works harder than you. That is all I have counted."], ["think", "Her neck was perfectly white. She'd practised."],
       ["set", { friend_vesna: 1, rep: 3 }], ["say", "dot", "Well! I've been told off by a metronome.", "surprise"],
       ["choice", [
         { t: "Thank you, Vesna", fx: { friend_vesna: 1 }, beats: [["say", "vesna", "You owe me nothing. I have checked."]] },
         { t: "How long did you practise that?", beats: [["say", "vesna", "Eleven mirrors.", "shy"]] },
       ]]]],
  ] },

  wit_cass: { set: "agency", time: "day", beats: [
    ["put", "cass", "seatA", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["say", "cass", "I happened to dine at the Lanterna. As did you. Twice. In one evening. With different soups."],
    ["say", "cass", "I don't judge, my dear. I merely write things down in green.", "write"], ["cam", "close", "me"],
    ["think", "The green book. He's turned to a clean page and written my name very neatly at the top."],
    ["choice", [
      { t: "How much to un-dine, Cassian?", if: { cash: ">=400" }, fx: { cash: -400, hush_cass: "money" }, beats: [["say", "cass", "Four hundred. I've always found soup forgettable, at that price.", "nod"]] },
      { t: "I'll do you a free day's work", fx: { hush_cass: "favour", job_w_cass: true }, beats: [["say", "cass", "How gracious! There's a chain of car parks that wants a face. Let's not park it.", "applaud"]] },
      { t: "Buy ME dinner. Then you've been seen too.", if: { charm: ">=4" }, fx: { hush_cass: "none", charm: 1 }, beats: [["do", "me", "flirt"], ["wait", 1], ["say", "cass", "I'm charmed. Truly. I'd have to invoice you for the flowers."], ["do", "me", "laugh"], ["think", "He got out a pen. I got out. He's still billing somebody for that smile."]] },
      { t: "Write it down. Spell my name properly.", fx: { hush_cass: "truth", rep: 1, heat: 5 }, beats: [["do", "me", "proud"], ["say", "cass", "You're supposed to mind. The whole book rather depends on people minding.", "surprise"]] },
    ]],
  ] },
  wit_cass2: { set: "agency", time: "night", beats: [
    ["put", "cass", "right", "write"], ["enter", "me", "mid", "offL"], ["cam", "two", "cass"], ["music", "tense"],
    ["if", { hush_cass: "money" }, [
      ["say", "cass", "About that soup. My memory's coming back. It must be the damp."], ["say", "me", "I paid you.", "angry"], ["say", "cass", "You paid for spring, my dear. This is the summer edition.", "explain"],
      ["choice", [
        { t: "Pay again. Six hundred. Last time.", if: { cash: ">=600" }, fx: { cash: -600, hush_cass: "money" }, beats: [["say", "cass", "People always say 'last' so beautifully."], ["think", "He'll be back when the leaves turn. Men like that are practically a season."]] },
        { t: "Read it out. I've sold more than that page.", fx: { hush_cass: "told", rep: -2, heat: -25 }, beats: [["do", "me", "crossed"], ["wait", 1], ["say", "cass", "'Dined twice.' ...It does sound rather thin when one says it out loud.", "shy"]] },
        { t: "Imani keeps receipts too. Shall I ring her?", if: { imani_husband: true }, fx: { hush_cass: "told", heat: -15, charm: 1 }, beats: [["do", "me", "phone"], ["do", "cass", "surprise"], ["say", "cass", "...Shall we say it was a very ordinary soup?"]] },
        { t: "I'll tell them myself, at breakfast", fx: { hush_cass: "told", rep: 2, heat: -20, love_mateo: -1 }, beats: [["say", "cass", "How ruinous for me. I'd earmarked you.", "shake_head"]] },
      ]]],
      [["say", "cass", "I tried to sell a page of my book this morning. Yours. Do you know what I was offered?"], ["say", "me", "Go on."], ["say", "cass", "A sandwich. 'Everybody knows, Mister Thorne. She waves at us.'", "shake_head"],
       ["choice", [
         { t: "Was it a good sandwich?", fx: { charm: 1, heat: -10 }, beats: [["say", "cass", "It was egg.", "shy"]] },
         { t: "You could write something nice in there", fx: { rep: 1, heat: -10 }, beats: [["say", "cass", "In GREEN?", "surprise"]] },
       ]]]],
  ] },

  wit_dot: { set: "cafe", time: "sunset", beats: [
    ["put", "dot", "seatA", "sit_cross"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["say", "dot", "Sit, sit. I've got three photographs of you arriving at dinner and only two of you leaving."],
    ["say", "dot", "Off the record, I'm thrilled for you. On the record, I've a page to fill by nine."], ["cam", "close", "me"],
    ["choice", [
      { t: "Slide an envelope under the sugar", if: { cash: ">=300" }, fx: { hush_dot: "told", rep: -8, heat: 15 }, beats: [["wait", 1], ["say", "dot", "Oh, you poor lamb. That's the headline. You've just WRITTEN it for me.", "write"], ["think", "She left the envelope where it was. The waiter thought it was for the poem."], ["set", { cash: -300 }]] },
      { t: "Dinner, Dot. Just us. No notebook.", if: { charm: ">=5" }, fx: { hush_dot: "told", heat: 6 }, beats: [["do", "me", "flirt"], ["do", "dot", "surprise"], ["say", "dot", "Do you know, I'd LOVE that.", "sit_lean"], ["fx", "fade"], ["narr", "It was a wonderful dinner. They danced. There was a kiss by the coats."],
        ["say", "dot", "Best evening in ten years. You'll love page four. I've been very fair to the kiss."], ["set", { fame: 3, rep: -4, dot_dinner: true }]] },
      { t: "Give me till Sunday for something better", fx: { hush_dot: "favour", job_w_dot: true }, beats: [["say", "dot", "Better than three dinners? I'm intrigued. I'll put the weather in instead."]] },
      { t: "They're all lovely, and that's the quote", fx: { hush_dot: "truth", rep: 3, heat: -20, fame: 2 }, beats: [["wait", 0.8], ["say", "dot", "Nobody's ever just SAID it. I don't even need an adjective.", "applaud"]] },
    ]],
  ] },

  wit_otis: { set: "studio", time: "day", beats: [
    ["put", "otis", "right", "camera"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "otis", "Developed the roll. Background of eleven. You. Kissing."], ["say", "me", "Oh. Who was it?", "shy"],
    ["say", "otis", "Different backgrounds. Different whos."], ["do", "me", "surprise"], ["say", "otis", "Nice light, though. All of them."], ["cam", "close", "me"],
    ["choice", [
      { t: "I'll buy the negatives. All eleven.", if: { cash: ">=200" }, fx: { cash: -200, hush_otis: "money" }, beats: [["say", "otis", "Two hundred. Film's gone up."], ["think", "He gave me the envelope and a biscuit. He'd have done it for the biscuit."]] },
      { t: "Come to dinner, Otis. As a who.", if: { charm: ">=5" }, fx: { affair_otis: true, hush_otis: "love", charm: 1, heat: 5 }, beats: [["do", "me", "flirt"], ["wait", 1.4], ["say", "otis", "...Is this one of those? People say I miss them."], ["say", "me", "It's one of those."], ["do", "otis", "shy"], ["fx", "hearts"], ["say", "otis", "Good. Yes. I've two kettles."]] },
      { t: "Crop me out, and I'll carry your tripod", fx: { hush_otis: "favour", energy: -15, friend_otis: 2 }, beats: [["say", "otis", "Cliff. Tuesday. Wind."], ["think", "It was Tuesday, it was a cliff, and there was wind. He never says a word too many."]] },
      { t: "Hang them up. I look happy.", fx: { hush_otis: "truth", rep: 1 }, beats: [["wait", 0.8], ["say", "otis", "You do. All eleven.", "nod"]] },
    ]],
  ] },
  wit_otis2: { set: "studio", time: "night", beats: [
    ["put", "otis", "left", "proud"], ["put", "ruby", "backR", "think"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "soft"],
    ["if", { affair_otis: true }, [
      ["say", "otis", "Exhibition. Twelve volcanoes. Number thirteen's you. Asleep. By the kettles."], ["do", "me", "surprise"], ["say", "ruby", "Darling, it's the only one with any lava in it."],
      ["choice", [
        { t: "Leave it up. I look peaceful.", fx: { heat: 12, mag: 1, friend_otis: 1 }, beats: [["say", "otis", "Title's 'Dormant'."], ["fx", "phones"], ["say", "ruby", "Not for long, once the others read the catalogue.", "laugh"]] },
        { t: "Otis. We should go back to being friends.", fx: { affair_otis: false, friend_otis: 2, heat: -10 }, beats: [["wait", 1], ["say", "otis", "Right. Keep the mug.", "nod"], ["say", "otis", "It was a good eleven weeks. I noticed all of it."]] },
        { t: "Kiss him under number thirteen", fx: { heat: 8, charm: 1 }, beats: [["do", "me", "kiss", "otis"], ["fx", "hearts"], ["say", "ruby", "I'm still in the room, you know. Take your time.", "laugh"]] },
      ]]],
      [["say", "ruby", "A magazine rang him. They wanted the backgrounds, darling. He told them the film was fogged.", "applaud"], ["say", "otis", "It was fogged. I breathed on it."], ["set", { rep: 2 }],
       ["choice", [
         { t: "Otis, you old romantic", fx: { friend_otis: 1 }, beats: [["say", "otis", "It was cold. I was breathing anyway.", "shy"]] },
         { t: "What did they offer you?", fx: { friend_otis: 1 }, beats: [["say", "otis", "A volcano calendar. ...It hurt."]] },
       ]]]],
  ] },

  wit_quist: { set: "clinic", time: "day", beats: [
    ["put", "quist", "right", "idle"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "quist", "Your heart rate went up three times while you read your messages. Three names, three speeds."], ["say", "me", "Isn't there something about doctors not telling?", "crossed"],
    ["say", "quist", "I can't tell a soul. But my receptionist has ears, a sister, and a hair salon."], ["cam", "close", "me"],
    ["choice", [
      { t: "A little something for the receptionist", if: { cash: ">=250" }, fx: { cash: -250, hush_quist: "money" }, beats: [["say", "quist", "She'll be thrilled. She'll wonder what it's for. She'll ask everyone what it could be for.", "think"]] },
      { t: "Have dinner with me. Bring the ferns.", if: { charm: ">=6" }, fx: { affair_quist: true, hush_quist: "love", charm: 1, heat: 5 }, beats: [["do", "me", "flirt"], ["do", "quist", "surprise"], ["say", "quist", "You're not my patient on Sundays. I checked the rules in March. In case.", "shy"], ["do", "me", "cheek_kiss", "quist"], ["fx", "hearts"]] },
      { t: "I'll water the ferns while you're away", fx: { hush_quist: "favour", energy: -10, rep: 1 }, beats: [["say", "quist", "All sixty-one? Each by name? ...I'll have a word with the receptionist. A short one."]] },
      { t: "Tell the salon. I'd like the good version.", fx: { hush_quist: "told", heat: 8, fame: 2, charm: 1 }, beats: [["say", "quist", "Which is the good version?"], ["say", "me", "The one where I'm taller.", "proud"]] },
    ]],
  ] },
  wit_quist2: { set: "clinic", time: "night", beats: [
    ["put", "quist", "left", "crossed"], ["enter", "me", "mid", "offR"], ["cam", "two", "quist"], ["music", "tense"],
    ["if", { affair_quist: true }, [
      ["say", "quist", "I've named three new cacti after your other friends. I'm quite calm about it."], ["think", "One of them had a small bandage on. It wasn't a calm sort of bandage."],
      ["say", "quist", "I'm not good at sharing. I'm good at precise. Tell me precisely what I am."],
      ["choice", [
        { t: "You're Sundays. And I love Sundays.", fx: { heat: 5, charm: 1 }, beats: [["wait", 1], ["say", "quist", "Then I'll take Sundays, and I'll water the cacti. One of them. The other two can manage.", "nod"]] },
        { t: "You're right. It isn't fair on you.", fx: { affair_quist: false, rep: 2, heat: -10 }, beats: [["do", "me", "hug", "quist"], ["say", "quist", "That was clean. I admire a clean edge. It heals in ten days."]] },
        { t: "Buy her the rarest orchid in town", if: { cash: ">=300" }, fx: { cash: -300, orchid: true }, beats: [["do", "quist", "cry"], ["say", "quist", "It's called 'Patience'. You did that on purpose."]] },
      ]]],
      [["say", "quist", "My receptionist's had a promotion. She tells people nothing now. It's in her title."], ["if", { hush_quist: "favour" }, [["say", "quist", "And the ferns lean towards the door when they hear heels. I'm almost jealous.", "laugh"]]],
       ["choice", [
         { t: "Say hello to the ferns", fx: { energy: 8 }, beats: [["do", "me", "wave"], ["think", "One of them definitely waved back."]] },
         { t: "And what does the salon say?", fx: { fame: 1 }, beats: [["say", "quist", "That you're very tall.", "laugh"]] },
       ]]]],
  ] },

  wit_bruno: { set: "club", time: "night", beats: [
    ["put", "bruno", "right", "cheers"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "club"],
    ["say", "bruno", "I saw you! By the coats! And then I saw you by the OTHER coats! With another coat!"], ["say", "me", "Say it a bit louder, Bruno, there's a man in Portugal who missed it.", "angry"],
    ["say", "bruno", "I'm a tomb. I'm a very popular tomb. People say things to me and I say them to people."], ["cam", "close", "me"],
    ["choice", [
      { t: "Dance with me, tomb. Dinner after.", if: { charm: ">=4" }, fx: { affair_bruno: true, hush_bruno: "love", charm: 1, heat: 6 }, beats: [["do", "me", "dance"], ["do", "bruno", "dance"], ["fx", "hearts"], ["say", "bruno", "With ME? Is there a form? I'll sign it! I'll sign it twice!", "surprise"], ["do", "me", "laugh"]] },
      { t: "Three hundred. For the tomb's upkeep.", if: { cash: ">=300" }, fx: { cash: -300, hush_bruno: "money" }, beats: [["say", "bruno", "I've got money! I've got a POND! ...But nobody's ever tipped me before.", "shy"]] },
      { t: "Tell me about the pears instead", fx: { hush_bruno: "favour", energy: -20 }, beats: [["do", "bruno", "explain"], ["narr", "Two hours and eleven varieties later, he had forgotten the coats, the club and his car."]] },
      { t: "It was a very cold night. I needed coats.", fx: { hush_bruno: "none", heat: 8 }, beats: [["say", "bruno", "That makes sense! I'll tell everyone it was the cold!", "nod"], ["do", "me", "surprise"]] },
    ]],
  ] },
  wit_bruno2: { set: "club", time: "day", beats: [
    ["put", "bruno", "left", "proud"], ["enter", "me", "mid", "offR"], ["cam", "two", "bruno"], ["music", "soft"],
    ["if", { affair_bruno: true }, [
      ["say", "bruno", "I've written a press release! 'Bruno Falk and friend confirm happiness.' You're the friend!"], ["do", "me", "surprise"], ["say", "me", "Has it GONE anywhere?", "plead"], ["say", "bruno", "Only to the printer. And my mother."],
      ["choice", [
        { t: "Eat the press release, Bruno", fx: { heat: 6, charm: 1 }, beats: [["wait", 0.8], ["say", "bruno", "It's quite good, actually. It needs salt."], ["think", "He ate all of it. I had to go and sit down, I was so nearly in love."]] },
        { t: "I can't be your headline. I'm sorry.", fx: { affair_bruno: false, rep: 1, heat: -8 }, beats: [["wait", 1], ["say", "bruno", "That's all right. I'm very resilient. I'm made of orchard.", "shy"], ["do", "me", "hug", "bruno"]] },
        { t: "Send it. Change 'friend' to 'one of them'.", fx: { rep: -4, fame: 4, heat: -15 }, beats: [["say", "bruno", "'One of them'! It's got MYSTERY!", "applaud"], ["fx", "phones"]] },
      ]]],
      [["say", "bruno", "I told nobody! I told nobody SO well that eleven people asked me what I wasn't telling them!"], ["set", { heat: 6 }],
       ["choice", [
         { t: "Bruno, next time just say 'pears'", fx: { charm: 1 }, beats: [["say", "bruno", "Pears. Pears! It's perfect. It's what I'd say anyway."]] },
         { t: "And what did you tell the eleven?", fx: { fame: 1, rep: -1 }, beats: [["say", "bruno", "That it was about coats. And love. And the harbour. Hardly anything."]] },
       ]]]],
  ] },

  wit_ottilie: { set: "atelier", time: "night", beats: [
    ["put", "ottilie", "right", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "ottilie", "My velvet tells me you were hugged on Monday by wool and on Friday by leather."], ["say", "me", "Your velvet talks too much.", "flirt"],
    ["say", "ottilie", "Velvet remembers every hand. It's why I never married in it."], ["cam", "close", "me"],
    ["choice", [
      { t: "And what would silk remember, Ottilie?", if: { charm: ">=8" }, fx: { affair_ottilie: true, hush_ottilie: "love", charm: 1, heat: 5 }, beats: [["do", "me", "flirt"], ["wait", 1.2], ["say", "ottilie", "I'm sixty-three, child. Silk remembers EVERYTHING.", "laugh"], ["say", "ottilie", "Friday. Eight. I'll cook. I burn things magnificently."], ["do", "ottilie", "cheek_kiss", "me"], ["fx", "hearts"]] },
      { t: "Let me sort your button drawers. All night.", fx: { hush_ottilie: "favour", job_w_ottilie: true }, beats: [["say", "ottilie", "There are eleven thousand. They've been waiting for somebody discreet.", "applaud"]] },
      { t: "Your velvet's got moth", fx: { hush_ottilie: "none", charm: 1, heat: -5 }, beats: [["do", "ottilie", "surprise"], ["say", "ottilie", "WHERE? ...Oh. Oh, that was well played.", "laugh"]] },
      { t: "It's true. I don't know how to choose.", fx: { hush_ottilie: "truth", rep: 1 }, beats: [["say", "ottilie", "I chose cloth over people for forty years. I'm warm, and I'm by myself.", "shy"]] },
    ]],
  ] },
  wit_ottilie2: { set: "atelier", time: "day", beats: [
    ["put", "ottilie", "left", "proud"], ["put", "tess", "backR", "idle"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "soft"],
    ["if", { affair_ottilie: true }, [
      ["say", "ottilie", "Come here. I've done something reckless. I've given you a drawer.", "point"], ["say", "tess", "She emptied it herself. It took her two days. She talked to every ribbon."], ["think", "I live out of three toothbrush glasses. Nobody's ever given me a drawer."],
      ["choice", [
        { t: "Put one thing in it. A red reel of thread.", fx: { rep: 1, charm: 1, ott_drawer: true }, beats: [["cam", "close", "ottilie"], ["wait", 1], ["say", "ottilie", "Red. Of course it's red.", "cry"], ["think", "I thought she'd laugh. I'd no idea what I'd said."]] },
        { t: "I'm not a drawer person, Ottilie", fx: { affair_ottilie: false, heat: -10 }, beats: [["say", "ottilie", "No. The good ones go home in a dressing gown.", "nod"], ["think", "She said it very quietly, and not to me."]] },
        { t: "Fill it with sandwiches for Tess", fx: { friend_tess: 1, charm: 1 }, beats: [["do", "ottilie", "surprise"], ["say", "tess", "There's one with egg.", "cheers"], ["say", "ottilie", "In the RIBBON drawer. ...Is there another with egg?"]] },
      ]]],
      [["say", "ottilie", "A lady at lunch tried to tell me about your evenings. I told her about her zip.", "crossed"], ["set", { rep: 2 }],
       ["choice", [
         { t: "What was wrong with her zip?", beats: [["say", "ottilie", "Nothing. But she'll never sit easily again.", "laugh"]] },
         { t: "You didn't have to do that", fx: { friend_ottilie: 1 }, beats: [["say", "ottilie", "Nobody did it for a friend of mine once. I've had time to think it over.", "shy"]] },
       ]]]],
  ] },

  wit_ruby: { set: "studio", time: "night", beats: [
    ["put", "ruby", "seatA", "sit_cross"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "ruby", "Darling, you've a flower from one, a scarf from another, and somebody's biro behind your ear."], ["do", "me", "shy"],
    ["say", "ruby", "I've juggled. You want a system. I had a system. It was called Kevin."], ["cam", "close", "me"],
    ["choice", [
      { t: "Dinner, Ruby? You seem to know the ropes.", if: { charm: ">=3" }, fx: { hush_ruby: "none", friend_ruby: 1 }, beats: [["do", "me", "flirt"], ["do", "ruby", "laugh"], ["say", "ruby", "Darling, no! I've SEEN your timetable! But ask me again when I'm eighty."]] },
      { t: "I'll babysit. Thursday. Crabs and all.", fx: { hush_ruby: "favour", energy: -20, friend_ruby: 2 }, beats: [["say", "ruby", "A whole Thursday? I could sleep. I could be HORIZONTAL and nobody'd photograph it.", "surprise"], ["think", "He beat me at eleven games. He invented nine of them."]] },
      { t: "Teach me the system", fx: { hush_ruby: "truth", charm: 1 }, beats: [["say", "ruby", "Rule one: same restaurant, different waiters. Rule two: never, ever invent an aunt.", "explain"]] },
      { t: "A hundred and fifty, and we never spoke", if: { cash: ">=150" }, fx: { hush_ruby: "none", friend_ruby: -1 }, beats: [["wait", 1], ["say", "ruby", "Put it away, darling. That's a fee. I'm your friend. Don't mix up my drawers."]] },
    ]],
  ] },
  wit_ruby2: { set: "beach", time: "day", beats: [
    ["put", "ruby", "left", "phone"], ["enter", "me", "mid", "offR"], ["cam", "two", "ruby"], ["music", "soft"],
    ["say", "ruby", "One of yours rang me. Wanted to know where you were on Saturday."], ["do", "me", "surprise"],
    ["if", { hush_ruby: "favour" }, [["say", "ruby", "I put the boy on. He told him a whole film about sharks. Forty minutes. The man hung up a changed person.", "laugh"], ["set", { heat: -12, friend_ruby: 1 }]],
      [["say", "ruby", "I said you were with me, darling. Now I need to know what we DID, because I said 'pottery'.", "shy"], ["set", { pottery: true }]]],
    ["choice", [
      { t: "I owe you. Properly. With cake.", fx: { friend_ruby: 1, cash: -20 }, beats: [["say", "ruby", "Make it two. He's named one of the crabs after you. It walks off early."]] },
      { t: "Which one of mine?", fx: { heat: 3 }, beats: [["say", "ruby", "The one with the lovely voice. ...That doesn't narrow it down, does it? Oh, darling."]] },
    ]],
  ] },

  wit_lexi: { set: "agency", time: "day", beats: [
    ["put", "lexi", "seatB", "phone"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "lexi", "Sweetheart, I've made a graph of your love life. It's up forty percent on last quarter."], ["say", "me", "Who ELSE has seen the graph?", "surprise"],
    ["say", "lexi", "Me and the cloud. And possibly a man called Trevor who looks after the cloud."], ["cam", "close", "me"],
    ["choice", [
      { t: "Dinner? You could be a bar on the graph.", if: { charm: ">=3" }, fx: { hush_lexi: "none", friend_lexi: 1 }, beats: [["do", "me", "flirt"], ["do", "lexi", "laugh"], ["say", "lexi", "Petal, I'm flattered, and I'd want exclusivity, a rider, and Wednesdays. You've no Wednesdays."]] },
      { t: "Name your fee. In writing.", if: { cash: ">=300" }, fx: { cash: -300, hush_lexi: "money", rep: 1 }, beats: [["say", "lexi", "Three hundred, one page, no clause fourteen. THIS is how adults keep a secret.", "write"]] },
      { t: "I'll do your vitamin gummies. For nothing.", fx: { hush_lexi: "favour", job_w_lexi: true }, beats: [["say", "lexi", "The ones that taste of carpet? Sweetheart. That's not a favour. That's love."]] },
      { t: "Post the graph. Label the axes.", fx: { hush_lexi: "told", inf: 3, rep: -4, heat: -25 }, beats: [["wait", 0.8], ["say", "lexi", "The x is Tuesday. The y is WHY. Nine hundred thousand likes. You're a statistician!", "applaud"]] },
    ]],
  ] },
  wit_lexi2: { set: "club", time: "night", beats: [
    ["put", "lexi", "right", "idle"], ["enter", "me", "mid", "offL"], ["cam", "two", "lexi"], ["music", "club"],
    ["if", { hush_lexi: "money" }, [["say", "lexi", "A gossip channel offered ten times your fee. I read them clause two. They cried. I kept the recording.", "proud"], ["set", { friend_lexi: 1, heat: -10 }]],
      [["say", "lexi", "Somebody asked me live, in front of four million, if you're a heartbreaker."], ["say", "me", "What did you say?", "plead"], ["say", "lexi", "I said, 'Sweetheart, she's a busy woman with an excellent memory for birthdays.'", "wave"], ["set", { inf: 1, heat: -5 }]]],
    ["choice", [
      { t: "I don't know anybody's birthday", fx: { charm: 1 }, beats: [["say", "lexi", "You'd better learn. They've all just sent me theirs.", "phone"]] },
      { t: "You're a very good friend, Lexi", fx: { friend_lexi: 1 }, beats: [["say", "lexi", "I know. I've got it in a contract with myself.", "shy"]] },
    ]],
    ["do", "me", "selfie", "lexi"], ["fx", "flash"],
  ] },

  wit_tess: { set: "bar", time: "night", beats: [
    ["put", "tess", "left", "idle"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "bar"],
    ["say", "tess", "Somebody rang the bar asking for you. Then somebody else did. They were both very polite about it."], ["do", "me", "surprise"],
    ["say", "tess", "I said you were in the cellar. We haven't got a cellar. Can I ask one question?"], ["cam", "close", "tess"],
    ["say", "tess", "Do they know they're being polite to each other?"], ["cam", "close", "me"],
    ["choice", [
      { t: "No. And they mustn't. Please, Tess.", fx: { hush_tess: "favour", tess_cellar: true, friend_tess: 1 }, beats: [["say", "tess", "Then I'll need to know what's IN the cellar. If they ask.", "write"], ["say", "me", "Turnips."], ["say", "tess", "Turnips.", "nod"]] },
      { t: "Here's sixty. For the telephone.", if: { cash: ">=60" }, fx: { cash: -60, hush_tess: "money" }, beats: [["say", "tess", "It only cost twenty pence. I'll put the rest in a jar with your name on it.", "shy"]] },
      { t: "They will by Sunday. You're right.", fx: { hush_tess: "truth", rep: 2, heat: -12 }, beats: [["say", "tess", "I didn't say anything."], ["say", "me", "I know. You're very loud about it.", "laugh"]] },
    ]],
  ] },
  wit_tess2: { set: "bar", time: "day", beats: [
    ["put", "tess", "right", "proud"], ["put", "gus", "backL", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "bar"],
    ["if", { hush_tess: "favour" }, [["say", "gus", "Since when have we got a CELLAR? A man's just asked to see my turnips!", "surprise"], ["say", "tess", "I told him they were resting."], ["set", { heat: -10, friend_tess: 1 }]],
      [["if", { hush_tess: "money" }, [["say", "tess", "Your jar's got nineteen pounds in it now. People keep adding. They think it's for a statue.", "shy"], ["set", { cash: 90 }]], [["say", "tess", "One of them came by. He said, 'She told me herself.' He left a big tip. He wasn't sad. He was sort of tall."], ["set", { rep: 2 }]]]]],
    ["choice", [
      { t: "Tess, you're wasted on plates", fx: { friend_tess: 1 }, beats: [["say", "tess", "That's what the plates say.", "laugh"]] },
      { t: "Go down and look at the turnips, Gus", fx: { charm: 1 }, beats: [["say", "gus", "I've been here thirty years! I'd have NOTICED a downstairs!"], ["exit", "gus", "offR"], ["think", "He was gone for an hour. He came back with a turnip. We've never asked."]] },
    ]],
  ] },

  wit_anselm: { set: "atelier", time: "day", beats: [
    ["put", "anselm", "right", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "anselm", "Somebody bought a bracelet for {name}. An hour later, somebody else did. The same bracelet."], ["do", "me", "surprise"],
    ["say", "anselm", "I engraved both. 'To the only one.' My hand shook on the second 'only'."], ["cam", "close", "me"],
    ["choice", [
      { t: "I'll buy one back. For your trouble.", if: { cash: ">=350" }, fx: { cash: -350, hush_anselm: "money" }, beats: [["say", "anselm", "A sale is the most honourable form of silence. I'll wrap it. In plain paper.", "nod"]] },
      { t: "Close early. Let me take you dancing.", if: { charm: ">=4" }, fx: { hush_anselm: "none", charm: 1, anselm_flattered: true }, beats: [["do", "me", "flirt"], ["do", "anselm", "shy"], ["wait", 1.2], ["say", "anselm", "Madam. I haven't blushed since the Portuguese crown. But I'm married."], ["say", "me", "To whom?"], ["say", "anselm", "Four walls, two safes and a bell. She'd know. She always knows.", "proud"]] },
      { t: "Wear your diamonds for you. No fee.", fx: { hush_anselm: "favour", job_w_anselm: true }, beats: [["say", "anselm", "Usually I hire a cushion. The cushion will be hurt.", "applaud"]] },
      { t: "They're both right. One bracelet each arm.", fx: { hush_anselm: "truth", heat: 5 }, beats: [["say", "anselm", "...That's balanced, actually. As a composition, I can't fault it.", "nod"]] },
    ]],
  ] },

  wit_paloma: { set: "beach", time: "sunset", beats: [
    ["put", "paloma", "right", "crossed"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "paloma", "With my telescope I see seagulls, whales, and you. You're the only one who's always with company."], ["say", "me", "Did you ever see a whale?", "crossed"],
    ["say", "paloma", "Never. The boat's tied up. I get sick when it so much as THINKS about the sea.", "shy"], ["cam", "close", "me"],
    ["choice", [
      { t: "Show me the telescope. After dark.", if: { charm: ">=5" }, fx: { affair_paloma: true, hush_paloma: "love", charm: 1, heat: 5 }, beats: [["do", "me", "flirt"], ["do", "paloma", "surprise"], ["say", "paloma", "I've been pointing it at you for a month, hoping you'd wave.", "laugh"], ["do", "me", "hold_hands", "paloma"], ["fx", "hearts"]] },
      { t: "Point it at the birds. I'll feed your cat.", fx: { hush_paloma: "favour", energy: -10 }, beats: [["say", "paloma", "Which cat?"], ["think", "There's a cat living on that boat. She'd never met it. They get on very well now."], ["set", { rep: 1 }]] },
      { t: "Five hundred for the lens cap", if: { cash: ">=500" }, fx: { cash: -500, hush_paloma: "money" }, beats: [["say", "paloma", "I own a yacht, dear. That's a sandwich. ...But I do like a woman who tries to pay.", "laugh"]] },
      { t: "Wave at her", fx: { hush_paloma: "truth", charm: 1 }, beats: [["do", "me", "wave"], ["say", "paloma", "Oh. It's much less fun when you wave BACK.", "shy"]] },
    ]],
  ] },
  wit_paloma2: { set: "beach", time: "night", beats: [
    ["put", "paloma", "left", "think"], ["enter", "me", "mid", "offR"], ["cam", "two", "paloma"], ["music", "soft"],
    ["if", { affair_paloma: true }, [
      ["say", "paloma", "I've done it. I've untied her. I thought, if we really left, you'd only have ME to have dinner with."], ["do", "me", "surprise"], ["say", "me", "Paloma. You're green.", "think"], ["say", "paloma", "We've gone nine metres. I've never been so ill or so in love."],
      ["choice", [
        { t: "Hold her hat, and row us back", fx: { energy: -15, charm: 1, rep: 1 }, beats: [["do", "me", "hold_hands", "paloma"], ["say", "paloma", "Nine metres. I'll tell everyone it was Capri.", "laugh"]] },
        { t: "I can't be somebody's whole sea", fx: { affair_paloma: false, rep: 2, heat: -8 }, beats: [["wait", 1], ["say", "paloma", "No. That's fair. I can't even manage the real one.", "shy"], ["do", "me", "hug", "paloma"]] },
      ]]],
      [["say", "paloma", "Men with cameras offered to rent my deck. For the view of your front door."], ["say", "paloma", "I said yes. I took the money. I let them set up. And then I told the cat.", "laugh"], ["set", { heat: -12, rep: 1 }],
       ["choice", [
         { t: "What did the cat do?", beats: [["say", "paloma", "What cats do. In a very expensive lens."]] },
         { t: "You're a dangerous woman, Paloma", fx: { charm: 1 }, beats: [["say", "paloma", "Only on land.", "proud"]] },
       ]]]],
  ] },

  // ---------------------------------------------------------------- the ones nobody can buy
  wit_mum2: { set: "home", time: "day", beats: [
    ["put", "mum", "right", "idle"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["if", { hush_mum: "truth" }, [["say", "mum", "Two of them came. On the same Sunday. I'd told them different Sundays. One can't read, and one can't wait."], ["do", "me", "surprise"], ["say", "me", "What did you DO?"], ["say", "mum", "Gave them a sheet each and showed them how to fold it. You can't quarrel folding a sheet.", "laugh"], ["set", { heat: -10, rep: 2 }]],
      [["say", "mum", "I washed it. The jacket. I didn't ask it anything.", "shrug"], ["wait", 1], ["think", "It was on the chair, folded, sleeves in. She folds things like that when she's sad."]]],
    ["choice", [
      { t: "Sit down. I want to tell you properly.", fx: { hush_mum: "truth", friend_mum: 2, heat: -10 }, beats: [["do", "me", "hold_hands", "mum"], ["say", "mum", "You start. I'll do the buttons. I listen better with a button."]] },
      { t: "Teach me to fold a sheet", fx: { friend_mum: 1, energy: 10 }, beats: [["say", "mum", "Corners first. Then you walk towards each other. That's all it is, love. That's all any of it is."]] },
    ]],
  ] },
  wit_gus2: { set: "bar", time: "day", beats: [
    ["put", "gus", "left", "think"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "bar"],
    ["if", { hush_gus: "truth" }, [["say", "gus", "A lady with a notebook asked me about you. I said you were a dark horse with many strings. She wrote it DOWN!", "proud"], ["set", { rep: 2, heat: -8 }], ["think", "She'd printed it, too. Nobody has ever worked out what it means."]],
      [["say", "gus", "I'm still not cross. I'm the most not cross I've ever been.", "crossed"], ["think", "There was a hundred on the bar, under a glass. He'd ironed it."]]],
    ["choice", [
      { t: "I'm sorry I tried to pay you, Gus", fx: { friend_gus: 2, hush_gus: "truth", rep: 2, heat: -10 }, beats: [["do", "me", "hug", "gus"], ["say", "gus", "You can't buy a friend, love. You can only rent one, and I'm not for rent. I've got a cellar."]] },
      { t: "Give me a cloth. I'll do the glasses.", fx: { friend_gus: 1, energy: -10, hush_gus: "truth" }, beats: [["say", "gus", "That's how your mum said sorry, too. She was wrong about a parrot.", "laugh"]] },
    ]],
  ] },
  wit_rosa: { set: "agency", time: "night", beats: [
    ["put", "rosa", "right", "crossed"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["say", "rosa", "Two cars. One street. Both with their lamps on for you."], ["say", "me", "You just happened to be passing?", "crossed"], ["say", "rosa", "I happen for a living."], ["cam", "close", "me"],
    ["choice", [
      { t: "How much, Rosa?", if: { cash: ">=200" }, fx: { hush_rosa: "none", rep: -6, heat: 10 }, beats: [["wait", 1.4], ["say", "rosa", "I found you by looking at a hem. Don't show me the lining if it's that."], ["do", "me", "shy"], ["think", "She said it so quietly that I put the purse away as if it were hot."]] },
      { t: "Tonic, three limes, and my best smile", fx: { hush_rosa: "none", rep: -3, heat: 5 }, beats: [["do", "me", "flirt"], ["say", "rosa", "That's a good smile. It's sold cars. I haven't got a licence.", "shake_head"]] },
      { t: "Yes. I like being waited for.", fx: { hush_rosa: "truth", rep: 3, heat: -20 }, beats: [["wait", 0.8], ["say", "rosa", "That I believe. Tell them, then. A person can wait for a tram. They can't wait for a rumour.", "nod"]] },
    ]],
    ["exit", "rosa", "offR"],
  ] },
  wit_imani: { set: "school", time: "day", beats: [
    ["put", "imani", "seatA", "sit"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["say", "imani", "You're leaning. Left on Mondays, right on Thursdays. A body leans towards who it's just come from."], ["do", "me", "surprise"], ["cam", "close", "me"],
    ["choice", [
      { t: "What would it cost for me to stand straight?", if: { cash: ">=200" }, fx: { hush_imani: "none", rep: -5, friend_imani: -1, energy: -15 }, beats: [["wait", 1], ["say", "imani", "A man once put money on that very floor. I married him. Forty laps."], ["think", "I did the forty laps. I also left the money. She posted it back with a stamp I had to pay for."]] },
      { t: "I'll clean the mirrors for a month", fx: { hush_imani: "none", energy: -20, rep: -2 }, beats: [["say", "imani", "You'd have to look in them.", "sit_cross"], ["do", "me", "shy"]] },
      { t: "I don't know how to stand in the middle", fx: { hush_imani: "truth", rep: 2, skill: 1, walk: 1, heat: -15 }, beats: [["walk", "imani", "right"], ["say", "imani", "There. That's a sentence. Feet under you, not under them. Again."], ["do", "me", "hip"], ["think", "I stood in the middle for eleven minutes. It's quieter there than I thought."]] },
    ]],
  ] },
  wit_mum: { set: "home", time: "sunset", beats: [
    ["put", "mum", "seatA", "sit_lean"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "soft"],
    ["say", "mum", "There's sawdust in this cuff, ink on that one, and somebody's sugar in the pocket."], ["say", "me", "You went through my pockets?", "surprise"], ["say", "mum", "I went through your washing. Pockets happen."], ["cam", "close", "me"],
    ["choice", [
      { t: "Put money in the biscuit tin. Say nothing.", if: { cash: ">=100" }, fx: { hush_mum: "none", friend_mum: -1, rep: -2 }, beats: [["wait", 1.2], ["say", "mum", "Is that for the gas, or for me?"], ["do", "me", "shy"], ["say", "mum", "Take it out again, love. That tin's only ever had biscuits and good news."]] },
      { t: "It's Lola's jacket", fx: { hush_mum: "none", heat: 6, friend_mum: -1 }, beats: [["say", "mum", "It's got your name in it. I put it there. In red.", "sit_sad"]] },
      { t: "I'm seeing more than one person, Mum", fx: { hush_mum: "truth", friend_mum: 2, heat: -20, energy: 10 }, beats: [["wait", 1], ["say", "mum", "Do they eat?"], ["say", "me", "...They eat."], ["say", "mum", "Bring them on different Sundays, then. I've only the four chairs.", "laugh"]] },
    ]],
    ["do", "mum", "nod"],
  ] },
  wit_gus: { set: "bar", time: "night", beats: [
    ["put", "gus", "right", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "bar"],
    ["think", "If anybody in the world can be talked round, it's Gus. He once bought a karaoke machine from a priest."],
    ["say", "gus", "I saw you Tuesday. And Wednesday. I don't want to put two and two in the same basket."], ["cam", "close", "me"],
    ["choice", [
      { t: "A hundred for the darts fund, Gus?", if: { cash: ">=100" }, fx: { hush_gus: "none", rep: -5, heat: 8, friend_gus: -1 }, beats: [["wait", 1.4], ["say", "gus", "I've kept a thing for twenty-four years. Nobody paid me. You'd be the first who tried.", "shy"], ["do", "me", "surprise"], ["say", "gus", "I'm not cross. I'm going to go and be not cross in the kitchen."], ["exit", "gus", "offR"], ["think", "He told the whole bar how much he wasn't telling them. He was so upset he did it twice."]] },
      { t: "Gus, you're a handsome man. Forget it?", fx: { hush_gus: "none", heat: 5 }, beats: [["do", "me", "flirt"], ["say", "gus", "Is it your EYE again? Tess! The eyewash!"], ["think", "By midnight half the harbour knew I had two boyfriends and an infection."], ["set", { rep: -2 }]] },
      { t: "Two and two's four, Gus. You saw right.", fx: { hush_gus: "truth", friend_gus: 2, heat: -18, rep: 1 }, beats: [["say", "gus", "Well then! That's that locked up and swallowed. Soup?", "nod"], ["think", "And that was all. I've never seen a door close so gently."]] },
    ]],
  ] },

  // ================================================================ TWO OF THEM, ONE ROOM: romances that meet by chance
  meet_lift: { set: "agency", time: "night", beats: [
    ["put", "mateo", "left", "crossed"], ["put", "leo", "right", "think"], ["cam", "wide"], ["music", "tense"],
    ["narr", "The agency lift has been stuck for an hour and ten minutes. It has just been opened."],
    ["enter", "me", "mid", "offL"], ["do", "me", "surprise"],
    ["say", "leo", "{name}! This is Mateo. He's explained hinges to me. We've become extremely close."], ["say", "mateo", "He gave me half a mint. We talked about women."],
    ["say", "leo", "His is remarkable. She leaves before the end of things."], ["wait", 1], ["say", "mateo", "...His does that too.", "think"], ["cam", "close", "me"],
    ["choice", [
      { t: "There's a lot of it about", fx: { heat: 10, charm: 1 }, beats: [["do", "me", "shrug"], ["say", "leo", "Is there? I thought I'd discovered it.", "shy"], ["exit", "leo", "offR"], ["say", "mateo", "He's got your lipstick on his collar. I've got it on my pencil. I'm only a carpenter, but I can measure.", "crossed"], ["set", { love_mateo: -1 }]] },
      { t: "It's me. I'm the one who leaves.", fx: { rep: 4, heat: -25 }, beats: [["wait", 1], ["say", "mateo", "Well. Good taste, both of us.", "shy"], ["say", "leo", "I'd shake your hand, but I believe we've already shared a mint."], ["think", "They went for a beer. Together. Nobody asked me."]] },
      { t: "Step in, press the button, let it close", fx: { energy: -10, wild: 1, heat: 5 }, beats: [["fx", "shake"], ["cam", "wide"], ["say", "leo", "Ah. It's stuck again.", "laugh"], ["narr", "Forty more minutes. All three of them learned a very great deal about hinges."]] },
    ]],
    ["fx", "fade"],
  ] },
  meet_soup: { set: "cafe", time: "night", beats: [
    ["put", "emily", "seatA", "sit_lean"], ["put", "leo", "seatC", "sit_cross"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "tense"],
    ["think", "Emily's at table two. Leo's at table three. I told both of them eight o'clock. I told both of them HERE."],
    ["say", "emily", "You're late! I've drawn the man at the next table. He looks as if he's waiting for someone wonderful.", "sit_lean"],
    ["say", "leo", "I am! She's always late. It gives an evening a second act."], ["wait", 0.8], ["say", "emily", "...That's funny. So does mine."], ["cam", "close", "me"],
    ["choice", [
      { t: "Pull up a chair between the tables. Sit.", fx: { rep: 3, heat: -15, charm: 1 }, beats: [["walk", "me", "seatB"], ["do", "me", "sit_cross"], ["wait", 1], ["say", "leo", "I see. We've been overbooked."], ["say", "emily", "I'm keeping the drawing. I'm changing the caption.", "sit_lean"], ["think", "It was the most honest soup I've ever had. Nobody spoke for nine minutes. Then all of us did."]] },
      { t: "Eat two dinners. Say 'powder room' a lot.", fx: { energy: -20, heat: 12, wild: 1 }, beats: [["exit", "me", "offR"], ["wait", 0.6], ["enter", "me", "mid", "offL"], ["say", "me", "Sorry! There's a queue.", "wave"], ["think", "Eleven trips. The waiter wrote a poem about it. It's his best."]] },
      { t: "Walk straight out through the kitchen", fx: { love_emily: -1, love_leo: -1, heat: 4 }, beats: [["exit", "me", "offL"], ["wait", 1], ["say", "leo", "She leaves before the end, you know."], ["say", "emily", "That was before the BEGINNING.", "sit_sad"]] },
    ]],
    ["fx", "fade"],
  ] },
  meet_encore: { set: "penthouse", time: "night", beats: [
    ["put", "leo", "seatA", "sit_lean"], ["put", "dario", "backR", "talk"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "leo", "I've hired you a serenade. He was very cheap. He says he only knows one song about one girl."], ["do", "me", "surprise"],
    ["say", "dario", "Evening, madam. I don't believe we've met. I believe I've left a toothbrush somewhere near you."], ["cam", "close", "me"],
    ["think", "He's playing my exit. Leo's humming along to my own exit."],
    ["choice", [
      { t: "Dance with Leo. Look at Dario.", fx: { heat: 10, charm: 1, drift: 1 }, beats: [["walk", "leo", "left"], ["do", "me", "dance"], ["do", "leo", "dance"], ["wait", 1], ["say", "dario", "I'd planned to play till ten. I find I've run out of breath.", "shy"], ["exit", "dario", "offR"]] },
      { t: "Leo, this is Dario. Dario, he pays late.", fx: { rep: 3, heat: -15 }, beats: [["say", "leo", "You KNOW each other. How well?"], ["say", "dario", "In E flat."], ["wait", 0.8], ["say", "leo", "I've no idea what that means, and I'm devastated."], ["do", "leo", "laugh"]] },
      { t: "Send them both home and keep the balcony", fx: { energy: 15, drift: 1 }, beats: [["do", "me", "wave"], ["exit", "dario", "offR"], ["say", "leo", "It's my balcony."], ["say", "me", "I know. I won't be long.", "look_back"]] },
    ]],
    ["fx", "fade"],
  ] },

  // ---------------------------------------------------------------- everything comes out: once badly, once oddly well
  out_cards: { set: "hall", time: "night", beats: [
    ["put", "cass", "right", "write"], ["put", "dot", "seatB", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["narr", "The Thorne Agency's annual dinner. Four hundred guests, and small white cards beside every plate."],
    ["say", "cass", "We've had a slight difficulty with the seating, my dear. Several gentlemen and ladies wrote 'plus one'."], ["say", "cass", "They all wrote the same one.", "point"],
    ["fx", "phones"], ["cam", "close", "me"], ["think", "One long table. Every card reads 'Guest of {name}'. The cards are taking their coats off."],
    ["if", { love_mateo: ">=1", hurt_mateo: false }, [["enter", "mateo", "left", "offL"], ["say", "mateo", "I wore the good jumper for this.", "shrug"], ["wait", 0.8], ["exit", "mateo", "offL"]]],
    ["if", { love_leo: ">=1" }, [["enter", "leo", "left", "offL"], ["say", "leo", "I thought I was the scandal. I'm a footnote.", "shy"], ["exit", "leo", "offL"]]],
    ["if", { affair_bruno: true }, [["enter", "bruno", "left", "offL"], ["say", "bruno", "I'VE GOT ELEVEN PEARS IN MY POCKETS AND NOBODY TO GIVE THEM TO!", "cry"], ["exit", "bruno", "offL"]]],
    ["if", { any: [{ affair_quist: true }, { affair_ottilie: true }, { affair_paloma: true }, { affair_otis: true }, { affair_dario: true }] }, [["think", "At the far end, somebody I'd really liked folded a napkin in four, and left without a word."]]],
    ["say", "dot", "Would you like to say anything? It's going in either way, lamb."],
    ["choice", [
      { t: "I never lied. I just never finished.", fx: { rep: -10, fame: 6 }, beats: [["do", "me", "proud"], ["say", "dot", "That's the headline AND the epitaph.", "write"]] },
      { t: "Pay for the dinner. All four hundred.", if: { cash: ">=1200" }, fx: { cash: -1200, rep: -6, fame: 3 }, beats: [["say", "cass", "How gallant. I'll have the bill itemised. By heart."]] },
      { t: "Find each of them. Say sorry on the stairs.", fx: { rep: -7, energy: -30, sorry_stairs: true }, beats: [["exit", "me", "offL"], ["wait", 1], ["narr", "Five flights. She caught up with every one of them. It took until two in the morning."], ["enter", "me", "mid", "offL"], ["do", "me", "cry"], ["think", "Nobody shouted. I'd have given anything for a shout."]] },
    ]],
    ["set", { all_out: "badly", heat: -100, affair_bruno: false, affair_quist: false, affair_ottilie: false, affair_paloma: false, affair_otis: false, affair_dario: false, love_leo: -1, love_mateo: -1, love_emily: -1 }],
    ["music", "sad"], ["think", "By morning, three contracts were 'under review'. That's a polite word for the bin."], ["set", { cash: -300 }], ["fx", "fade"],
  ] },
  out_team: { set: "bar", time: "night", beats: [
    ["put", "gus", "backR", "proud"], ["put", "tess", "right", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "bar"],
    ["narr", "The Halfway, quiz night. A new team has signed up. Nobody on it had met before Tuesday."],
    ["say", "tess", "They all asked if you were in the cellar. So I sat them at one table. I'm sorry. It was the only table.", "shy"],
    ["do", "me", "surprise"], ["say", "gus", "They're WINNING! They know everything! Hinges! Engines! Jam! It's like a very handsome encyclopaedia!"],
    ["cam", "close", "me"], ["think", "They've got a team name. It's on the blackboard. 'The Dentists.'"],
    ["say", "tess", "One of them asked if you'd be angry. Another one said, 'She'll look at the door. Then she'll come over.'"],
    ["do", "me", "look_back"], ["wait", 1],
    ["choice", [
      { t: "Come over. Bring a chair.", fx: { rep: 6, charm: 2 }, beats: [["do", "me", "cheers"], ["fx", "confetti"], ["say", "gus", "Final question! Who here has been to the dentist this month?", "point"], ["think", "Every hand at the table. Including mine. We got the point."]] },
      { t: "'I'm sorry. I should have told you all.'", fx: { rep: 9 }, beats: [["do", "me", "shy"], ["wait", 1], ["say", "tess", "They say it's all right. They say they'd never have met each other.", "nod"], ["say", "gus", "And they want to know the capital of Peru!"]] },
      { t: "Look at the door", fx: { rep: 2, walk: 1 }, beats: [["walk", "me", "left"], ["do", "me", "look_back"], ["say", "tess", "He won the bet. There was a bet."], ["walk", "me", "mid"], ["do", "me", "laugh"]] },
    ]],
    ["set", { all_out: "well", heat: -100, fame: 3 }],
    ["say", "gus", "They've booked every Wednesday! They've got a GROUP CHAT! It's mostly about gutters!"], ["cam", "orbit", "me"],
    ["think", "I'd been so careful that they should never be in one room. It turns out it was the nicest room I'd ever made."], ["fx", "fade"],
  ] },

  rand_letters: { set: "loft", time: "morning", beats: [
    ["put", "yuna", "left", "write"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "soft"],
    ["say", "yuna", "There's post. It's all from people who aren't speaking to you. There's rather a lot of it."],
    ["if", { sorry_stairs: true }, [["think", "'You ran down five flights to say it. Nobody's ever run after me before.' No name. I knew the hand."], ["set", { rep: 6 }]],
      [["think", "Most of them were place cards. My own name, eleven times, posted back to me one by one."], ["set", { rep: 1 }]]],
    ["choice", [
      { t: "Answer every single one. By hand.", fx: { rep: 6, energy: -20 }, beats: [["do", "me", "write"], ["say", "yuna", "You've got ink on your nose. It looks honest.", "nod"]] },
      { t: "Pin them up. Next to the good reviews.", fx: { rep: 3, charm: 1 }, beats: [["say", "yuna", "The bad ones are better written. Isn't that annoying?"]] },
    ]],
  ] },

  // ---------------------------------------------------------------- two more mornings
  rand_orchard: { set: "beach", time: "morning", beats: [
    ["put", "bruno", "right", "proud"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["narr", "Bruno's orchard runs down to the sea. He says it's because he's complicated."],
    ["say", "bruno", "This one's called Conference. This one's Comice. This one's my mother's. We don't touch that one."], ["say", "me", "Bruno, you haven't talked about yourself for an hour.", "surprise"],
    ["say", "bruno", "Haven't I? How awful. How was it?", "shy"], ["cam", "two", "bruno"],
    ["choice", [
      { t: "Lovely. Stay quiet. Come here.", fx: { morn_bruno: true, drift: 1, energy: -10 }, beats: [["do", "me", "kiss", "bruno"], ["fx", "hearts"], ["fx", "fade"], ["narr", "The next day, under the Comice. Two coffee cups, and a pear cut exactly in half."], ["think", "He'd given me the half with the stalk. He told me it was the better half. He told me in a whisper."]] },
      { t: "Lovely. Now tell me about the pears.", fx: { charm: 1, energy: 5 }, beats: [["do", "bruno", "explain"], ["think", "Forty-one varieties. I fell asleep at nineteen. When I woke up he was at thirty, whispering."]] },
      { t: "I ought to go. This is getting nice.", fx: { affair_bruno: false, rep: 1 }, beats: [["do", "me", "cheek_kiss", "bruno"], ["say", "bruno", "People don't usually leave BECAUSE it's nice. That's new. I'll think about that.", "think"]] },
    ]],
  ] },
  rand_shelf: { set: "loft", time: "sunset", beats: [
    ["put", "mateo", "right", "proud"], ["enter", "me", "mid", "offL"], ["cam", "two", "mateo"], ["music", "soft"],
    ["say", "mateo", "I built the shelf."], ["say", "me", "There wasn't a shelf, Mateo.", "laugh"], ["say", "mateo", "No. So I had to. It was getting silly."], ["cam", "close", "mateo"],
    ["say", "mateo", "It's got room for two cups. I didn't measure it for that. I noticed after.", "shy"],
    ["choice", [
      { t: "Put two cups on it. See if it holds.", fx: { morn_mateo: true, love_mateo: 1, drift: 1 }, beats: [["do", "me", "kiss", "mateo"], ["fx", "hearts"], ["fx", "fade"], ["narr", "It held. In the morning there was coffee in both of them."], ["think", "He asked whose the green toothbrush was. I said it came with the flat."]] },
      { t: "Put plates on it. It's a shelf.", fx: { rep: 1, love_mateo: 1 }, beats: [["say", "mateo", "Plates. Yes. That's... it's very good for plates.", "nod"]] },
      { t: "Hang my calendar over it", fx: { charm: 1 }, beats: [["wait", 1], ["say", "mateo", "That's a lot of dentists, {name}.", "think"], ["do", "me", "shy"]] },
    ]],
  ] },

  // ================================================================ FOUR MORE PARTIES
  party_yacht: { set: "beach", time: "night", beats: [
    ["put", "paloma", "right", "cheers"], ["put", "ruby", "backL", "dance"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "club"],
    ["narr", "A yacht with nine cabins, two bars and four thick ropes. It has never left the quay."],
    ["if", { met_paloma: true }, [["say", "paloma", "You again! Good. The others keep asking when we sail."]], [["say", "paloma", "Paloma Serrat. It's my boat. Please don't rock it. I've had an olive."]]],
    ["choice", [
      { t: "Dance on the bow. Gently.", fx: { charm: 2, fame: 1 }, beats: [["do", "me", "dance"], ["fx", "phones"], ["say", "paloma", "GENTLY! Oh. Oh no. Keep going. I'll look at the horizon.", "surprise"]] },
      { t: "Hide the captain's hat. He wants to sail.", fx: { paloma_owes: true, charm: 1 }, beats: [["say", "ruby", "It suits you, darling. Now we answer to you.", "laugh"], ["say", "paloma", "You've saved my dinner. All four courses of it.", "applaud"]] },
      { t: "Untie one rope. Just to see her face.", fx: { wild: 1, rep: -1, rope: true }, beats: [["fx", "shake"], ["say", "paloma", "We've MOVED! I felt it! It was a hand's breadth! Fetch a priest!", "plead"], ["do", "ruby", "laugh"]] },
    ]],
    ["set", { met_paloma: true, wild: 1, energy: -20, charm: 1, heat: 2 }], ["fx", "confetti"],
  ] },
  party_casino: { set: "penthouse", time: "night", beats: [
    ["put", "anselm", "right", "crossed"], ["put", "bruno", "left", "talk"], ["enter", "me", "mid", "offL"], ["cam", "orbit", "me"], ["music", "club"],
    ["narr", "Casino night, for charity. Nobody has said which charity."],
    ["if", { wearing: "*_lame" }, [["say", "bruno", "She's come as the JACKPOT!", "surprise"], ["set", { charm: 1, fame: 1 }]]],
    ["say", "anselm", "Anselm Roth. Jewels. I don't gamble, madam. I only come to see what people pawn."],
    ["choice", [
      { t: "Two hundred on red. It runs in the family.", if: { cash: ">=200" }, fx: { cash: 200, charm: 1 }, beats: [["fx", "spotlight"], ["wait", 1], ["say", "bruno", "RED! She's done it! She's bought and SOLD us!", "cheers"], ["think", "Small, small, long. That's how I stacked the chips."]] },
      { t: "Two hundred on 'odd'. For Vesna.", if: { cash: ">=200" }, fx: { cash: -200, friend_vesna: 1 }, beats: [["fx", "spotlight"], ["wait", 1], ["say", "anselm", "Even. I'm sorry."], ["think", "Vesna told me afterwards she'd have said even. She'd have had a list of reasons."]] },
      { t: "Blow on everybody else's dice", fx: { charm: 2, cash: 60 }, beats: [["do", "me", "flirt"], ["say", "bruno", "I've lost four thousand and never had a nicer time!", "laugh"]] },
      { t: "Ask Anselm what people pawn", fx: { friend_anselm: 1 }, beats: [["say", "anselm", "Rings, mostly. Then they come back for them. That's the part I open the shop for."]] },
    ]],
    ["set", { met_anselm: true, wild: 1, energy: -15, heat: 2 }], ["fx", "phones"],
  ] },
  party_view: { set: "hall", time: "night", beats: [
    ["put", "otis", "left", "crossed"], ["put", "dot", "right", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["narr", "A private view. White walls, warm wine, and a great deal of nodding."],
    ["if", { own: "body:hourglass" }, [["say", "dot", "Two critics have just reviewed you by mistake. 'Bold. Moves around the room.' They were quite right.", "laugh"], ["set", { fame: 1 }]]],
    ["say", "otis", "That one's a fire extinguisher. They've sold it."],
    ["choice", [
      { t: "Stand on a plinth and hold a pose", fx: { charm: 1, fame: 2 }, beats: [["do", "me", "hip"], ["fx", "phones"], ["wait", 1], ["say", "dot", "You've been offered for. Eleven thousand. By a dentist.", "surprise"]] },
      { t: "Explain the fire extinguisher to everyone", fx: { charm: 2, rep: 1 }, beats: [["do", "me", "explain"], ["say", "me", "It's about the fire we carry, and where to hang it."], ["say", "otis", "They're crying. Look. That man's crying."]] },
      { t: "Stand with Otis and say nothing at all", fx: { friend_otis: 2, energy: 10 }, beats: [["wait", 1.4], ["say", "otis", "Best conversation I've had all year.", "nod"]] },
    ]],
    ["set", { wild: 1, energy: -10, charm: 1 }], ["fx", "flash"],
  ] },
  party_pool: { set: "penthouse", time: "night", beats: [
    ["put", "lexi", "left", "wave"], ["put", "yuna", "backR", "surprise"], ["enter", "me", "mid", "offL"], ["cam", "low", "me"], ["music", "club"],
    ["narr", "A pool on a roof, forty floors up. It is lit from underneath, like a good idea."],
    ["say", "yuna", "There's a man whose whole JOB is towels. I've had six. I just wanted to see him happy."],
    ["choice", [
      { t: "Walk the edge of the pool like a runway", fx: { walk: 1, charm: 1, fame: 1 }, beats: [["walk", "me", "right"], ["do", "me", "look_back"], ["fx", "phones"], ["say", "lexi", "Don't fall! ...Actually, sweetheart, DO fall, I'm live.", "phone"], ["walk", "me", "mid"]] },
      { t: "Fall in. Beautifully. On purpose.", fx: { inf: 2, energy: -10, sea_swim: true }, beats: [["exit", "me", "offR"], ["fx", "shake"], ["say", "yuna", "She did that on PURPOSE! That's the most expensive splash I've ever seen!", "applaud"], ["enter", "me", "mid", "offR"], ["do", "me", "proud"]] },
      { t: "Tip the towel man. A lot.", if: { cash: ">=80" }, fx: { cash: -80, rep: 3 }, beats: [["say", "yuna", "He's folded you a swan. He's folded you a SWAN! He says it's his resignation. He's opening a shop."]] },
      { t: "Float, look up, and answer nobody", fx: { energy: 15, drift: 1 }, beats: [["think", "Four phones buzzed on four different towels. All mine. The stars didn't ask me a thing."]] },
    ]],
    ["set", { wild: 1, energy: -15, charm: 1 }], ["fx", "confetti"],
  ] },

  // ================================================================ PREMIUM WORK
  gig_perfume: { set: "studio", time: "day", beats: [
    ["put", "otis", "backR", "camera"], ["put", "bruno", "right", "proud"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["if", { perfume_done: true }, [["say", "bruno", "It sold out! In airports! People are missing their planes on PURPOSE to smell like you!", "cheers"], ["say", "otis", "Same light. Same you. Different flask."]],
      [["say", "bruno", "I've made a perfume! It's called Orchard! It's my childhood, in a bottle, with a very naughty top note!"], ["do", "me", "think"], ["say", "me", "It's pears, Bruno.", "nod"], ["say", "bruno", "It's COMPLICATED pears."]]],
    ["say", "bruno", "Quist's clinic sent a bouquet to the bottle. It's got your curves. It was only a tube before!", "applaud"],
    ["choice", [
      { t: "Look at the bottle as if it owed me money", fx: { charm: 1 }, beats: [["do", "me", "hip"], ["say", "otis", "Yes. That."]] },
      { t: "Smell it. Remember somebody.", fx: { mag: 1 }, beats: [["do", "me", "think"], ["wait", 0.8], ["say", "otis", "Who was that?"], ["say", "me", "I'm deciding.", "flirt"]] },
    ]],
    ["set", { perfume_done: true }],
  ] },
  gig_launch: { set: "hall", time: "night", beats: [
    ["put", "cass", "right", "applaud"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "triumph"],
    ["if", { launch_done: true }, [["say", "cass", "They've asked for you again. By name, and by silhouette. The glasses are still that shape."]],
      [["say", "cass", "A champagne house has redesigned its glass, my dear. They sent the drawing to Dr. Quist, for accuracy."], ["say", "me", "I'm a GLASS?", "surprise"], ["say", "cass", "You're six hundred thousand glasses. I've asked for a percentage of the stems."]]],
    ["choice", [
      { t: "How much of the stems is mine?", fx: { cash: 150, rep: 1 }, beats: [["do", "me", "crossed"], ["say", "cass", "...I'd rather hoped you'd be too dazzled to ask.", "shy"]] },
      { t: "Walk the tower of glasses. Don't breathe.", fx: { walk: 1, fame: 1 }, beats: [["walk", "me", "back"], ["do", "me", "proud"], ["walk", "me", "mid"], ["think", "Four hundred glasses. Not one of them even rang."]] },
    ]],
    ["set", { launch_done: true }],
  ] },
  gig_yacht: { set: "beach", time: "sunset", beats: [
    ["put", "paloma", "right", "wave"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["if", { yacht_done: true }, [["if", { rope: true }, [["say", "paloma", "Somebody untied a rope once. I count them every night now. Four. FOUR.", "crossed"]]], ["say", "paloma", "The ships came back! Three! They say the harbour light's never been so good. It's you, and that gold!", "laugh"]],
      [["say", "paloma", "I want a show on the deck. The deck stays HERE. The gold can be as loud as it likes."], ["say", "me", "A yacht show on a yacht that doesn't move.", "think"], ["say", "paloma", "I'd call it dignified."], ["fx", "phones"], ["think", "Two ferries changed course for the gold. They thought it was the lighthouse."]]],
    ["choice", [
      { t: "Wave the ferries in", fx: { fame: 1, inf: 1 }, beats: [["do", "me", "wave"], ["fx", "shake"], ["say", "paloma", "They're making WAVES! Somebody hold my hand! Somebody hold my LUNCH!"]] },
      { t: "Hold Paloma's elbow the whole way round", fx: { rep: 1, charm: 1 }, beats: [["do", "me", "link_arms", "paloma"], ["say", "paloma", "I've been round it. The whole deck. I've never seen the back before!", "surprise"]] },
    ]],
    ["if", { paloma_owes: true }, [["say", "paloma", "And this is for the captain's hat. I've never forgotten the hat."], ["set", { cash: 250, paloma_owes: false }]]], ["set", { yacht_done: true, met_paloma: true }],
  ] },
  gig_revue: { set: "backstage", time: "night", beats: [
    ["put", "vesna", "left", "crossed"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "triumph"],
    ["if", { revue_done: true }, [["say", "vesna", "They have added a stair. And a camel. The camel has a dressing room."]],
      [["narr", "A revue in the desert. Four hours by plane, nineteen steps down, and a hat that weighs as much as a child."], ["say", "vesna", "Nineteen stairs. No rail. The hat pulls left. Nobody here looks at the hat.", "point"], ["do", "me", "laugh"]]],
    ["say", "vesna", "They clap when you LEAVE. I have never seen it. They clap the back.", "surprise"],
    ["choice", [
      { t: "Then I'll leave very slowly", fx: { charm: 1, walk: 1 }, beats: [["do", "me", "look_back"], ["say", "vesna", "Forty-one seconds for nineteen steps. That is not a walk. That is a novel."]] },
      { t: "Let's leave together. Twice.", fx: { friend_vesna: 1 }, beats: [["do", "me", "link_arms", "vesna"], ["say", "vesna", "They want us to do it on Sundays as well. I have said yes. I have said YES, {name}.", "laugh"]] },
    ]],
    ["set", { revue_done: true }],
  ] },
  gig_video: { set: "club", time: "night", beats: [
    ["put", "lexi", "right", "dance"], ["enter", "me", "mid", "offL"], ["cam", "low", "me"], ["music", "club"],
    ["if", { video_done: true }, [["say", "lexi", "Part two! You come back from the dead! You weren't dead, but the comments decided you were.", "explain"]],
      [["say", "lexi", "The song's called 'Read It First'. You're the clause. You come through the smoke and I sign you."], ["say", "me", "I'm a CLAUSE?", "surprise"], ["say", "lexi", "The good one, sweetheart. The one that lets me out."]]],
    ["choice", [
      { t: "Come through the smoke on the wrong beat", fx: { charm: 1, inf: 1 }, beats: [["do", "me", "dance"], ["fx", "flash"], ["say", "lexi", "Half a second late AGAIN. They'll be doing it in weddings by June.", "applaud"]] },
      { t: "Kick the smoke machine. It's sulking.", fx: { friend_lexi: 1 }, beats: [["fx", "shake"], ["fx", "confetti"], ["say", "lexi", "That's not smoke. That's last year's confetti. KEEP ROLLING!", "laugh"]] },
    ]],
    ["set", { video_done: true }],
  ] },
  gig_cars: { set: "street", time: "day", beats: [
    ["put", "emily", "left", "think"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "soft"],
    ["if", { cars_done: true }, [["say", "emily", "They've asked for us both this year. You for the bonnet, me for the bit where it won't start."]],
      [["narr", "The car salon. Two hundred engines, and one mechanic who has come to laugh at them."], ["say", "emily", "They want you to lean on it as if you'd just driven it across a continent. It hasn't got a battery in."], ["do", "me", "laugh"]]],
    ["choice", [
      { t: "Lean on it, and tell buyers what's wrong", fx: { rep: 2, engines: true }, beats: [["do", "me", "explain"], ["say", "me", "Loose bracket, third bolt. If it rattles, it's talking."], ["say", "emily", "I've never been so proud of anyone in heels.", "applaud"]] },
      { t: "Say it goes from nought to dinner in four", fx: { charm: 1, cash: 100 }, beats: [["do", "me", "flirt"], ["think", "They sold nine. None of the buyers could tell you what colour."]] },
    ]],
    ["set", { cars_done: true }],
  ] },
  gig_jewel: { set: "atelier", time: "night", beats: [
    ["put", "anselm", "right", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["if", { jewel_done: true }, [["say", "anselm", "The Northern Tear asked for you. I speak for it. It doesn't speak to other people."]],
      [["say", "anselm", "The Northern Tear. Forty carats. Three queens, two divorces, one goose."], ["say", "me", "A GOOSE?", "surprise"], ["say", "anselm", "It's a long story. The goose lived. It was very proud afterwards."]]],
    ["if", { anselm_flattered: true }, [["say", "anselm", "I told the shop about the dancing. She's forgiven us both. The bell's been a little cold.", "shy"], ["set", { anselm_flattered: false }]]], ["say", "anselm", "It has only ever sat on velvet. Tonight it will learn about curves. Forgive me. I'm nervous for it."],
    ["choice", [
      { t: "Hello, stone. I'm {name}. Don't be scared.", fx: { friend_anselm: 1 }, beats: [["wait", 0.8], ["say", "anselm", "...It's never caught the light on that side before.", "cry"]] },
      { t: "What if I sneeze?", fx: { charm: 1 }, beats: [["say", "anselm", "Then history will say you had a cold."], ["do", "me", "laugh"]] },
    ]],
    ["set", { jewel_done: true, met_anselm: true }],
  ] },
  gig_pinup: { set: "studio", time: "day", beats: [
    ["put", "ruby", "left", "hip"], ["put", "otis", "backR", "camera"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "soft"],
    ["if", { pinup_done: true }, [["say", "ruby", "New calendar, darling. The garages want fourteen months. They don't want it to end."]],
      [["say", "ruby", "Twelve months, one garter, and a garage in every town. My first cheque was a calendar. I was February."], ["say", "otis", "It was a leap year."]]],
    ["choice", [
      { t: "I'd like to be the month with the ham", fx: { charm: 1 }, beats: [["say", "ruby", "Which month's got a HAM?"], ["say", "me", "All of them, where I come from.", "laugh"]] },
      { t: "We choose the pictures. Not the garages.", fx: { friend_ruby: 1, rep: 2 }, beats: [["do", "ruby", "applaud"], ["say", "otis", "I vote yes. I'm holding the camera."]] },
    ]],
    ["set", { pinup_done: true }],
  ] },
  gig_opera: { set: "hall", time: "day", beats: [
    ["put", "quist", "right", "proud"], ["enter", "me", "mid", "offL"], ["cam", "low", "me"], ["music", "triumph"],
    ["if", { opera_done: true }, [["say", "quist", "Second season. The baritone's asked not to stand next to you. He says nobody hears him.", "laugh"]],
      [["narr", "The opera needs a goddess for act three. No lines. She has to come down on a cloud and be believed."], ["say", "quist", "I called that page Opera for a joke. And now look. They've asked if I do architecture."], ["do", "me", "laugh"]]],
    ["choice", [
      { t: "Come down on the cloud. Forgive them all.", fx: { fame: 1, charm: 1 }, beats: [["do", "me", "proud"], ["fx", "spotlight"], ["think", "Two thousand people stopped coughing. The conductor lost his place. I helped him find it."]] },
      { t: "Tell the cloud's mechanic to eat something", fx: { rep: 2, energy: 5 }, beats: [["say", "me", "He's pulling me up on an empty stomach, Doctor."], ["say", "quist", "You've sent him to lunch. The goddess has sent the cloud to LUNCH."]] },
    ]],
    ["set", { opera_done: true }],
  ] },
  job_favour: { set: "agency", time: "day", beats: [
    ["put", "yuna", "left", "write"], ["enter", "me", "mid", "offR"], ["cam", "two", "yuna"], ["music", "soft"],
    ["say", "yuna", "It says here you're working for nothing today. Is that a mistake? I can cross it out."], ["say", "me", "No. It's the price of somebody's bad memory.", "shrug"],
    ["choice", [
      { t: "Best free day's work they've ever had", fx: { rep: 1 }, beats: [["do", "me", "proud"], ["say", "yuna", "I work for nothing all the time. I never thought of being proud of it!"]] },
      { t: "Come along. There's always a buffet.", fx: { friend_yuna: 1 }, beats: [["do", "yuna", "cheers"], ["say", "yuna", "I'm bringing the bag with the big pocket."]] },
    ]],
  ] },

  // ================================================================ BEAUTIFUL, UNNECESSARY THINGS
  buy_piano: { set: "agency", time: "day", beats: [
    ["put", "anselm", "right", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["narr", "An auction of 'effects from a penthouse'. Lot nineteen is large, black, and has a wine ring on the lid."],
    ["think", "I know that ring. I made that ring."], ["say", "anselm", "The seller didn't like it. He said he liked having had it. Do I hear any advance?"],
    ["choice", [
      { t: "Me. And he's never to know.", fx: { piano_secret: true, rep: 1 }, beats: [["do", "me", "point"], ["say", "anselm", "Sold. To a lady who doesn't play, for a gentleman who can't."]] },
      { t: "Me. Ring him now and tell him.", fx: { love_leo: 1 }, beats: [["do", "me", "phone"], ["wait", 1], ["think", "He didn't say anything for a while. Then: 'Is she all right? Did they wrap her feet?'"]] },
    ]],
    ["say", "anselm", "One warning. There's a man in the third row who's been told he can play. He's asked for your address."],
  ] },
  buy_car: { set: "street", time: "day", beats: [
    ["put", "bruno", "right", "crossed"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["say", "bruno", "I'm doing a friend's showroom. It's a very serious car. We don't sell it to just anybody who walks in."], ["do", "me", "hip"], ["wait", 1],
    ["say", "me", "I came down nineteen steps in the desert under a hat like a chandelier. Four thousand people stood up.", "flirt"], ["say", "bruno", "...That was YOU? I stood up! I stood up FIRST!", "surprise"],
    ["choice", [
      { t: "Then get the door for me, Bruno", fx: { charm: 1 }, beats: [["do", "bruno", "applaud"], ["say", "bruno", "It's got a FRIDGE in it! I'll put a pear in!"]] },
      { t: "Let me hear it first. Start the engine.", fx: { engines: true, rep: 1 }, beats: [["fx", "shake"], ["do", "me", "think"], ["say", "me", "Quick rattle. Loose screw. That's three hundred off."], ["set", { cash: 300 }], ["say", "bruno", "Who TAUGHT you that?"]] },
    ]],
  ] },
  buy_painting: { set: "hall", time: "day", beats: [
    ["put", "anselm", "left", "think"], ["enter", "me", "mid", "offR"], ["cam", "two", "anselm"], ["music", "soft"],
    ["say", "anselm", "'Woman Leaving a Party'. Artist unknown. It isn't signed. I'm told that's very chic."], ["do", "me", "look_back"],
    ["think", "It's a back, turning a bit too early. I looked at it until the lights went off. They're on a timer."],
    ["choice", [
      { t: "It's crooked", fx: { rep: 1 }, beats: [["say", "anselm", "The picture?"], ["say", "me", "The party. She's right to go.", "nod"]] },
      { t: "Buy it before I know why", fx: { charm: 1 }, beats: [["say", "anselm", "The only honest reason, madam. The others are investments."]] },
    ]],
  ] },
  buy_statue: { set: "atelier", time: "day", beats: [
    ["put", "ottilie", "right", "applaud"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "triumph"],
    ["say", "ottilie", "The sculptor asked for a goddess. I gave him your measurements. He asked if they were in metres."], ["do", "me", "laugh"],
    ["say", "ottilie", "He's cast you in gold with your arms up. You look as if you'd just won, or just seen a mouse."],
    ["choice", [
      { t: "Won. Definitely won.", fx: { charm: 1 }, beats: [["do", "me", "proud"], ["say", "ottilie", "That's what the mouse says."]] },
      { t: "Both. It was a very good mouse.", fx: { rep: 1 }, beats: [["say", "ottilie", "I'd forgotten one could laugh in front of bronze.", "laugh"]] },
    ]],
    ["think", "It's going in the window. The postman's going to have opinions."],
  ] },
  buy_pearl: { set: "atelier", time: "night", beats: [
    ["put", "anselm", "right", "crossed"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["say", "anselm", "We're closed, madam. We are closed to people who are 'just looking'."], ["do", "me", "proud"], ["wait", 1], ["fx", "phones"],
    ["think", "Four people had followed me in from the street. They weren't looking at the window."],
    ["say", "anselm", "...I see that I'm open.", "surprise"], ["cam", "close", "me"],
    ["choice", [
      { t: "Now I'M just looking", fx: { charm: 1 }, beats: [["do", "me", "flirt"], ["say", "anselm", "Take all the time in the world. Take the chair. Take MY chair."]] },
      { t: "Everything in the case. One at a time.", fx: { fame: 1, energy: -5 }, beats: [["narr", "Two hours. He brought out every single thing he had. She bought the first one."], ["say", "anselm", "I deserved that.", "shy"]] },
    ]],
    ["set", { met_anselm: true }],
  ] },
  buy_bar: { set: "bar", time: "day", beats: [
    ["put", "gus", "right", "think"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "bar"],
    ["say", "gus", "You want a bar. At HOME. Next to the bed. That's not a bar, love, that's a warning."], ["do", "me", "laugh"], ["say", "gus", "I'll build it. Mateo'll build it. I'll hold the torch."],
    ["choice", [
      { t: "Give it one plank that shakes", fx: { friend_gus: 1, home_plank: true }, beats: [["say", "gus", "The third one?"], ["say", "me", "Obviously the third one.", "nod"]] },
      { t: "Who do I make drinks for, Gus?", fx: { charm: 1 }, beats: [["say", "gus", "First rule of a bar: they turn up. Second rule: you wish they hadn't. Third rule: you miss them."]] },
    ]],
  ] },
  buy_horse: { set: "beach", time: "morning", beats: [
    ["put", "paloma", "right", "proud"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "paloma", "You can't have a whole one. You can have a leg. The back left. It's the clever one."], ["say", "me", "I own a LEG of a racehorse?", "surprise"],
    ["say", "paloma", "He's called Insufficient Data. He's never won. But he loses with such posture."],
    ["choice", [
      { t: "Teach the leg to turn early", fx: { walk: 1, horse_taught: true }, beats: [["do", "me", "explain"], ["wait", 0.8], ["say", "paloma", "He's looking at your hips. He's... good heavens, he's got it."]] },
      { t: "Bring him a carrot and no advice", fx: { rep: 1 }, beats: [["say", "paloma", "Nobody's ever not given him advice. Look at him. He's in love."]] },
    ]],
    ["set", { met_paloma: true }],
  ] },

  // ---------------------------------------------------------------- the small print of luxury
  lux_piano: { set: "penthouse", time: "night", beats: [
    ["put", "bruno", "seatA", "sit"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"], ["fx", "shake"],
    ["narr", "Eleven at night. Somebody is in the flat, playing something with all of his fingers and none of his ears."],
    ["say", "me", "Bruno. How did you get IN?", "crossed"], ["say", "bruno", "I told the doorman I was the tuner! I AM the tuner! Emotionally!"],
    ["choice", [
      { t: "Charge the neighbours to make him stop", fx: { cash: 180, charm: 1 }, beats: [["do", "me", "proud"], ["think", "Nine doors, twenty each. The old lady in 4B gave more, if he'd stop for good."]] },
      { t: "Sit down and teach him one real tune", fx: { rep: 2, energy: -10 }, beats: [["say", "bruno", "That's it? It's only four notes!"], ["say", "me", "You've been playing the other eighty-four, Bruno.", "laugh"]] },
      { t: "Sell him a key to the piano. Just the piano.", fx: { cash: 400, heat: 4 }, beats: [["say", "bruno", "My own KEY! I'm in the KEY of... is it C?", "sit"], ["say", "me", "It's nearly always C."]] },
    ]],
  ] },
  lux_aquarium: { set: "loft", time: "morning", beats: [
    ["put", "yuna", "left", "shy"], ["enter", "me", "mid", "offR"], ["cam", "wide"], ["music", "tense"],
    ["say", "yuna", "I only came to feed them. There were nine. Now there's one. And he's... he's quite big.", "surprise"], ["do", "me", "surprise"],
    ["say", "me", "The man said they were FRIENDS!"], ["say", "yuna", "I think he was friends with all of them. One after the other."],
    ["choice", [
      { t: "Call him Cassian", fx: { charm: 1, fish: "cassian" }, beats: [["say", "yuna", "He's opened his mouth. He's going to charge us for the water.", "laugh"]] },
      { t: "Buy him his own, smaller, stricter tank", if: { cash: ">=200" }, fx: { cash: -200, rep: 1 }, beats: [["think", "He sits in it like a man in a waiting room. Yuna reads him his rights every morning."]] },
      { t: "Give him to Dot. She'll like the story.", fx: { friend_dot: 1, fame: 1 }, beats: [["think", "She's put him by her typewriter. She says he's the only source who never rings back."]] },
    ]],
  ] },
  lux_painting: { set: "hall", time: "day", beats: [
    ["put", "dot", "right", "write"], ["put", "otis", "left", "shy"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "tense"],
    ["if", { dot_dinner: true }, [["say", "dot", "I still think about that dinner. I'd still print it. Both can be true, lamb.", "shy"]]], ["say", "dot", "I had 'Woman Leaving a Party' looked at. It's fifty years too young for its frame."], ["do", "me", "surprise"], ["say", "me", "It's a fake?"], ["wait", 1],
    ["say", "otis", "...Mine.", "shy"], ["say", "me", "You PAINT, Otis?", "surprise"], ["say", "otis", "Once. From a print. Lamp flare. A back. Couldn't stop thinking about it."],
    ["choice", [
      { t: "Then it's not a fake. It's an Otis.", fx: { friend_otis: 2, mag: 1, rep: 2 }, beats: [["say", "dot", "The only one in existence. That's worth MORE, you know.", "applaud"], ["do", "otis", "nod"]] },
      { t: "I'd like my money back", fx: { cash: 1500, friend_otis: -1 }, beats: [["say", "otis", "Fair. Spent it on a volcano. Can pay in instalments."], ["think", "I kept the picture. I took the money and I kept the picture. I'm not proud of the order."]] },
    ]],
    ["if", { done: "m_mum" }, [["think", "A back, turning a little early. I know exactly whose. She rings me on Sundays about vegetables."]], [["think", "A back, turning a little early. I'd have known her anywhere. I just didn't know where from."]]],
  ] },
  lux_statue: { set: "street", time: "day", beats: [
    ["put", "lola", "left", "laugh"], ["put", "gus", "right", "proud"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "lola", "There's a QUEUE outside your window! They're touching the glass for luck! Somebody left a candle!"], ["do", "me", "surprise"],
    ["say", "gus", "A lad rubbed it before his driving test and passed! He'd failed nine times! He can't even see out of one side!"],
    ["choice", [
      { t: "Put out a jar for the harbour school", fx: { rep: 4, statue_saint: true }, beats: [["say", "lola", "Santa {name} of the Third Plank. I'd light one to that.", "cheers"]] },
      { t: "Sell little gold copies", fx: { cash: 500, rep: -2, fame: 2 }, beats: [["say", "gus", "I'll take nine! For the dartboard! NEAR the dartboard!", "surprise"]] },
      { t: "Draw the curtains", fx: { energy: 10 }, beats: [["think", "They sang outside until ten. In three parts. It was honestly quite good."]] },
    ]],
  ] },
  lux_horse: { set: "beach", time: "sunset", beats: [
    ["put", "paloma", "right", "surprise"], ["put", "vesna", "left", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "triumph"],
    ["if", { horse_taught: true }, [["say", "paloma", "He WON! He was last, and then he turned early! He cut the whole corner! The judges are still arguing!"], ["set", { cash: 1400 }], ["say", "vesna", "Your leg came in first. The other three belong to other people.", "nod"]],
      [["say", "paloma", "He lost by a street. But he stopped, looked back over his shoulder, and nobody watched the winner."], ["say", "vesna", "The vet's bill is divided by four. Your leg is the expensive one."], ["set", { cash: -160, fame: 1 }]]],
    ["choice", [
      { t: "Which leg do we celebrate with?", fx: { charm: 1 }, beats: [["say", "vesna", "I have brought one carrot. It is cut in quarters."]] },
      { t: "Give my share to the stable girl", fx: { rep: 3, cash: -100 }, beats: [["say", "paloma", "She's crying. The horse is crying. I'm on dry land and I'M crying.", "cry"]] },
    ]],
  ] },
  lux_telescope: { set: "penthouse", time: "night", beats: [
    ["put", "vesna", "right", "write"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "vesna", "I came to count stars. I have stopped at four thousand. One of them was a window."], ["say", "me", "Whose window?", "surprise"],
    ["if", { quiet_voice: true }, [["say", "vesna", "The agency. Mister Thorne is reading out loud from a green book, to nobody. He does the voices."]], [["say", "vesna", "The agency. Mister Thorne is dancing. By himself. He is quite light on his feet."]]],
    ["choice", [
      { t: "Let me see. Oh. Oh, that's sad.", fx: { rep: 1, saw_cass: true }, beats: [["wait", 1], ["think", "I'd wanted something to use against him. I got something else. I put the cap back on."]] },
      { t: "Take a picture. For a rainy day.", fx: { charm: 1, heat: 4, cass_dances: true }, beats: [["do", "me", "camera"], ["say", "vesna", "He has seen the flash. He has bowed."]] },
    ]],
  ] },
  rand_salon: { set: "atelier", time: "day", beats: [
    ["put", "anselm", "right", "think"], ["put", "lexi", "left", "phone"], ["enter", "me", "mid", "offL"], ["cam", "wide"], ["music", "soft"],
    ["say", "anselm", "A lady returned a necklace. She saw you wear it, and says it's been 'used up'."], ["do", "me", "laugh"],
    ["choice", [
      { t: "Then I'll take it. Used-up price.", if: { cash: ">=200" }, fx: { cash: -200, charm: 1, fame: 1 }, beats: [["say", "lexi", "THAT'S negotiation. I felt that in my percentages.", "applaud"]] },
      { t: "Lexi. Wear it tomorrow. On camera.", fx: { friend_lexi: 1, cash: 200 }, beats: [["say", "lexi", "Four hundred sold by lunch, and Anselm gives you a finder's fee. He doesn't know that yet."], ["do", "anselm", "surprise"]] },
      { t: "Tell her it suited her better. It did.", fx: { rep: 2 }, beats: [["wait", 0.8], ["say", "anselm", "She's kept it. She went out of here an inch taller. I'd forgotten that's the job.", "nod"]] },
    ]],
  ] },
};

// Who may notice, from how many romances on, and how it goes. `honest`: no bribe works, trying makes it worse.
export const WITNESS = [
  { id: "w_tess", who: "tess", at: 1, need: { done: "m_debut" }, scene: "wit_tess", again: "wit_tess2" },
  { id: "w_yuna", who: "yuna", at: 2, need: { done: "m_debut" }, scene: "wit_yuna", again: "wit_yuna2" },
  { id: "w_cass", who: "cass", at: 2, need: { done: "m_debut" }, scene: "wit_cass", again: "wit_cass2" },
  { id: "w_otis", who: "otis", at: 2, need: { done: "m_polaroids" }, scene: "wit_otis", again: "wit_otis2" },
  { id: "w_ruby", who: "ruby", at: 2, need: { done: "m_ruby" }, scene: "wit_ruby", again: "wit_ruby2" },
  { id: "w_vesna", who: "vesna", at: 2, need: { done: "m_neon" }, scene: "wit_vesna", again: "wit_vesna2" },
  { id: "w_bruno", who: "bruno", at: 2, need: { done: "m_swoonly" }, scene: "wit_bruno", again: "wit_bruno2" },
  { id: "w_lexi", who: "lexi", at: 3, need: { done: "m_swoonly" }, scene: "wit_lexi", again: "wit_lexi2" },
  { id: "w_quist", who: "quist", at: 2, need: { done: "m_clinic" }, scene: "wit_quist", again: "wit_quist2" },
  { id: "w_ottilie", who: "ottilie", at: 3, need: { done: "m_atelier2" }, scene: "wit_ottilie", again: "wit_ottilie2" },
  { id: "w_anselm", who: "anselm", at: 2, need: { met_anselm: true }, scene: "wit_anselm" },
  { id: "w_paloma", who: "paloma", at: 2, need: { met_paloma: true }, scene: "wit_paloma", again: "wit_paloma2" },
  { id: "w_dot", who: "dot", at: 3, need: { done: "m_beach" }, scene: "wit_dot" },
  { id: "w_rosa", who: "rosa", at: 3, need: { done: "m_debut" }, scene: "wit_rosa", honest: true },
  { id: "w_imani", who: "imani", at: 2, need: { done: "m_firststeps" }, scene: "wit_imani", honest: true },
  { id: "w_mum", who: "mum", at: 2, need: { done: "m_debut" }, scene: "wit_mum", again: "wit_mum2", honest: true },
  { id: "w_gus", who: "gus", at: 2, need: { done: "m_debut" }, scene: "wit_gus", again: "wit_gus2", honest: true },
];

// Premium work: opened by a figure or by an outfit, as often as she likes. Then the favour jobs, once each.
export const MISSIONS2 = [
  { id: "g_perfume", ch: 3, n: "Orchard, the Perfume", by: "bruno", type: "shoot", brief: "A bottle redesigned after her figure. Smell it as if you meant it.", need: { own: "body:curves" }, before: "gig_perfume", goal: { shots: 5, brief: ["glamour", "upper"], score: 58 }, reward: { cash: 600, mag: 1, energy: -20 }, opt: 1, gig: 1 },
  { id: "g_pinup", ch: 3, n: "A Garage in Every Town", by: "ruby", type: "shoot", brief: "Twelve months, one garter, and we choose the pictures.", need: { own: ["body:curves", "outfit:*_garter"] }, before: "gig_pinup", goal: { shots: 6, brief: ["glamour", "back", "kneel"], score: 60 }, reward: { cash: 750, mag: 1, energy: -20 }, opt: 1, gig: 1 },
  { id: "g_launch", ch: 4, n: "Six Hundred Thousand Glasses", by: "cass", type: "show", brief: "A champagne launch. The glass was drawn from her waist.", need: { own: "body:hourglass" }, before: "gig_launch", goal: { venue: 2, rivals: 3, stars: 2 }, reward: { cash: 900, fame: 1, run: 1, energy: -20 }, opt: 1, gig: 1 },
  { id: "g_yacht", ch: 4, n: "The Ship That Stays", by: "paloma", type: "show", brief: "Gold lame at sunset, on a yacht that will not be moving.", need: { own: "outfit:*_lame" }, before: "gig_yacht", goal: { venue: 3, rivals: 2, stars: 2 }, reward: { cash: 1000, fame: 1, energy: -20 }, opt: 1, gig: 1 },
  { id: "g_video", ch: 4, n: "Read It First", by: "lexi", type: "live", brief: "Lexi's music video. You play the clause. Pink Halo required.", need: { own: "outfit:*_halo", fame: ">=20" }, before: "gig_video", goal: { seconds: 40, hearts: 22 }, reward: { cash: 850, inf: 1, fame: 1, energy: -20 }, opt: 1, gig: 1 },
  { id: "g_cars", ch: 4, n: "Nought to Dinner in Four", by: "emily", type: "shoot", brief: "The car salon wants somebody the bonnet can look up to.", need: { own: "body:bust" }, before: "gig_cars", goal: { shots: 6, brief: ["glamour", "action", "lying"], score: 62 }, reward: { cash: 1100, fame: 1, energy: -20 }, opt: 1, gig: 1 },
  { id: "g_revue", ch: 5, n: "Nineteen Steps in the Desert", by: "vesna", type: "show", brief: "A revue where they applaud the exit.", need: { own: "body:glutes" }, before: "gig_revue", goal: { venue: 1, rivals: 4, stars: 3 }, reward: { cash: 1500, run: 1, fame: 1, energy: -30 }, opt: 1, gig: 1 },
  { id: "g_jewel", ch: 5, n: "The Northern Tear", by: "anselm", type: "shoot", brief: "Forty carats that have only ever sat on velvet.", need: { own: ["body:hourglass", "outfit:*_gilded"] }, before: "gig_jewel", goal: { shots: 6, brief: ["upper", "chair", "glamour"], score: 68 }, reward: { cash: 1900, mag: 1, fame: 1, energy: -20 }, opt: 1, gig: 1 },
  { id: "g_opera", ch: 6, n: "The Goddess in Act Three", by: "quist", type: "show", brief: "No lines. One cloud. The page called Opera, at the opera.", need: { own: "body:max" }, before: "gig_opera", goal: { venue: 4, rivals: 2, stars: 3 }, reward: { cash: 3000, fame: 2, energy: -35 }, opt: 1, gig: 1 },
  { id: "j_w_cass", ch: 2, n: "The Face of Nine Car Parks", by: "cass", type: "shoot", brief: "A free day for Cassian's memory. Level minus three.", need: { job_w_cass: true }, before: "job_favour", goal: { shots: 5, brief: ["fashion", "floor"], score: 45 }, reward: { cash: 0, fame: 1, heat: -10, energy: -30 }, opt: 1, job: 1 },
  { id: "j_w_vesna", ch: 2, n: "Five in the Morning", by: "vesna", type: "class", brief: "Her rehearsal, so that she can sleep until six.", need: { job_w_vesna: true }, goal: { teach: "fashion", combo: 4 }, reward: { cash: 0, walk: 1, friend_vesna: 1, heat: -8, energy: -30 }, opt: 1, job: 1 },
  { id: "j_w_dot", ch: 3, n: "Something Better by Sunday", by: "dot", type: "shoot", brief: "The only portrait Dot has ever asked for. No words.", need: { job_w_dot: true }, goal: { shots: 5, brief: ["fashion", "back"], score: 55 }, reward: { cash: 0, rep: 3, friend_dot: 1, heat: -12, energy: -20 }, opt: 1, job: 1 },
  { id: "j_w_ottilie", ch: 3, n: "Eleven Thousand Buttons", by: "ottilie", type: "design", brief: "Sort the drawers. Wear what falls out of them.", need: { job_w_ottilie: true }, goal: { theme: "What the drawer remembers", outfits: ["*_silk", "*_latex", "*_vinyl", "*_patent", "*_harness", "*_garter"], score: 50 }, reward: { cash: 0, skill: 1, friend_ottilie: 1, heat: -8, energy: -25 }, opt: 1, job: 1 },
  { id: "j_w_lexi", ch: 2, n: "Tastes of Carpet", by: "lexi", type: "live", brief: "Sell vitamin gummies without swallowing one.", need: { job_w_lexi: true }, goal: { seconds: 30, hearts: 15 }, reward: { cash: 40, inf: 1, friend_lexi: 1, heat: -8, energy: -20 }, opt: 1, job: 1 },
  { id: "j_w_anselm", ch: 3, n: "Better than a Cushion", by: "anselm", type: "shoot", brief: "An evening as a display case. The cushion is watching.", need: { job_w_anselm: true }, before: "job_favour", goal: { shots: 5, brief: ["upper", "glamour"], score: 52 }, reward: { cash: 0, mag: 1, friend_anselm: 1, heat: -8, energy: -20 }, opt: 1, job: 1 },
];

// Beautiful, unnecessary things. Whoever sells them looks at her first. `day` is what each one does every morning.
export const SHOP2 = [
  { id: "lux_neon", n: "The Word MINE, in Pink", kind: "luxury", by: "lexi", cost: 800, need: { done: "m_swoonly" }, fx: { lux_neon: true }, show: "neon", day: { inf: 1 }, line: "Lexi: \"It's a contract, sweetheart. A very short one.\"" },
  { id: "lux_week", n: "A Week Without a Telephone", kind: "luxury", by: "leo", cost: 1200, need: { heat: ">=40" }, fx: { heat: -60, energy: 60, rep: 1 }, line: "A cottage, a lamp, a door that sticks. Nobody can ask you anything." },
  { id: "lux_jukebox", n: "Nine Songs, Seven of Them Hymns", kind: "luxury", by: "gus", cost: 1400, need: { wild: ">=3" }, fx: { lux_jukebox: true }, show: "jukebox", day: { energy: 4 }, line: "Only sold to people who have danced to all nine. Gus kept a list." },
  { id: "lux_telescope", n: "A Brass Telescope", kind: "luxury", by: "paloma", cost: 1800, need: { fame: ">=20" }, fx: { lux_telescope: true, met_paloma: true }, show: "telescope", day: { energy: 3 }, line: "For whales. Paloma has never seen one. She has seen everybody else." },
  { id: "lux_dresser", n: "The Dresser with the Three Mirrors", kind: "luxury", by: "ottilie", cost: 2200, need: { own: "outfit:*_gilded" }, fx: { lux_dresser: true, charm: 1 }, show: "dresser", day: { charm: 1 }, line: "It will not open for denim. Ottilie has tried." },
  { id: "lux_bar", n: "A Bar of Her Own", kind: "luxury", by: "gus", cost: 2600, need: { wild: ">=5" }, scene: "buy_bar", fx: { lux_bar: true }, show: "bar", day: { energy: 6, cash: -20 }, line: "Six stools, one lamp, and a plank that Mateo advises against." },
  { id: "lux_horse", n: "One Leg of a Racehorse", kind: "luxury", by: "paloma", cost: 2800, need: { wearing: "*_lame" }, scene: "buy_horse", fx: { lux_horse: true }, day: { cash: -30 }, line: "The paddock only lets gold through the gate. It stops the horses being shy." },
  { id: "lux_pearl", n: "The Pearls from the Closed Shop", kind: "luxury", by: "anselm", cost: 3200, need: { wearing: "*_silk" }, scene: "buy_pearl", fx: { charm: 2, fame: 2, lux_pearl: true }, line: "The bell only rings for silk. He says it is the bell's decision." },
  { id: "lux_aquarium", n: "Nine Fish Who Are Friends", kind: "luxury", by: "paloma", cost: 3400, need: { own: "body:curves" }, fx: { lux_aquarium: true, met_paloma: true }, show: "aquarium", day: { energy: 7, cash: -25 }, line: "\"Calm people buy goldfish. You are not calm. These need somebody to look at.\"" },
  { id: "lux_scooter", n: "A Scooter That Rattles in Tune", kind: "luxury", by: "emily", cost: 3800, need: { own: "outfit:*_catsuit" }, fx: { lux_scooter: true, friend_emily: 1 }, show: "scooter", day: { energy: 6 }, line: "Emily: \"Not in a skirt. The chain eats skirts. It's eaten three duchesses.\"" },
  { id: "lux_painting", n: "Woman Leaving a Party", kind: "luxury", by: "anselm", cost: 4200, need: { fame: ">=30" }, scene: "buy_painting", fx: { lux_painting: true, met_anselm: true }, show: "painting", day: { rep: 1 }, line: "Artist unknown. The price is known very well." },
  { id: "lux_statue", n: "Herself, in Gold", kind: "luxury", by: "ottilie", cost: 5200, need: { own: ["body:hourglass", "body:glutes"] }, scene: "buy_statue", fx: { lux_statue: true, fame: 2 }, show: "statue", day: { cash: 40 }, line: "The sculptor will not work from a ruler. He says he needs an event." },
  { id: "lux_piano", n: "Lot Nineteen: A Piano, One Wine Ring", kind: "luxury", by: "anselm", cost: 6000, need: { done: "m_penthouse", fame: ">=30" }, scene: "buy_piano", fx: { lux_piano: true, met_anselm: true }, show: "piano", day: { energy: 8 }, line: "One careful owner. He was careful never to play it." },
  { id: "lux_chandelier", n: "The Lamp from the Honeymoon Suite", kind: "luxury", by: "cass", cost: 7500, need: { own: "body:bust" }, fx: { lux_chandelier: true, rep: 2 }, show: "chandelier", day: { rep: 1 }, line: "Cassian: \"It wants presence underneath it, my dear. My wife read by it. Contracts.\"" },
  { id: "lux_box", n: "A Box at the Opera, for Life", kind: "luxury", by: "quist", cost: 7800, need: { own: "body:max" }, fx: { lux_box: true, fame: 4 }, day: { rep: 1, charm: 1 }, line: "The usher checks. He has a drawing. He looked up, looked again, and saluted." },
  { id: "lux_car", n: "The Very Serious Car", kind: "luxury", by: "bruno", cost: 9500, need: { own: "body:glutes", done: "g_revue" }, scene: "buy_car", fx: { lux_car: true, fame: 4 }, show: "car", day: { charm: 1, cash: -60 }, line: "They do not sell it to just anybody. They ask how you leave a room." },
  { id: "lux_tear", n: "The Northern Tear", kind: "luxury", by: "anselm", cost: 30000, need: { done: "g_jewel", wearing: "*_gilded" }, fx: { lux_tear: true, fame: 10, charm: 5 }, line: "Three queens, two divorces, one goose, and you. He cried on the receipt." },
];

export const PARTY2 = ["party_yacht", "party_casino", "party_view", "party_pool"];
export const LIFE_NEED2 = {
  party_yacht: { own: "outfit:*_lame" },
  party_casino: { done: "m_neon", cash: ">=100" },
  party_view: { done: "m_beach", fame: ">=18" },
  party_pool: { own: "body:curves" },
};

export const RANDOM2 = [
  { scene: "meet_lift", need: { love_mateo: ">=2", love_leo: ">=2", hurt_mateo: false, all_out: false, expecting_unknown: false }, chance: 0.4 },
  { scene: "meet_soup", need: { love_emily: ">=2", love_leo: ">=2", hurt_emily: false, all_out: false, expecting_unknown: false }, chance: 0.4 },
  { scene: "meet_encore", need: { affair_dario: true, love_leo: ">=2", all_out: false, expecting_unknown: false }, chance: 0.4 },
  { scene: "out_cards", need: { done: "m_penthouse", romances: ">=4", heat: ">=60", drift: "<7", all_out: false, expecting_unknown: false }, chance: 0.45 },
  { scene: "out_team", need: { done: "m_penthouse", romances: ">=4", rep: ">=70", all_out: false, expecting_unknown: false }, chance: 0.2 },
  { scene: "rand_letters", need: { all_out: "badly" }, chance: 0.7 },
  { scene: "rand_orchard", need: { affair_bruno: true, expecting_unknown: false }, chance: 0.6 },
  { scene: "rand_shelf", need: { love_mateo: ">=2", hurt_mateo: false, affair_dario: true, morn_mateo: false, drift: ">=2", done: "m_beach", expecting_unknown: false }, chance: 0.5 },
  { scene: "rand_salon", need: { met_anselm: true, fame: ">=20" }, chance: 0.25 },
  { scene: "lux_piano", need: { lux_piano: true }, chance: 0.4 },
  { scene: "lux_aquarium", need: { lux_aquarium: true }, chance: 0.4 },
  { scene: "lux_painting", need: { lux_painting: true }, chance: 0.35 },
  { scene: "lux_statue", need: { lux_statue: true }, chance: 0.4 },
  { scene: "lux_horse", need: { lux_horse: true }, chance: 0.4 },
  { scene: "lux_telescope", need: { lux_telescope: true, done: "m_neon" }, chance: 0.35 },
];

// The long way round, sewn into the chapters. The scene plays once, right after `after`, if `need` holds.
export const HOOKS = [
  { after: "bar_open", scene: "who_trumpet" },
  { after: "mum_first", scene: "who_calendar" },
  { after: "debut_after", scene: "who_bakery" },
  { after: "loft_move", need: { affair_dario: true }, scene: "who_brush" },
  { after: "club_after", need: { affair_dario: true }, scene: "who_pavement" },
  { after: "beach_sunset", need: { love_leo: ">=1", any: [{ drift: ">=1" }, { wild: ">=2" }] }, scene: "who_pier" },
  { after: "crossroads", need: { drift: ">=2" }, scene: "who_dentist" },
  { after: "roads", need: { affair_dario: true, drift: ">=2" }, scene: "who_doors" },
  { after: "mid_mateo", need: { partner: "mateo" }, scene: "who_cups_mateo" },
  { after: "mid_leo", scene: "who_cups_leo" },
  { after: "mid_emily", need: { affair_dario: true, drift: ">=2" }, scene: "who_cups_dario" },
  { after: "mid_alone", need: { affair_dario: true, drift: ">=2" }, scene: "who_cups_dario" },
  { after: "tide_fitting", need: { drift: ">=7", any: [{ morn_mateo: true, hurt_mateo: false, morn_leo: true, love_leo: ">=1" }, { morn_mateo: true, hurt_mateo: false, morn_dario: true, affair_dario: true }, { morn_mateo: true, hurt_mateo: false, morn_bruno: true, affair_bruno: true }, { morn_leo: true, love_leo: ">=1", morn_dario: true, affair_dario: true }, { morn_leo: true, love_leo: ">=1", morn_bruno: true, affair_bruno: true }, { morn_dario: true, affair_dario: true, morn_bruno: true, affair_bruno: true }] }, scene: "who_strange" },
  { after: "yuna_truth", need: { strange: true }, scene: "who_test" },
  { after: "gala_after", need: { expecting_unknown: true }, scene: "who_tell" },
  { after: "contract_war", need: { expecting_unknown: true }, scene: "who_sides" },
  { after: "last_door", need: { expecting_unknown: true }, scene: "who_door" },
];

export const ENDINGS2 = [
  { id: "who", n: "Names on a Napkin", scene: "end_who", need: { drift: ">=7", expecting_unknown: true }, hint: "Never answer the trumpet player. Keep every toothbrush." },
];
