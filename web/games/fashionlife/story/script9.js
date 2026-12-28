// The sister clause: a client pays more if Paz comes along. How Nina puts it to her (straight out, with good reasons, with a lie, or not at all),
// how the two of them work one client together, and what they tell each other about it afterwards, at two in the morning.
// Paz is twenty-two and answers for herself. The evening is for both, but whatever is more than an evening is asked of each of them alone; and a lie is found out at the door.
import { CLIENTS7 } from './script7.js';
import { nightRoom, soloRoom, morningAfter, styling, invitation, debrief, wardrobe, advice, expectingScenes } from './privateArc.js';
import { scenes } from './write.js';
import { CLIENTS } from './script5.js';
import { CLIENTS8, contactOffer } from './script8.js';

/** ask: the offer. up: when {name} asks for more. no: when it is no. see: the two of them in the doorway. door: what is asked of Paz, alone, while {name} fetches the coats. */
const SISTER = {
  holt: { ask: "You mentioned a sister. I'd pay two and a half times for an evening with the pair of you in this room. Conversation, a dance each. I'm told it is rude to ask. I'm asking slowly, so that you can stop me.", up: 'Three? For two of you? I was a banker. I know when I am being robbed by somebody who can count. Three.', no: 'No. Of course. I have a brother. I would not have lent him to anybody either.', see: 'Good Lord. One prepares oneself for one, and then the door goes on opening.', door: 'Miss Paz. I asked your sister a question once, and she answered it for herself. I would pay the same for a hand on your waist, and I would take the same no.' },
  varga: { ask: 'I have finished the rules for two. It took until Friday. The fee for two is not double. It is two and a half. I cannot explain the half. It is for the noise.', up: 'Three is a prime number. I am weak before prime numbers. Three.', no: 'I shall file the rules for two. They are very good rules. Nobody will ever read them.', see: 'Rule one for two. The host remains seated. I see now why I wrote it.', door: 'Rule seven for two. Each is asked alone, and the other does not hear the answer. Miss Paz, may the host touch, for the usual fee? You need not say why.' },
  odile: { ask: "Bring me your sister. Not as a pair of candlesticks, darling, I've got candlesticks. I want to hear the two of you talk. I'll pay two and a half times to be the third-best thing in the room.", up: 'Three! She has an agent, and the agent has your nose. Three, then, you dreadful girl.', no: "Then I'll go on imagining her. I've given her a limp and a past. Don't correct me.", see: "Oh, how unfair. It's a diptych. Nobody sit down yet.", door: "Paz, isn't it? Come here to the window, away from your sister. If I asked you for what I asked her, a hand, paid for, and gone when you say, what would YOU say? Not her. You." },
  viktor: { ask: 'One Reyes, and the dogs stand up. TWO Reyes, and the lake freezes in July! Bring the sister! We eat, we dance, I pay two and a half!', up: 'THREE! She asks for three with the face of a nun! Take it! Take also a fish!', no: 'You protect the sister. Good. I would have trusted you less with a yes.', see: 'BORIS! Bring the big chairs! No! The BIGGER chairs!', door: 'Little... no. Not little. Miss Paz. I ask you as I asked her, one time, with the hat off. I would pay to touch. You say yes, you say no, the hat stays off.' },
  tanabe: { ask: 'I have a sentence left. It is about your sister. I would like to hear two people who have known each other always. I would pay two and a half times to listen.', up: 'Three. Yes. I would have paid it for the way you tilted your head.', no: 'I understand. I will listen to the trains. They are also related.', see: '...I had not prepared a sentence for two.', door: 'Miss Paz. Your sister is with the coats, so I may ask only you. If I may touch your hand, I would pay what I offered her. If the hand is all, then the hand is a great deal.' },
  sterling: { ask: "I heard there's a sister. TWO LEADS! It's a buddy picture! I'll pay two and a half times for the two of you at dinner. Nobody ever has dinner with me as a TEAM!", up: "Three? THREE! That's above-the-line money! ...I love it. Who IS your agent? You are? Marry me. No? Fine. Three.", no: "Copy that. Stand-alone picture. Strong lead. No sequel. I'm not crying, it's chlorine.", see: "And they're in STEP! Did you rehearse that? Don't tell me!", door: "Hey, Paz? Quick one, just you, off the record. Same pitch I made your sister. Hands, money, you say cut. You can pass. Everybody passes. I'm very passable." },
  aurelio: { ask: 'The house has asked me for your sister. I know how that sounds. It likes voices in the corridor. Two and a half times, for one evening with both.', up: 'Three. The house says I should have offered it first. The house has never earned a peso.', no: 'Then the second chair stays empty. It is used to it. It has had practice.', see: 'Two on the stairs. There. Did you hear? Every door has just come open a finger.', door: 'Señorita Paz. Only you, now. What I asked your sister, I ask you, and the house looks the other way. For a hand, for a fee, for as long as you say.' },
  americo: { ask: "Two sisters! At my table! With the mangoes! I pay two and a half times, and I tell you BOTH the one about the donkey!", up: "Three? For three I tell it twice! Done! Done!", no: 'Good! Somebody has to stay at home with the good sense!', see: 'Ai, ai, ai! Hold my hat! No, YOU hold it, I need both hands to clap!', door: "Paz, meu bem, a quick word! At eighty-one one asks quickly! A little dance, my hand on your waist, I pay what I offered your sister! And if it's basta, it's basta!" },
  harlan: { ask: "You've got a sister. I had it looked up, and then I had the man who looked it up told off. Two and a half times, for both of you at my table. I'd like to lose an argument to a team.", up: "Three. You opened at three because you'd have taken two and a half. I know. I'd have paid four.", no: "Good. Never put family on the table. My father did. I'm what was left over.", see: "Two of you. My lawyer's going to want a second lawyer.", door: "Paz. Your sister's getting the coats, so this is yours alone. I made her an offer about a hand on her, and she set the terms. Same offer. Your terms. A no costs you nothing here." },
  gu: { ask: 'I am informed that the word "no" runs in the family. I should like to hear it in two voices. Two and a half times the fee.', up: 'You have said no to the price! Before the sister has even arrived! Three! This is already worth it!', no: 'And there it is again. Fresh. I shall sleep very well.', see: 'Two of them. Interpreter! Come back! I will pay YOU double as well!', door: 'Miss Paz. I must ask, then pay, then stop. I know the procedure now. I would like to touch your shoulder, or wherever you decide. I look forward to either answer.' },
  bastian: { ask: "You've a sister who's been to sea, you said. On the liners. I'd give two and a half times the fee for an evening with the two of you, and somebody to talk harbours with.", up: "Three! Pirates, the pair of you, and I've met pirates. Three it is.", no: "Aye. You don't take the whole family on one boat. That's the first thing they teach you.", see: 'Two sails on the horizon. I should have shaved twice.', door: "Miss Paz. While she's fetching the coats. I asked your sister if I might lay a hand on her, properly paid. I'd ask you the same, and I'd salute a no." },
  dorian: { ask: "Bring your sister. I'll be straight. One of you empties a room. Two of you, and I could close the bar. Two and a half times, one evening, both of you at my table.", up: "Three. God. I've bought buildings from softer people. Three.", no: "Off the list. Fine. I'll have them take her name off a table she didn't know she had.", see: "I've had two thousand people come through a door in one night. It never looked like that.", door: "Paz. Two minutes, without the older one. I'd like my hands on you, same as I asked her, same money, same rule. You say stop and I'm a statue. Or you say no, and I get you a cab." },
  noor: { ask: "You carry somebody else's soap on your sleeve. It's a sister. Younger, and she's been laughing. Bring her. I'd pay two and a half times to have both in one room and find out where you part.", up: 'Three. You smelled of three before you said it.', no: "Then I'll work from the sleeve. No, leave the sleeve. I'm joking. I'm nearly joking.", see: 'There. The same orange. One of you eats it, and one of you peels it for her.', door: "Paz, come and stand by the jasmine a moment, just you. I asked your sister whether I might touch her. I'm asking you for yourself. I pay, you say where, and no smells just as good." },
  rocco: { ask: "TAG TEAM! The Reyes sisters! Dinner, dancing, me in the middle of the table telling stories! Two and a half times! I'm printing the poster!", up: "THREE? For three I want a photograph with the BELT! ...Okay! Three! With the belt!", no: "No sister. Okay. OKAY. I'm breathing. My doctor taught me. In... and she's saying no... and out.", see: 'In the red corner! And in the OTHER red corner! Two red corners! It is all red corners!', door: "Hey, Paz, champ. Just you and me. I asked your sister, she rang the bell when she wanted. Same deal for you. You say no, I go like this, see? Hands up. Whole purse anyway. I learned." },
  sabine: { ask: "I've only ever wanted a pair of anything once. I'd like you to bring your sister. Two and a half times, for an evening of the two of you not matching.", up: 'Three. One always pays more for the second piece. It proves the first was not an accident.', no: "No. Quite. One doesn't split a set, and one doesn't buy it either.", see: "Oh, that's cruel. They've been hung next to each other all their lives, and nobody's sold tickets.", door: "Paz. On your own account, please, not your sister's. I'd like to touch, I'd pay what I offered her, and you're to say no if there's any 'suppose' in the yes." },
  lucan: { ask: 'I gather there is a sister. A delegation of two, as it were. I could find two and a half times the figure. Dinner, some dancing, no minutes taken.', up: 'Three. I shall have to call it something. "Heritage". Three.', no: 'Understood. The motion falls. I am sorry I moved it.', see: 'Good evening. Good evening. Forgive me, I have forgotten how one stands.', door: 'Miss Reyes. The younger. A separate item. I put a question to your sister, and I put it to you separately, as I believe one must. A hand. A fee. Your terms, or none, and nothing said of it.' },
  emeric: { ask: "Do you think your sister would come, too? I'd pay two and a half times. I just... nobody's ever had an in-joke in this flat. I'd like to sit near one.", up: "Three's fine. Four's fine. I don't know what things cost. You could be really mean to me, and you're not. Three.", no: "No, sure. She's yours. I mean she's hers. I mean okay.", see: 'Hi! Hi. There are two of you, and you both just did the same thing with your eyebrows.', door: "Um. Paz? You can laugh. I asked your sister if I could touch her, and she was really clear, and it helped. Would you... it can be no. I've got a face ready for no." },
  valentina: { ask: "You've a sister. Bring her. I had two, and we ruined three embassies. Two and a half times, tesoro, for an evening with noise in it.", up: 'Three. You bargain like my sister Ottavia. She died rich, in somebody else\'s villa.', no: "Brava. Ottavia never said no for me. I'd have liked her to, once.", see: "Ecco. Now it's a party. Somebody wake the chandelier.", door: "Paz, carina, give an old woman your arm, out here, where your sister can't answer for you. I'd pay to touch, the same as I offered her. Slap my hand or put it where you like. Either one will do me good." },
};
/** Who is with them that evening: a sister, or a friend. Then nobody has to share anybody: one of them talks to Nina, the other to Paz, at two ends of the house.
    here: the client says who it is. to: what she or he says to Paz. */
export const COMPANY = {
  holt: ['bastian', "I've asked an old friend, Captain Roe. We were at school together, before there was electricity. I thought that if there are two of you, nobody should be left talking to the fire.", "Miss Paz, he's got the conversation, I've got the telescope. It's out on the terrace. I'd be glad of a hand to hold, properly asked and properly paid, and glad of your company as long as you care to give it."],
  bastian: ['holt', "That long gentleman is Mr. Holt. He's a banker, but he can't help it. He'll look after your sister, if she'll put up with him.", "Miss Paz, my friend has the sea. I've only a library and a very good armchair. I would like to ask for a hand, or an evening, or neither, and I should like you to choose."],
  varga: ['ilse', 'My sister, Ilse. She has no rules. I have written that down as a warning.', "Paz? Leave these two to their counting. I've a room at the other end of the house, with a gramophone and no numbers in it. I like you. I'd pay to touch, I'd pay more if you stayed, and I'd like you just as well if you went."],
  odile: ['sabine', "You know Sabine Quell? She sells what I can't keep. I asked her because four is a dinner, and three is a painting of one.", "Paz. She collects, I deal, and we never want the same piece. I've been looking at you all evening, and not at your sister. The studio's across the landing. You'd say how long, and how much of it is only talking."],
  sabine: ['odile', "Madame Sarr is an old friend. We've agreed never to bid against each other. It's the only thing we've ever agreed.", "Come and see the winter garden, Paz, darling, before the clever ones start on prices. I'd like your arm, I'd like rather more than your arm, and I'd take a no with a perfectly good grace and a bad night's sleep."],
  dorian: ['ines', "That's Ines. She's played every record I've ever closed a deal to. Nineteen years, and she's never once laughed at a joke of mine. Paz made her laugh twice.", "Hey, Paz. He's got the view, I've got the record room, two floors down. I'd like to dance with you till my hands forget what they're for. You tell me what they're for. Same money, same stop."],
  noor: ['valentina', "The Contessa is a friend, and my best customer. She wears what I make until it gives up.", "Paz, carina, leave the noses to each other. I've the blue room, a bottle and the whole of the third husband to tell you about. Stay for a glass, or a hand, or the night. You choose the chapter."],
  valentina: ['noor', "And this is Samira, who makes my perfume and tells me the truth. Two friends, two sisters, and a house with eleven bedrooms. Nobody need trip over anybody.", "Paz, you smell of oranges and of wanting to laugh. I'm in the garden house, across the lawn. I'd like to find out the rest slowly, and I'd stop at the first 'hm'."],
  rocco: ['carla', "My sister, Carla! She's in my corner thirty years! She throws in the towel, I stop! She's the only one!", "Paz. He'll be loud till one. I've got the quiet side of the house and a good bottle. I like you, and I'd pay for it straight, a touch or the night. You say no, I'll drive you home myself, and I drive nice."],
  emeric: ['maren', "This is Maren. She's my sister. She read the card and crossed out half of it. It's better now.", "Hello, Paz. I'm the one who can talk. I live across the hall. I'd love it if you came over, and I'd love it more if you wanted to. There's a guest room with a key on your side, whatever you decide."],
};
/** The night, in two rooms at two ends of the house, or for one of them only. */
const NIGHTS = (id, co) => ({
  both: { t: 'Separate lovers, separate rooms. 3x the night fee each.', fx: { sis_two: 'both', paz_did: 'night', heat: 8, rep: -5, brands: -1, whisper: 1, fame: 1 }, beats: [['do', 'me', 'side_hug', 'paz'], ['say', 'paz', "Yes, for my part. Seven o'clock, at the gate. Whoever is late buys breakfast.", 'nod'], ['exit', 'paz', 'offL'], ['exit', co, 'offL'], ['do', 'me', 'hold_hands', id], ['fx', 'fade']] },
  me: { t: 'I stay. Paz takes the taxi.', fx: { sis_two: 'me', heat: 6, rep: -4, brands: -1, whisper: 1 }, beats: [['say', 'paz', "Ring me when you're up. Not text. RING.", 'point'], ['do', 'me', 'hug', 'paz'], ['exit', 'paz', 'offL'], ['do', 'me', 'hold_hands', id], ['fx', 'fade']] },
  paz: { t: 'Paz stays, and I go home. She knows her own mind.', fx: { sis_two: 'paz', paz_did: 'night', heat: 4, rep: -2, friend_paz: 1 }, beats: [['say', 'me', "I'm three streets away, with the telephone on my chest.", 'plead'], ['say', 'paz', "On your CHEST. You'll never sleep. I want to stay. Go home.", 'laugh'], ['exit', 'me', 'offL'], ['fx', 'fade']] },
});
/** What the two of them say over the last glass: the client to Nina, the other one to Paz. */
const PRAISE = {
  holt: ["You have a face people lower their voices for, Miss Reyes. I've been doing it all evening.", "And you, Miss Paz, light up like a harbour. A man could steer by it."],
  bastian: ["You came through that door and my old portraits looked ashamed of themselves.", "Miss Paz, I have waited forty years for somebody that lovely to laugh at my fire irons."],
  varga: ["Fourteen beautiful things in this room. I counted you first, and then I lost count.", "He never loses count. And you, Paz: I've not looked at the clock once, with you in front of it."],
  odile: ["That profile. I've paid a great deal for worse, and it couldn't talk.", "And I've the better chair, darling. From here one gets Paz, and Paz is all light."],
  sabine: ["You carry that dress as though it had asked you nicely. I've not seen a line like it in years.", "She sees lines. I see that face, Paz, thinking of something wicked, and I want to be told."],
  dorian: ["You're the best-looking thing that's ever stood at that window, and I own the view.", "He's right, for once. And you, Paz, you're gorgeous, and you move like you can hear the next song."],
  noor: ["You are beautiful the way cedar is. Quietly, and then for hours.", "And this one is champagne! Look at her, Samira! That mouth, that laugh, those eyes!"],
  valentina: ["Cara, I have had four husbands and eleven mirrors, and none of them ever showed me anything like you.", "And Paz is lovely from every side, and doesn't know which one's her best. All of them, Paz."],
  rocco: ["You're a knockout! I know knockouts! I've been one, on the floor! Look at you!", "What he said, but quieter. You're a beautiful girl, Paz. It's hard to look at the football."],
  emeric: ["I wrote it down. It says: you are very beautiful. I had more. That was the good part.", "The rest said the same with adjectives. And you, Paz, you've got the kindest pretty face I've seen all winter."],
};
const ALL = { ...CLIENTS, ...CLIENTS8, ...CLIENTS7 }, L = (id, t, g) => ['say', id, t, ...(g ? [g] : [])];
export const SISTERS = SISTER;
export const SCENES9 = scenes(String.raw`
## sis_talk loft evening
@left paz phone
>right me offR
#two paz
%soft
-- That evening, in two rooms over a noodle bar.
paz: You've got your 'I've been offered something' face on. [laugh]
#close me
({sis_n} wants both of us in one room, and pays for it. It's one sentence. There are four ways to say it, and one of them isn't a way of saying it.)
? Straight out. The whole thing, with the price. | sis_way=direct
  me: {sis_n} wants us both for an evening. Walking, dancing, dinner. It's {sis_fee} each. [explain]
  {expecting}
  paz: Both of us. That's three. Do they know it's three? [think]
  me: They know. It's my evening, it's just slower on the stairs. [laugh]
  {/}
  me: And at the end you'll be asked for more. A hand on you, or the night. It'll be asked of you, not me. You can say no with your mouth full.
  #close paz
  /1
  {friend_paz<2}
  paz: You looked at a price list and thought of me. [angry]
  paz: No. And next time, think of me and THEN look at the price list. [crossed]
  +sis_go=no friend_paz=-1
  {else}
  {paz_path=charm}
  paz: {sis_fee}. For ME. [surprise]
  paz: All right. I'll come. And what I say at the end, I'll say. You're not to look at me when I say it. [proud]
  +sis_go=yes friend_paz=1 paz_charm=1
  {else}
  {paz_path=own}
  paz: No. But thank you for not wrapping it in anything. [shake_head]
  me: You're sure?
  paz: I'm twenty-two. I've been sure since breakfast. [laugh]
  +sis_go=no friend_paz=2 paz_wise=1
  {else}
  paz: Dinner, yes. Dancing, yes. The end bit, no. I'm telling you now, so it isn't a surprise to anybody. [nod]
  +sis_go=walk friend_paz=1
  {/}
  {/}
  {/}
? Give her the good reasons. {charm>=4} | sis_way=convince
  me: Before you say no, let me say why. [plead]
  ? The money. The rent, the tin on the fridge, the shoes with the hole. | paz_need=-1 paz_uneasy friend_paz=-1
    paz: ...That's not a reason. That's a bill. [think_down]
    paz: Fine. The walking and the olives. Because of the shoes.
    (She said yes. She said it to the floor.)
    +sis_go=walk
  ? The rules. Your own taxi, half of everything, and one word that ends it for both of us. | friend_paz=1
    paz: What's the word? [think]
    me: You pick.
    paz: 'Peaches.' [laugh]
    {paz_path=charm}
    paz: With a word and a taxi I'm brave. I'll come, and I'll see how brave. [proud]
    +sis_go=yes
    {else}
    paz: Peaches, a taxi, and home by midnight. All right. I'm in. [nod]
    +sis_go=walk
    {/}
  ? You're better at a table than I am. I need you there. | friend_paz=1 paz_skill=1
    paz: You're doing the voice. The one you do with landlords. [crossed]
    paz: ...It's working. I hate that it's working. I'll come for the table. Nothing but the table. [shy]
    +sis_go=walk
? Tell her it's a catalogue job. Gloves. | sis_way=trick sis_go=trick rep=-3 heat=4
  me: It's gloves. A house, a sofa, some gloves. Two hours. [shrug]
  paz: GLOVES? I've got lovely hands! Everybody says! I'll do my nails! [cheers]
  #close me
  (She did her nails. She did them at the kitchen table, singing. I could have said it then. There was plenty of time.)
? Don't ask her. Ring and say no. | sis_way=none sis_go=no rep=5 brands=1 friend_paz=2
  *me phone
  me: It's {name}. The answer's no, for her. ...No. I didn't ask her. That's the answer. [phone]
  paz: Who was that? [surprise]
  me: Somebody who wanted to know if you were free.
  paz: And am I? [laugh]
  me: Completely. [nod]

## sis_tell loft night
@seatA paz sit_cross
@seatB me sit_lean
#wide
%soft
{sis_late}
-- The next night. One lamp, one teapot, four sore feet on one table.
{else}
-- Two in the morning. One lamp, one teapot, four sore feet on one table.
{/}
paz: You first. You're older. [laugh]
#close me
? All of it. The way it was. | friend_paz=2 sis_open=all
  {pv_skin_return}
  me: I asked if I could take the lead. You should have seen the smile I got.
  paz: Next time ask for a favourite song first. Even the shy ones will give you the first four beats.
  +sis_tips
  {/}
  {my_did=bust}
  {pv_skin}
  me: We agreed on skin contact and half as much again. I counted to twenty. {my_pay}. [shy]
  {else}
  me: {my_who} asked to touch me. I said my breasts, over the dress, and I counted to twenty. {my_pay}. [shy]
  {/}
  paz: For TWENTY SECONDS? [surprise]
  me: I counted slowly. [laugh]
  {/}
  {my_did=hips}
  me: {my_who} asked, and I said my hips, and round the back, for one song. {my_pay}. [shy]
  paz: Which song? [think]
  me: That's what you want to know? [laugh]
  {/}
  {my_did=dark}
  me: {my_who} had been looking at one place all evening. I said yes. I took the hand there myself. {my_pay}. [think_down]
  paz: ...Right. And you wanted to?
  me: I wanted to be the one who said so. That bit I'm sure of.
  {/}
  {my_did=night}
  {sis_touch=both}
  me: First it was hands. My hips, and round the back, and I said when. Then I was asked again, about the night, and I said yes again. [think_down]
  {/}
  {sis_touch=me}
  me: First it was hands. My hips, and round the back, while you were counting. Then I was asked again, about the night, and I said yes again. [think_down]
  {/}
  me: I stayed. With {my_who}. Until breakfast. {my_pay}, and a car home with the heating on. [shy]
  paz: And were you all right? Not 'fine'. All right. [think]
  {/}
  {my_did=look}
  me: {my_who} asked to touch me, and I charged for the looking instead. {my_pay}. For nothing. For standing there. [laugh]
  paz: That's not nothing. I've seen you stand. [laugh]
  {/}
  {!my_did}
  me: I was asked, and I said no, and I got paid for the walking. I've been grinning since the lift. [proud]
  {/}
  {expecting}
  paz: And your back? And the little one?
  me: My back wants a word with me. The little one slept through all of it. [belly]
  {/}
  paz: What was it like, though? In you, I mean. [talk]
  ? I liked it. I felt like the most expensive thing in the room. | charm=1 energy=6 my_felt=good
    paz: You ARE the most expensive thing in the room. You had the prawns. [laugh]
  ? I watched it from the ceiling. I was working out what we need for the fridge. | rep=1 friend_paz=1 my_felt=far
    paz: ...I do that. On the ship I did it for eight hours a day. [think_down]
    paz: Come down off there. I've made toast.
  ? Fine until the taxi. Then I cried at a traffic light. | energy=-4 friend_paz=2 my_felt=low
    *paz hold_hands me
    paz: You should have rung me. I'd have come and shouted at the traffic light.
? "It was fine. It paid." | friend_paz=-1 sis_open=short
  paz: That's what you say about the dentist. [crossed]
#close paz
/1
{paz_did=touch}
{sis_touch=paz}
paz: My turn. While you were looking at that door, I was behind it, with {paz_who}. [shy]
{/}
{sis_touch=both}
{sis_dance}
paz: I could see you trying not to laugh when I got that second compliment from {paz_who}. [laugh]
{else}
paz: My turn. While you were in there, I was at the other end of the house with {paz_who}. [shy]
{/}
{/}
{sis_touch=coats}
paz: My turn. I got asked, too, while you were doing the coats. By {paz_who}. [shy]
{/}
{sis_paz_skin}
paz: I said yes to skin contact. I guided the hand myself. With the extra half, that made {paz_pay}.
{else}
paz: I said yes. My waist, then up here, over the dress. I moved the hand myself, and I took it off again myself. {paz_pay}.
{/}
paz: It was warm. It was a bit like being a cat. Then it was enough, and I said 'peaches', and it stopped. It really just stopped! [surprise]
{/}
{paz_did=night}
{sis_shared}
paz: All three of us at breakfast. {paz_who} trying to work out who ordered twelve rolls. You knew, of course. [laugh]
{else}
{sis_two=both}
paz: My turn. Same house, other end. First a hand, over the dress, where I put it. Then {paz_who} asked about the night, and I thought about it for a whole glass of water. Then I stayed. [shy]
{else}
paz: My turn. You went home, and I didn't. {paz_who} asked, and I thought about it for a whole glass of water. Then I stayed. [shy]
{/}
{/}
paz: {paz_pay}. I put it in a sock. I don't know why a sock.
paz: It was nice, mostly. It was strange when it got light. I wanted my own mug. [think_down]
{/}
{paz_did=no}
paz: My turn. {paz_who} asked very politely. I said no, very politely. [proud]
paz: And I still got {paz_pay} for eating prawns! I've been undercharging for prawns all my LIFE! [laugh]
{/}
{!paz_did}
paz: Nobody's asked me anything since the man who reads the meter. And he only wanted the meter. [laugh]
{/}
? "Would you do it again?" | friend_paz=1
  {paz_did=night}
  paz: No. I don't think so. I'm not sorry. I'm just done with finding out. [shake_head]
  +paz_wise=1
  {else}
  paz: Ask me when I can feel my feet. [shrug]
  me: Is that a yes?
  paz: It's a foot. [laugh]
  {/}
? "You never have to. Not for the rent, not for me." | friend_paz=3 paz_uneasy=no
  *me side_hug paz
  paz: I know. Say it again some time, though. When I'm not expecting it.
? "New rule. We always tell each other. All of it, both ways." | friend_paz=2 rep=1 sis_pact
  paz: All of it? Even the boring ones? [think]
  me: The boring ones first.
  paz: Then you should know I've had your good tights since March. [shy]
-- They talked until the noodle bar downstairs put its chairs out.

## sis_trick_after loft day
@left paz crossed
>right me offR
#two paz
%sad
paz: I took the nail varnish off. All of it. It took me an hour. [think_down]
paz: It's not the client. The client ASKED me. You're the one who didn't.
? "I was afraid you'd say no. So I didn't let you." | friend_paz=3 rep=1 sis_mend=truth
  /1
  paz: ...That's the worst thing you've ever said to me. And it's the first true one this week. [cry]
  paz: I'm still angry. I'm having breakfast, but I'm angry. [crossed]
? Give her the whole fee. {cash>=800} | cash=-800 friend_paz=1 sis_mend=money
  paz: What's this for? The gloves? [angry]
  paz: I'll take it. I'm taking it because it's mine. It doesn't make us even.
? "It would have been good money." | friend_paz=-4 sis_mend=worse paz_gone
  paz: Yeah. You said. You always know what things cost. [nod]
  <offL paz
  (She didn't slam it. She closed it so quietly that I went and checked.)

## sis_mum home night
@seatA mum sit_sew
>mid me offL
>right paz offR
#wide
%soft
mum: Paz rang to tell me about the weather. Forty minutes. We live on the same street.
paz: I suppose you know about the private shows.
mum: I know you’ve both used your charms to make a living. I’m proud of you. [nod]
me: Even if we sometimes stay the night?
mum: You’re grown women. Take care of yourselves, look out for each other and do what you want. That includes coming home early.
paz: So why the sewing machine?
mum: Pockets. For your taxi money. Both of you, give me your coats. [laugh]
+friend_mum=2

## sis_good loft morning
@right paz proud
>mid me offL
#two paz
%soft
paz: Look what I bought. With MINE. [cheers]
-- A sewing machine, second-hand, sea green, with somebody else's initials on it.
paz: And I've paid the dentist, and I bought Mum a lamp, and I've got forty left, and I gave twenty to the man with the accordion because he looked like I feel. [laugh]
? "I'm proud of you." | friend_paz=2
  *paz hug me
? "Put some of it away." | rep=1 friend_paz=1 paz_need=-1
  paz: I put it in the sock! There's a whole SYSTEM with the sock! [proud]
? "They've asked if we'd come back." | cash=400 friend_paz=-1 heat=4
  paz: Send them a card. Say we're washing our hair. Say we've got a LOT of hair. [shrug]
`);
const THINK = "She's twenty-two. She can say yes, and she can say no. What she can't do is answer a question I haven't passed on.";
// A short encore between the introductions and the clients’ invitations.
function sistersEncore(host, guest) {
  const solo = (dancer, watcher) => {
    const pazLeads = dancer === 'paz';
    return [
      L(dancer, pazLeads ? 'You always get the first eight counts. Tonight they’re mine.' : 'You taught me that turn in the kitchen. Let me show you what I did with it.'),
      L(watcher, 'Then I want the best seat in the house.'),
      ['walk',host,'backR'], ['walk',guest,'backL'], ['wait',1.3],
      ['encore',dancer,watcher,[
        ['cam','wide'],
        L(watcher,'Wait, sis. That turn wasn’t in rehearsal!'),
        L(dancer,'Neither was the front row talking back, sis.'),
        L(watcher,'Oh, you want a quiet audience? You picked the wrong chair.'),
        ['cam','two',watcher],
        L(dancer,'Then give me a count.'),
        L(watcher,'Five, six…'),
        ['wait',.65],
        L(dancer,'You’re making me wait for it.'),
        L(watcher,'Seven… NOW!'),
        ['cam','wide'], ['wait',1.6],
        L(watcher,'Oh my God! How did you catch that beat?'),
        L(dancer,'You always lift your chin a second before you shout.'),
        L(watcher,'All right, show-off. One more turn. No warning this time.'),
        L(dancer,'Watch the mirror. You’ll see it before they do.'),
        ['wait',1.2],
        L(watcher,'Ha! Look at their faces. I think we just won the room.'),
        L(dancer,'The room? I was trying to impress the toughest judge in it.'),
        L(watcher,'Nine and a half.'),
        L(dancer,'What happened to the other half?'),
        L(watcher,'I’m saving it for the finale.'),

        ['cam','wide'], L(dancer,'Are you touching yourself?'),
        ['cam','two',watcher], L(watcher,'Ohhh… yeah… keep… keep doing it… I’m almost there.'),
        ['cam','wide'], L(dancer,'Do you like it?'),
        L(watcher,'OHH!!! Yeah, I LOVE it!! Ohhh!!! I’m… I’m… oh my God!'),
        L(dancer,'You’re so wet there’s a puddle down your crotch.'),
        L(watcher,'Yes, I’d love to see you like this too.'),
        L(dancer,'You’ll have your chance later.'),
        L(watcher,'OHHHH!!!! Yeah!!! OH… MY… GOD!!!'),
        L(dancer,'Are you…'),
        L(watcher,'YESSSSS, SISTER!!!!'),
        ['fx','spotlight'], ['wait',.8]
      ]], ['cam','wide'],
      L(watcher,'Go on, sis. Show me that turn again.'),
      L(dancer,'Keep your eyes on the mirror, sis.'), ['wait',2.5],
      L(dancer,'Ahhh… keep looking at me. Do you like it?'),
      ['cam','two',watcher], ['narr','A low moan escaped her before she could answer.'],
      L(watcher,pazLeads ? 'Uhhh… yes, Paz. When did you learn to do that?' : 'Ahmm… yes. Oh God! You kept the turn!'),
      ['cam','wide'], ['wait',2.2],
      L(dancer,pazLeads ? 'Ahmm… remember the night you went looking for the curtain rail?' : 'Uhhh… I kept the turn. Watch the last beat.'),
      L(watcher,pazLeads ? 'Oh God! That’s where it went!' : 'Ahhh… one more time, please!'),
      ['wait',1.8], ['cam','wide'], ['wait',1.3],
      ['narr','On the final turn, her sister threw her head back with a cry of delight.'],
      L(watcher,'AHHH! YES!'), ['fx','spotlight'], ['wait',.8],
      ['encore'], ['put','me','mid','idle'], ['put','paz','left','idle'],
      ['put',host,'right','idle'], ['put',guest,'farL','idle'],
      ['cam','wide'], L(host,'How am I supposed to follow that?'), L('paz','Start by asking us to dance.')
    ];
  };
  return [
    L('paz','Wait. What if one of us takes the chair and the other dances for her? We’ve got a pole and a perfectly good audience.'),
    ['choice', [
      { t:'I dance at the pole. Paz takes the chair.', beats:solo('me','paz') },
      { t:'Let Paz dance. I take the chair.', beats:solo('paz','me') },
      { t:'Skip the encore and join the clients.', beats:[L('me','Save that one for next time.')] }
    ]]
  ];
}

// Both answers precede the dance. A night is a separate invitation.
function togetherDance(id, guest) {
  const partner = guest || id;
  return { t: 'Yes, a dance in here. We stay in sight of each other.',
    fx: { sis_touch: 'both', sis_two: 'hands', paz_did: 'touch', sis_dance: true, heat: 9, rep: -4, charm: 1 },
    beats: [
      ['cam', 'wide'], L(id, 'May we get a little closer? Tell me where I can put my hands.'),
      ['if',{sis_belly:true},[L('me','My breasts this time. Over the fabric first. One song.','nod')],[L('me', 'Yes. My hips and my bottom, where I show you. One song.', 'nod')]],
      L(partner, 'And you, Paz?'), L('paz', 'Yes. My waist and my breasts, where I guide you. If either of us says peaches, we stop.', 'nod'),
      L(id, 'Understood. Either of you.'),
      ['do', 'me', 'dance_invite', id], ...(guest ? [['do', 'paz', 'dance_invite', guest]] : []),
      ['do', 'me', 'dance_hip', id],
      ['exchange', 'me', 'paz'], ['wait', 1], ['if',{sis_belly:true},contactOffer(id,'sis_me_skin','bust'),contactOffer(id,'sis_me_skin')],
      ['narr', 'Across the room Paz caught her eye and raised an eyebrow.'],
      L(id, 'That beautiful face, and that little smile. You know exactly what a turn like that does to me.'),
      L('me', 'Mmm… you were looking at my face?'), L(id, 'Sometimes. Your hips and your bottom deserve a compliment of their own.'),
      L('me', 'Paz, did you hear that?'), L('paz', 'I heard. My turn. Let’s see if I can get two sentences.'),
      ...(!guest ? [['do', 'me', 'dance_part', id], ['do', 'me', 'idle', 'paz'], ['walk', 'me', 'right'], ['do', 'paz', 'dance_invite', id]] : []),
      ['do', 'paz', 'dance_guide', partner], ...contactOffer(partner, 'sis_paz_skin','bust'),
      ['narr', 'Paz guided a hand from her waist upwards. She kept her eyes on {name}, who gave her a small nod.'],
      L(partner, 'You have a beautiful figure, Paz. The curve of your breasts, the way you hold yourself.'),
      L('paz', 'You mean the way I stand?'), L(partner, 'Yes. And now you’re laughing at me. You have a lovely laugh, too.'),
      L('paz', 'Ah… two sentences. I win.'), ['wait', 1], L('me', 'Still good?'), L('paz', 'Yes. And that’s the last note. Time for a glass of water.'),
      ['exchange'], ['cam', 'wide'], ['dance_end'],
      ['do', 'paz', 'idle', 'me'], ['do', 'me', 'idle', 'paz'], ['cam', 'wide'],
      ['narr', 'The hands fell away. Paz reached for her glass.'],
    ] };
}

function sharedNight(id, guest) {
  return { t: 'Both stay as the host’s lovers. 3x the night fee each.',
    fx: { sis_two: 'both', sis_shared: true, paz_did: 'night', heat: 8, rep: -5, brands: -1, whisper: 1, fame: 1 },
    beats: [
      L('me', 'I’d like to stay with you. Paz, what do you want?'),
      L('paz', 'I want to stay too. Together. And we can still change our minds.', 'nod'),
      L(id, 'Of course. Triple the night fee for each of you, paid separately.'),
      ...(guest ? [['exit', guest, 'offL']] : []), ['fx', 'fade'],
    ] };
}

// Hosts without a regular dinner companion invite a second client from the book.
const guests = {
  viktor:'odile', tanabe:'noor', sterling:'dorian', aurelio:'valentina',
  americo:'rocco', harlan:'holt', gu:'sabine', lucan:'emeric',
  aldous:'basil', perpetua:'aldous', basil:'perpetua'
};
SCENES9.sis_invite = invitation;
SCENES9.sis_debrief = debrief;
for (const [id, c] of Object.entries(ALL)) {
  if (CLIENTS7[id]) {
    Object.assign(SCENES9, expectingScenes(id,c));
    SISTER[id] = {
      ask: 'Would Paz join you? Two and a half times the fee, divided equally.',
      up: 'Triple it, then. Two envelopes.', no: 'I understand.', see: 'I saved you both seats by the window.',
      door: 'Paz, would you like to dance?'
    };
  }
  SCENES9['private_wear_'+id] = wardrobe(id,c.set,false);
  SCENES9['sisters_wear_'+id] = wardrobe(id,c.set,true);
  SCENES9['tip_'+id] = advice(id,c.set);
  if (!COMPANY[id]) {
    const guest = guests[id] ?? 'bastian';
    COMPANY[id] = [guest,ALL[guest].n + ' is joining us for dinner. I promised one song before the coffee.','Paz, I’d like to ask you for a dance. You set the terms.'];
    PRAISE[id] = ['That smile has made me forget the next line.', 'Paz, you have a beautiful way of making an entrance.'];
  }
}

for (const [id, o] of Object.entries(SISTER)) {
  SCENES9['pv_morning_'+id] = morningAfter(ALL[id]);
  SCENES9['solo_suite_'+id] = soloRoom(id);
  SCENES9['suite_'+id] = nightRoom(id, COMPANY[id][0]);
  const request = styling(id, ALL[id].set);
  if (request) SCENES9['style_'+id] = request;
  const c = ALL[id], set = c.set, both = [['put', id, 'right', 'idle'], ['enter', 'me', 'mid', 'offL'], ['enter', 'paz', 'left', 'offL'], ['cam', 'wide']];
  SCENES9['ps_' + id] = { set, time: 'night', beats: [['put', id, 'right', 'talk'], ['put', 'me', 'mid', 'hip'], ['cam', 'two', id], ['music', 'soft'], L(id, o.ask, 'talk'), ['cam', 'close', 'me'], ['think', THINK], ['choice', [
    { t: "I'll put it to her. She answers for herself.", fx: { sis: 'ask', sis_n: c.n }, beats: [['do', 'me', 'nod']] },
    { t: 'Three times the fee, and her half goes to her, not to me.', fx: { sis: 'up', sis_n: c.n, charm: 1 }, beats: [['do', 'me', 'point'], L(id, o.up, 'surprise')] },
    { t: 'Ask me again another time.', fx: { sis: 'later' }, beats: [['do', 'me', 'shrug']] },
    { t: 'No. My sister is not on the menu.', fx: { sis: 'no', rep: 5, brands: 1 }, beats: [['do', 'me', 'shake_head'], L(id, o.no, 'nod')] },
  ]]] };
  // the two of them at work: one client, one table, one set of rules
  SCENES9['sh_' + id] = { set, time: 'night', beats: [...both, ['music', 'soft'], L(id, o.see, 'surprise'), ['cam', 'two', 'paz'],
    ['if', { sis_pact: true }, [L('paz', "Same rules as ever. When one of us says 'peaches', it's coats.", 'proud')], [L('me', "There are two of us and one set of rules. When either of us says 'peaches', we both get our coats.", 'explain'), L('paz', "And I'm eating. I'm saying that now, so nobody's hurt.", 'proud')]],
    ['cam', 'two', id], ['think', 'We looked at each other. We used to do this to our old landlord.'], ['choice', [
      { t: 'We walk it together. One carpet, two of us.', fx: { sis_do: 'walk' }, beats: [['do', 'me', 'link_arms', 'paz'], ['wait', 1]] },
      { t: 'The pole. Both of us.', fx: { sis_do: 'pole', fame: 1 }, beats: [['do', 'paz', 'flirt'], L('paz', "I've been practising on the bus stop.", 'laugh'), ['fx', 'spotlight']] },
      { t: 'We sit down to dinner, and we work as a team.', fx: { sis_do: 'team' }, beats: [['do', 'me', 'toast', id], ['cam', 'wide'], ['narr', 'It went the way it used to go with the landlord. Paz asked the questions nobody asks. {name} waited until the answer had made them soft, and then she mentioned money.'], ['cam', 'two', 'paz'], ['choice', [
        { t: 'Paz laughs, I name the price.', fx: { sis_deal: 'good', friend_paz: 1 }, beats: [['do', 'paz', 'laugh'], L('me', "That's the fee for the two of us. The laugh is extra. You've heard it four times.", 'flirt'), L(id, 'I had been counting. I made it five.', 'laugh')] },
        { t: 'I praise them, Paz sulks.', fx: { sis_deal: 'good', charm: 1 }, beats: [['do', 'paz', 'crossed'], L('paz', "She said you were generous. I said we'd see.", 'crossed'), L(id, '...What would it take for her to stop looking at me like that?', 'surprise'), ['think', 'We told them what it would take.']] },
        { t: 'Ask for double again. Both of us. With a straight face.', fx: { sis_deal: 'far' }, beats: [['do', 'me', 'proud'], ['do', 'paz', 'proud'], ['if', { paz_skill: '>=3' }, [L(id, '...Neither of you blinked. I have never been so well robbed. Yes.', 'surprise'), ['set', { sis_deal: 'best' }]], [['do', 'paz', 'laugh'], L('paz', "Sorry. SORRY. I can't do the face.", 'laugh'), L(id, 'What a pity. I was about to say yes.', 'laugh')]]] },
      ]]] },
    ]]] };
  // asked of Paz, by herself, with {name} out of the room
  SCENES9['sd_' + id] = { set, empty: true, time: 'night', beats: [['put', id, 'right', 'think'], ['put', 'paz', 'mid', 'idle'], ['cam', 'two', id], ['music', 'soft'], ['narr', '{name} had gone for the coats.'], L(id, o.door, 'talk'), ['cam', 'close', 'paz'], ['wait', 1],
    ['if', { sis_go: 'yes' }, [['if', { paz_charm: '>=3' }, [
      L('paz', "Ask me something first. Ask me what I'd like for breakfast.", 'think'), ['do', id, 'laugh'], L('paz', "Then I'll stay. I've decided it, just now, and nobody's holding my coat.", 'proud'), ['set', { paz_did: 'night', paz_charm: 1 }], ['fx', 'fade'], ['narr', '{name} went down in the lift with two coats, and sent one of them back up.'],
    ], [
      L('paz', "Yes. But I say where, and it's over the dress, and when I say 'peaches' you turn into furniture.", 'proud'), ['do', 'paz', 'slow_dance', id], ['cam', 'close', 'paz'], ...contactOffer(id, 'sis_paz_skin'), ['wait', 2], L('paz', 'Peaches.', 'nod'), ['do', id, 'surprise'], ['narr', 'It stopped at once. {name} came in with the coats and looked from one to the other, and Paz was smiling at the ceiling.'], ['set', { paz_did: 'touch', sis_touch: 'coats' }],
      L(id, 'Paz, would you like to stay tonight?'),
      ['choice', [
        { t: 'Paz — Stay the night.', fx: { paz_did: 'night', sis_two: 'paz' }, beats: [L('paz', 'Yes. I’ll let my sister know.'), ['fx', 'fade']] },
        { t: 'Paz — Catch the taxi home.', beats: [L('paz', 'No, thank you. My coat’s already on its way.')] },
      ]],
    ]]], [
      L('paz', "No, thank you. I had a lovely time, and I'm going home with my sister.", 'shake_head'), L(id, 'Then I shall ring for the car. Thank you for the evening.', 'nod'), ['enter', 'me', 'left', 'offL'], ['do', 'me', 'link_arms', 'paz'], ['set', { paz_did: 'no', friend_paz: 1 }],
    ]]] };
  // two of them and two of us: each sister with somebody else, each at her own end of the house, and either may go
  const co = COMPANY[id]; if (co) SCENES9['sq_' + id] = { set, empty: true, time: 'night', beats: [['put', id, 'right', 'talk'], ['put', co[0], 'backR', 'idle'], ['put', 'me', 'mid', 'hip'], ['put', 'paz', 'left', 'idle'], ['cam', 'wide'], ['music', 'soft'], L(id, co[1], 'talk'), ['do', 'me', 'cheers', id], L(id, PRAISE[id][0], 'talk'), L(co[0], PRAISE[id][1], 'talk'), ['cam', 'two', 'paz'], ['do', 'paz', 'idle', 'me'], ['do', 'me', 'idle', 'paz'], ['wait', 1], ['think', "Paz looked at me, and I looked at Paz. It's the look we have for landlords, waiters and good news."], ['walk', co[0], 'farL'], ['wait', 1.6], ['do', 'paz', 'idle', co[0]], ['do', co[0], 'talk', 'paz'], ['cam', 'two', co[0]], L(co[0], co[2], 'talk'), ['cam', 'close', 'paz'], ['wait', 0.8],
    ['if', { sis_go: 'yes' }, [L('paz', "I like being asked. I'd say yes, for my part. You do your end of the house, and I'll do mine.", 'shy')], [L('paz', "That's a lovely offer, and no. I've got a taxi and a word, and I'm using both.", 'shake_head')]],
    ...sistersEncore(id,co[0]),
    ['cam', 'close', 'me'], ['think', "Two of them, two of us. I catch Paz’s eye. We can stay together or go our separate ways."], ['choice', [
      togetherDance(id, co[0]),
      { t: 'A hand each, where each of us says. Different rooms.', if: { sis_go: 'yes' }, fx: { sis_touch: 'both', sis_two: 'hands', paz_did: 'touch', heat: 9, rep: -4, charm: 1 }, beats: [['do', 'paz', 'slow_dance', co[0]], ['cam', 'two', 'paz'], ...contactOffer(co[0], 'sis_paz_skin'), ['exit', 'paz', 'offL'], ['exit', co[0], 'offL'], ['cam', 'two', 'me'], ['do', 'me', 'slow_dance', id], ...contactOffer(id, 'sis_me_skin'), ['cam', 'close', 'me'], ['wait', 2], ['think', 'I could hear a gramophone, a long way off. I said where, and I said how long, and I said stop.'], ['enter', 'paz', 'left', 'offL'], ['enter', co[0], 'farL', 'offL'], ['cam', 'close', 'paz'], L('paz', "Hello. I said 'peaches'. It works in there, too.", 'laugh')] },
      { t: 'I will, and Paz sits this one out.', fx: { sis_touch: 'me', sis_two: 'hands', paz_did: 'no', heat: 7, rep: -3, charm: 1 }, beats: [L('paz', "I'll be on the sofa. With the cheese. WATCHING THE CLOCK.", 'point'), ['do', 'me', 'slow_dance', id], ...contactOffer(id, 'sis_me_skin'), ['cam', 'close', 'me'], ['wait', 2], ['think', 'I said where, and I counted to twenty, and I said stop. Paz had counted, too. She had got to nineteen.']] },
      { t: 'Paz says yes for herself. I would rather not.', if: { sis_go: 'yes' }, fx: { sis_touch: 'paz', sis_two: 'hands', paz_did: 'touch', heat: 6, rep: -2, friend_paz: 1 }, beats: [['do', 'paz', 'slow_dance', co[0]], ['cam', 'two', 'paz'], ...contactOffer(co[0], 'sis_paz_skin'), ['exit', 'paz', 'offL'], ['exit', co[0], 'offL'], ['cam', 'close', 'me'], ['think', 'I drank a glass of water and looked at a door. It was a perfectly ordinary door.'], ['enter', 'paz', 'left', 'offL'], ['enter', co[0], 'farL', 'offL'], ['cam', 'close', 'paz'], L('paz', "You've been looking at the door, haven't you? I said when, and it stopped.", 'laugh')] },
      { t: '"Peaches." We are both going home.', fx: { sis_touch: 'none', sis_two: 'none', paz_did: 'no', rep: 4, friend_paz: 2, brands: 1 }, beats: [['do', 'me', 'link_arms', 'paz'], L(id, 'Peaches it is. Somebody find the coats. Thank you for the evening, both of you.', 'nod'), ['exit', 'me', 'offL'], ['exit', 'paz', 'offL']] },
    ]],
    // the night is a second question, and only for whoever has said yes to the first
    ...[['both', ['both', 'me', 'paz']], ['me', ['me']], ['paz', ['paz']]].map(([k, l]) => ['if', { sis_touch: k }, [['cam', 'two', id], L(id, k === 'paz' ? "It's late, and it's raining. Paz, there's a room at the far end of the house, if you'd like it. That's a new question, and it can have a new answer." : "It's late, and it's raining. There are rooms at both ends of this house. That's a new question, and it can have a new answer.", 'talk'), ['choice', [...(k === 'both' ? [sharedNight(id, co[0])] : []), ...l.map((q) => NIGHTS(id, co[0])[q]), { t: 'That was enough for one evening. Our coats, please.', fx: { rep: 1, friend_paz: 1 }, beats: [L(id, 'Then it was a good evening. The car is warm.', 'nod'), ['do', 'me', 'link_arms', 'paz'], ['exit', 'me', 'offL'], ['exit', 'paz', 'offL']] }]]], []]),
  ] };

  if (!co) {
    const solo = SCENES9['sd_' + id];
    const dance = togetherDance(id);
    dance.beats.push(L(id, 'Would you both like to stay tonight? Triple the usual night fee each.'),
      ['choice', [sharedNight(id), { t: 'Just the dance. We’re heading home.', beats: [L('paz', 'I’ll call the taxi.', 'nod')] }]]);
    solo.beats = [['if', { sis_go: 'yes' }, [
      ['put', id, 'right', 'talk'], ['put', 'paz', 'left', 'idle'], ['put', 'me', 'mid', 'idle'], ['cam', 'wide'],
      L(id, 'One last dance with each of you before you go?'),
      ['choice', [dance, { t: 'I’ll fetch the coats. Paz can answer for herself.', beats: [['exit', 'me', 'offL'], ...solo.beats] },
        { t: 'No, thank you. We’re leaving together.', fx: { paz_did: 'no' }, beats: [L('paz', 'Taxi’s here.', 'wave')] }]],
    ], solo.beats]];
  }

  // the lie, found out in the first minute
  SCENES9['st_' + id] = { set, time: 'night', beats: [...both, ['music', 'tense'], L(id, o.see, 'surprise'), L('paz', 'Hello! Where do you want us? Are the gloves here already?', 'cheers'), ['cam', 'close', id], L(id, 'Gloves? ...Your sister said you knew what the evening was.', 'surprise'), ['cam', 'close', 'paz'], ['wait', 1.2], L('paz', '{name}. What is the evening?', 'think_down'), ['cam', 'close', 'me'], ['think', 'She had done her nails.'], ['choice', [
    { t: '"I lied to you. Get your coat. We are going home."', fx: { sis_end: 'left', rep: 3, friend_paz: -3 }, beats: [['do', 'me', 'plead'], L(id, 'Go. Both of you. Please. I would not have opened the door, if I had known.', 'nod'), ['exit', 'paz', 'offL'], ['exit', 'me', 'offL'], ['narr', 'Nobody was paid. In the taxi Paz looked out of one window and {name} out of the other.']] },
    { t: '"Wait in the car. I will do this on my own."', fx: { sis_end: 'stay', friend_paz: -5 }, beats: [L('paz', "I'm not waiting in a car. I'm not a dog. I'm going home on the bus.", 'angry'), ['exit', 'paz', 'offL'], L(id, 'We could call it off. ...No? You are a cold one, tonight.', 'think'), ['think', 'I walked twelve looks. I could tell you the colour of the bus.']] },
    { t: '"It is only an evening. Do not make a scene."', fx: { sis_end: 'push', friend_paz: -8, rep: -8, heat: 10, paz_gone: true }, beats: [['wait', 1], L('paz', "I'm not making a scene. I'm leaving one.", 'cry'), ['exit', 'paz', 'offL'], L(id, 'I think you had better go after her. I would like you to go, in any case.', 'crossed'), ['narr', 'The client paid for the taxi and for nothing else. By the time {name} got home there was a gap on the shelf where Paz kept her mug.']] },
  ]]] };
}
