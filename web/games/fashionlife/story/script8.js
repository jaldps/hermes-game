// Private clients who offer more for more. They admire her out loud, name a price for a touch or for the night, and she decides: yes, up to here, or no.
// Every answer costs something and opens something. Everybody is a grown woman or a grown man, nothing happens that she has not said yes to,
// and what follows a yes happens behind a door: the picture fades and the story goes on afterwards.
import { scenes, when } from './write.js';
import { CLIENTS, evenings } from './script5.js';

export const CAST8 = {
  bastian: { n: 'Captain Roe', role: 'a private client. Forty years at sea, eleven on dry land, still walks as if it moved.' },
  dorian: { n: 'Dorian Fisk', role: 'a private client. Owns four nightclubs and has not danced in any of them.' },
  noor: { n: 'Samira Selim', role: 'a private client. Makes perfume, and says out loud what others only smell.' },
  rocco: { n: 'Rocco Bellandi', role: 'a private client. Boxing promoter. Has heard the word no, but only from doctors.' },
  sabine: { n: 'Sabine Quell', role: 'a private client. Sells sculpture and would rather keep it.' },
  lucan: { n: 'Councillor Prewitt', role: 'a private client. Standing for mayor, mostly behind curtains.' },
  emeric: { n: 'Emeric Dahl', role: 'a private client. Thirty-one, sold a company, bought a sofa.' },
  valentina: { n: 'Contessa Sforzi', role: 'a private client. Three husbands, two theatres, no regrets she can name.' },
  carla: { n: 'Carla Bellandi', role: 'Rocco\'s sister. Runs his corner, his books and his temper.' },
  ilse: { n: 'Ilse Varga', role: 'Mr. Varga\'s sister. Broke every one of his rules before he had written them down.' },
  maren: { n: 'Maren Dahl', role: 'Emeric\'s older sister. Reads the card before he does.' },
  ines: { n: 'Ines Duarte', role: 'Dorian\'s oldest friend. Plays the records at the Velvet.' },
};

/** The evening itself, written like CLIENTS in script5.js. need: when they begin to ring. night: what staying is worth, in fees. brings: what it opens. */
export const CLIENTS8 = {
  bastian: { set: 'villa', n: 'Captain Roe', pay: 1200, night: 1.4, brings: { rep: 2, charm: 1 }, hi: "Permission to come aboard is yours, miss. I'd stand up faster, but the house is on the level and it confuses my knees.", ask: "I'd like a dance. A close one, the way we did it in port, when nobody knew when the next one was. Double for that. If you'd rather keep a yard of deck between us, half, and no hard feelings.", close: "There she goes. The floor's moving again. I've missed that, you know. I've missed that more than the sea.", cold: 'A yard of deck it is. Half. I have kept a proper distance from better coastlines, and regretted every one.', pole: "That's off the Marigold! That's her actual mast! I slid down that at nineteen, with less grace. Full pay! All hands!", offer: "It's late, and there's a wind getting up. I'd be honoured if you stayed. Clean sheets, a fire, and a man who still can't believe his luck. Double what you'd expect, and breakfast.", perk: 'Every harbour on the coast, and somebody in it who owes the captain a favour.', yes: "He asked before everything, and said thank you after. In the morning he'd made porridge, badly, and hoisted a small flag in the garden. He wouldn't say what it meant.", no: "Aye. Fair wind, then. I'll stand at the gate till I see your lights go round the bend. It's a habit." },
  dorian: { set: 'penthouse', n: 'Dorian Fisk', pay: 1500, night: 1.7, need: when('whisper>=1'), brings: { fame: 4 }, hi: "Every night two thousand people come to look at each other in the dark, and I count them. Tonight I'm counting one. Turn round. ...One.", ask: "Here's how I work. Dance with me, close, and it's double. I pay well for things I can't buy at the bar. Stay over there and it's half, and I'll tell myself it's the lighting.", close: "I own four dance floors. Do you know how long it's been? They all think I don't like to. I don't like to be SEEN to.", cold: "Half. It's the lighting. It's definitely the lighting.", pole: "I've got eleven of those, and professionals on every one. Not one of them ever looked as if she was enjoying the conversation. Full price.", offer: "Stay. I'll be blunt, I'm better at it. I want you in that bed tonight, and I want your name in lights over the Velvet by the weekend. You can have the second without the first. I'd just sulk.", perk: 'Her name in lights over the Velvet.', yes: "He turned off every light in the building to do it, all forty floors. It was the only time I ever saw him not count anything. By Saturday I was two metres high and blinking.", no: "Ha! All right. The lights go up anyway. Smaller. Blue instead of pink. I said I'd sulk." },
  noor: { set: 'villa', n: 'Samira Selim', pay: 1600, night: 1.4, need: when('fame>=14'), brings: { charm: 2, mag: 1 }, hi: "Don't speak yet. You came through the garden, you ate an orange in the taxi, and you were a little bit angry with somebody at noon. Good evening.", ask: "I can't work across a room. Dance with me, with my face against your neck, and I'll pay twice and learn something. Or stay by the window for half, and I'll make do with the curtain.", close: "There. Under the soap. There you are. I've been trying to bottle that for eleven years and I didn't even know whose it was.", cold: 'The curtain, then. It smells of my aunt. Half.', pole: "Brass and warm skin. Nobody's ever done brass and warm skin. Keep going. Full fee. PENCIL!", offer: "Stay until morning. I want to know what you smell of at six o'clock, before you've decided who to be. That's the most indecent thing I've ever said to anybody, and I've said a great many.", perk: 'A perfume with no name on the bottle, only a drawing of her back.', yes: "She was slow, and she was curious, and she laughed in the dark. At six she wrote one word on a label, stuck it on an empty bottle, and wouldn't show me.", no: "Then leave me the scarf. ...No? Quite right. One shouldn't give perfumers scarves. We never give them back." },
  rocco: { set: 'mansion', n: 'Rocco Bellandi', pay: 1700, night: 1.8, need: when('whisper>=1 fame>=12'), brings: { fame: 3, inf: 1 }, hi: "LOOK at her! Ladies and gentlemen! In the red corner! ...There's nobody else here. I do that. I do that on my own, too.", ask: "Simple. You dance with Rocco, nice and tight, it's double. You don't, it's half. That's boxing. You get in close or you go home on points.", close: "You lead with the left! Nobody told me she leads with the left! I'm on the ropes here!", cold: "On points. Half. I'm not upset. This is my face.", pole: 'My corner post! She has gone up my CORNER POST! Ring the bell! Somebody ring the BELL! Full purse!', offer: "Stay the night. I got a bed like a ring, I got a purse like a title fight, and Friday you walk my champion out in front of nine thousand people. Come on. Say yes. I look terrible when it's no.", perk: 'Nine thousand people on a Friday.', yes: "Loud, warm, and out for the count by one. He snored like a crowd. In the morning there were eggs for six and an envelope with a bow on it, and he couldn't look at me without grinning.", no: "...No. Okay. NO, she says! To Rocco! ...Get her a car. Get her the slow one. I want to be annoyed for longer." },
  sabine: { set: 'penthouse', n: 'Sabine Quell', pay: 1800, night: 1.4, need: when('fame>=18'), brings: { mag: 2, rep: 1 }, hi: "Please don't stand next to the bronze. I paid a great deal for the bronze, and you're making it look nervous.", ask: 'I sell people the feeling of standing close to something. I know the price of it to the centimetre. Dance with me with no centimetres at all, and I double. Across the room I pay half, as for a print.', close: "One isn't allowed to touch the good ones, you know. There's always a rope. I've just noticed there isn't a rope.", cold: 'A print, then. Numbered. I shall hang you where I can see you from the bath.', pole: "That's a Lindqvist. It's called 'Column, Waiting'. ...Well. I suppose it isn't, any more. The full fee, and I'm changing the label.", offer: "I'm going to say this badly. I say everything else well. Stay with me tonight. Not for the wall. I'd like, for once, to wake up beside something I haven't had valued.", perk: "A white room, one light, and the city's collectors in a line.", yes: "She talked with her hands, and then she stopped talking. In the morning she was drinking coffee on the floor, among all that marble, in my shirt, looking ten years younger and slightly put out about it.", no: "No. Of course. How very like the good ones. ...Mind the step. The step's by somebody." },
  lucan: { set: 'mansion', n: 'Councillor Prewitt', pay: 2100, night: 1.9, need: when('chapter>=4 whisper>=1'), brings: { run: 1, fame: 2 }, hi: 'You came by the garden gate? Good. Nobody saw? Good. I am a great supporter of the arts. I would rather that did not get about.', ask: 'I wonder whether you might consider a dance. Close. My advisers are not in the room, so it would be double. If you feel that is not the position you wish to adopt, half. I respect all positions.', close: "I have shaken nine thousand hands since March. That's the first one that didn't want anything built.", cold: 'I hear you. I hear what you are saying. Half. I will be setting up a working group.', pole: 'That is a load-bearing... that is a LISTED... good heavens. Full fee. I shall see that it gets a plaque.', offer: "Stay. There is a back staircase, and a driver who does not remember things. I could make a telephone call about the old theatre you people want for your shows. One would like to be generous. One would like... one would like you to stay, actually. That is the whole of the speech.", perk: 'The key to the old theatre, and a permit with a very large stamp.', yes: "Out of the suit he was shy, and rather funny, and he had a scar from falling off a donkey. At five in the morning he put the suit back on, and I watched the funny one go out like a lamp.", no: "Quite so. Quite so. We were never... You were never... There's a side door. There are, in fact, four." },
  emeric: { set: 'penthouse', n: 'Emeric Dahl', pay: 2400, night: 1.7, need: when('fame>=22'), brings: { inf: 3, fame: 2 }, hi: "Hi. Hello. I've got a chef, but I sent him home, and then I didn't know what to do, so there's cereal. It's very good cereal.", ask: "Okay. I wrote it on a card. 'Would you dance with me, properly close, for double.' And then the other side says, 'It's fine if not, half, don't be weird, Emeric.' I wasn't supposed to read that side.", close: "I've stopped thinking. Is this what it's like? Do you all just walk around like this?", cold: "That's fine! That's completely... see, I'm not being weird. Half. This is me not being weird.", pole: "I thought that was a very expensive lamp that didn't work! Full price. FULL price. I'm going to cry in front of a lamp.", offer: "Do you want to stay? I mean for the night. I mean with me. I'd pay you anything, and I know how that sounds, and I don't know another way to say 'please' that anyone's ever believed.", perk: 'Four million screens that show her first.', yes: "He asked if I was all right so many times that I finally put a finger on his mouth. After that he was very sweet, and a quick learner. In the morning he'd made a list of everything I'd laughed at.", no: "Okay. No, that's good. That's honest. Would you... would you just finish the cereal with me? You don't have to dance at it." },
  valentina: { set: 'mansion', n: 'Contessa Sforzi', pay: 2600, night: 1.5, need: [when('whisper>=3'), when('fame>=28')], brings: { run: 2, rep: 2 }, hi: "Ah. The one they lower their voices for. Come under the chandelier, tesoro. It has seen three husbands off. It's a very good judge.", ask: "At my age one doesn't hint, there isn't time. Dance with me, cheek to cheek, my hand where I put it and yours where you like, and I pay double. Or be a painting, over there, for half. I've plenty of paintings.", close: "Mm. My second husband danced like a wardrobe. You dance like the man who came to carry it out.", cold: "A painting, then. Hm. The others will be jealous. Half.", pole: "Brava! The late Count had that put in for the fire brigade. He was a hopeful man. The whole fee, and his cufflinks!", offer: "The car's asleep, the servants are deaf, and I'm seventy next spring and don't intend to start behaving. Stay the night with me, bella. I'll open my theatre in the autumn, and I'll open it with you.", perk: 'A theatre with red seats, and the first night of the season.', yes: "She knew exactly what she was doing and was in no hurry to do it. At breakfast she wore emeralds and nothing sensible, and told me I'd been better company than two of the three.", no: "No? Brava. I said no to a king once. He sent a horse. I'll send you a horse." },
};

// ================================================================================ THE OFFER
/** What each of them says about her, what they ask, and what they answer. bust, hips, legs: how they admire her. b, h, m: after each yes. look: when only the eyes may stay.
    no: when it is no. sour: takes a no badly. again: the next time. */
const OFFER = {
  holt: { bust: "I'm seventy-one, and I've sat through a great deal of opera. Nothing in it ever made an entrance like your breasts in that neckline. Forgive me. No, don't.", hips: 'And when you turn to go, one finds one has forgiven you for going. A magnificent behind. I choose the word with care.', legs: "I've tried to keep my eyes from where those legs meet. I've failed since nine o'clock. I'm only a fair man, not a strong one.", ask: "So I'll put it plainly, as I do. I'd pay a good deal more to touch what I've been admiring. Where, and how long, is entirely yours to say.", b: 'Thank you. That was... I had rather thought that part of my life was a photograph.', h: 'Good Lord. Worth every penny, and I was brought up to count pennies.', look: 'You drive a hard bargain, with a soft voice. Done. I shall look like a man at a museum on the last day.', no: "Quite right. I asked, you answered. That's how it ought to go. The fee stands.", again: "You'll remember what I asked you last time. I remember what you said. I've thought of very little else." },
  varga: { bust: 'Rule eleven. The host does not comment on the bosom. I wrote it this evening. I am breaking it this evening. It is superb.', hips: 'Rule twelve concerned what I see when you walk away. I could not finish the sentence. The pen stopped.', legs: 'There is no rule for the place where your thighs meet. I have looked in all the books. I have looked, I regret to say, in general.', ask: 'I propose a rule thirteen. The host may touch, for a further fee. The model says where. The model says stop. The word stop is the whole of the rule.', b: 'Eleven seconds. You counted too. I shall not write that one down. I shall simply know it.', h: 'It is not symmetrical. It is better than symmetrical. I must lie down.', look: 'To pay for looking. It is absurd. It is exact. I accept.', no: 'Then rule thirteen is struck out. In ink. It looks very well, struck out.', again: 'Rule thirteen. I did not strike it out. I have been polishing it.' },
  odile: { bust: "Everybody paints breasts, darling, and nobody ever gets the weight. Yours, in that light, make me want to ring four museums and shout.", hips: "And that behind. I've got a Maillol in the hall, and she'd turn to the wall if you walked past her.", legs: "I'm being good. I'm not even mentioning where your legs end and the interesting shadow begins. There. I've mentioned it.", ask: "May I? I'd pay for it, handsomely, because then it's honest. My hand, your rules, and you take it off me the moment you're bored.", b: 'Oh. Warm. They never tell you that about masterpieces. Of course they don\'t. They\'re all in Paris, freezing.', h: "I take it back about the Maillol. I'm giving her to the neighbours.", look: 'You charge me for my own eyes! Oh, I do like you. Done.', no: 'No. Then I shall want it for ever. You do see that you\'ve just made it priceless.', again: "I've been terribly well-behaved since last time. It's been dreadful for my skin." },
  viktor: { bust: 'I have mountains. I have two mountains, with a railway. I look at you in this dress, and I want to sell the railway.', hips: 'And behind! When you walk to the samovar, the dogs stand up. These dogs do not stand up for generals.', legs: 'What is between such legs a man does not say aloud in front of the bear. So. I have not said it. The bear knows.', ask: 'I am a direct man. I would like to touch. I will pay like for a horse, no, for TWO horses. You say where, you say enough, and Viktor hears enough the first time.', b: 'So. Now I must sit. If my heart stops, tell them it was the herring.', h: 'My grandfather said, never trust a man with cold hands near a stove. Now I understand my grandfather.', look: 'Pay to look, in my own house! Ha! This is robbery! I respect robbery!', no: "No is no. I drink to no. You see? Already I am friends with it.", again: 'Again you come, again I am a big stupid man with a big stupid face.' },
  tanabe: { bust: 'I had prepared a sentence about the moon. Then you took off your coat, and it became a sentence about your breasts. I apologise to the moon.', hips: 'When you turned at the window, a train went past. I did not see which one. I always see which one.', legs: 'There is a third sentence. It is about where your legs meet. I practised it, and the chair blushed.', ask: 'I would like, if it is permitted, to touch. I would pay for the permission, not for you. You would tell me where. You would tell me when it is over. I am very good at being quiet.', b: '...I have no more words this evening. It is only ten o\'clock.', h: 'The book also did not mention this. I am beginning to doubt the book.', look: 'To look, and to pay for looking. This is how I have always felt about gardens.', no: 'Thank you for saying it so clearly. In my language it takes four sentences and a gift.', again: 'I have saved three sentences since you left. They are all the same sentence.' },
  sterling: { bust: "Can I say something? As a producer? Those breasts are a FRANCHISE. That's three pictures and a theme park!", hips: "And the reverse angle! Who shot the reverse angle! I'd give that behind its own trailer! Bigger than MINE!", legs: "I'm not even gonna say what I'm thinking about the bit where the legs meet. My lawyer's face just appeared in the pool.", ask: "So here's my pitch. I'd love to touch, I'd pay a stupid amount of money, and you're the director. You say action. You say cut. I never go over. Ask anybody.", b: "CUT! No, you say cut! ...You said it? Okay. Okay. Best scene I was ever in.", h: "I felt that in my SEQUEL.", look: "You want me to pay to LOOK? That's... that's MOVIES. You just invented movies. Deal!", no: "No? Okay! No! Great note! I take notes! My hands are in my pockets, look, they're in there, they live there now!", again: "I rewrote it since last time. It's the same pitch, but I'm more vulnerable." },
  aurelio: { bust: 'Forgive an old house its bad manners. When you came in, señorita, with that neckline and what lives in it, every candle on the east side leaned over.', hips: 'And when you climbed the stairs in front of me, I thanked the architect. I had never understood why he made them so steep.', legs: 'Of what waits where your thighs meet I say nothing. But I have crossed myself twice, and I am not a religious man.', ask: 'I would give a great deal to touch, and a great deal more to be told that I may. You will say where. You will say when. The house and I obey the lady.', b: 'It is a long time since anything in this house was warm. You hear? Even the clock has stopped to listen.', h: 'Ay. The stairs, the architect, and now this. I shall have a mass said for the architect.', look: 'You sell a hungry man the smell of the bread. It is cruel. It is good business. Sold.', no: 'Then it is no, and the house will not slam a single door. I have spoken to it.', again: 'The candles knew you were coming. They have been leaning since Tuesday.' },
  americo: { bust: "Eighty-one years, and I've seen Carnival eighty-one times, and I tell you, meu bem, no float ever came round the corner like your chest!", hips: "And the bunda! Ai! I saw you walk past the kiosk, and I ordered three coconuts to have something to hold!", legs: "And where the legs meet... no! I promised my doctor! I promised my doctor AND the priest!", ask: "Let an old man touch, once, where you say! I pay like a young fool! And you say 'basta, Américo', and I basta! I'm famous for my basta!", b: "Basta! I say it myself! Any more, and you'll have to carry me home!", h: "Now I can tell Saint Peter I've been. He'll say, been where? I'll say, wait till you see who's coming after me!", look: "Pay for looking! At my age it's the same thing, only with less running! Here, take it, take it!", no: "Good! Good! A no with its back straight! I've been turned down by the best, and you're the best of them!", again: "I've been doing my exercises! Look at that! The left one goes up almost as high as the right one!" },
  harlan: { bust: "I don't pay compliments, I make valuations. Your breasts are the best thing on this floor, and there's a Rothko on this floor.", hips: "And the rear elevation. I've put up eleven towers. I never got a curve past the engineers that did what yours does just standing there.", legs: "Then there's the point where your legs meet. I've lost the thread of two meetings about it, and you weren't at either.", ask: "I want to touch you, and I'd like to pay for it, so that you know exactly what it is and can turn it down. Name the place. Say when it's over. It's over when you say.", b: "I'd forgotten hands were for anything but signing.", h: "I'm going to have that lobby redone.", look: 'A licence to look, no occupancy. You should sit on my board.', no: "Clean. No hedging. Do you know what I'd pay for a lawyer who could do that?", again: "Same offer as before. I don't improve offers. ...Fine. I've improved it." },
  gu: { bust: 'My interpreter declines to translate this. I shall do it myself. Your breasts are extraordinary. He is hiding behind the screen.', hips: 'He also declines the remark about your behind. It was a long remark. There was a comparison with the bridge at Lugou.', legs: 'As for where the legs meet, he has resigned. He was with me for nineteen years.', ask: 'I wish to touch. I am told I must first ask, then pay, then stop when you say. It is a great deal of procedure. I find that I enjoy the asking.', b: 'So that is what is meant by permission. It makes the hand much lighter.', h: 'I shall re-employ the interpreter. I need somebody to tell.', look: 'I pay, and I receive nothing, and I am happy. Explain this to me. No. Do not.', no: 'The word again! It is even better with a reason to say it. Bring the lady a tangerine.', again: 'I have practised asking on the staff. They all said yes. It was very disappointing.' },
  // the new ones
  bastian: { bust: "I've rounded both capes, miss, and I never saw a pair I'd sooner be wrecked on than what you've got under that dress. That's the most respectful way I know to say it.", hips: "And a stern on you that'd make a harbour pilot weep. I mean it kindly. I'm told one can't say it any more. I'm eighty in June, I'll risk it.", legs: "And then I got to where your legs meet, and dropped anchor, and I've been no use since.", ask: "I'd give a lot to lay a hand on you. Properly paid, properly asked. You're the captain of it. You say avast, and I avast.", b: 'Well. I can go ashore now. I can tell them I saw it.', h: 'Steady as she goes. Not her. Me.', look: "Just to look? I've paid for a telescope to look at less. Aye, done.", no: "Aye aye. That's an order, and I've never disobeyed one from a better officer.", again: "I hoisted that flag again when I saw your car. I'll tell you what it means one day." },
  dorian: { bust: "I've got mirrors, lasers and a machine that makes snow. You've got those breasts and one strap doing all the work. I'd fire the lot and keep the strap.", hips: "And that ass. I watched you cross the room and I raised the price of my own drinks.", legs: "What's between those legs has had my full attention since the lift opened. I run four businesses. None of them can say that.", ask: "So. I want my hands on you, and I'm good for it. You pick the place, I pick up the bill. You say stop, I stop. I've thrown men out on their heads for not knowing that word.", b: "Two thousand people a night, and I haven't felt a heartbeat in years. That was yours. ...No. That was mine.", h: "I'm closing on Mondays from now on. I'll need Mondays to think about it.", look: "A cover charge. You're charging ME a cover charge. God, that's beautiful.", no: "Right. You heard her, Dorian. Hands on the glass. The glass is cold. The glass is a comfort.", again: "I've kept the booth empty since you were last here. Do you know what that booth costs me an hour?" },
  noor: { bust: "Skin is warmest just here, between the breasts. It's where I'd put the perfume, if I were allowed. I've thought about being allowed since the soup.", hips: "And you've the kind of hips one follows into the wrong street. I would. I'd be found days later, perfectly happy.", legs: "And higher up, where your thighs meet, there's a note no one's ever been honest about. I would be. I'd be honest all night.", ask: "I'd like to touch you. I'm not going to pretend it's for work, the work's an excuse with a nice label. I'll pay, you'll tell me where, and you'll tell me when to lift my hand.", b: "Cardamom. Salt. A little bit of nerve. Don't tell me which of us that was.", h: 'Oh, that is unfair. That is a whole summer, that is.', look: "Just the eyes? They're my worst instrument. All right. I'll be bad at it, and I'll pay for the lesson.", no: "Mm. Do you know, no has a scent as well? Cut grass. I've always loved it.", again: 'I made something with your name on it. It isn\'t right. I need to check my sources.' },
  rocco: { sour: true, bust: "And those! Mamma mia! Two heavyweights, undefeated, and they come in TOGETHER! I'd sell that fight in nine countries!", hips: "And the back! Turn round! Madonn'! That's not an ass, that's a main event!", legs: "And what's between those legs, I'm a gentleman, I say nothing! I'm thinking it so loud the neighbours can hear, but I say NOTHING!", ask: "So come on. Rocco pays, Rocco touches. You tell me where, you ring the bell when it's finished. How much? Doesn't matter! I got a guy who carries it!", b: "DING DING DING! That's the bell! I heard the bell! I'm a professional!", h: "I need the stool. Get me the stool. Somebody fan me with the towel.", look: "Pay-per-view? She does PAY-PER-VIEW! I should be working for HER!", no: "What do you mean, no? NOBODY says no to... I paid for the evening! I paid for the ICE! You know what? I'm knocking a quarter off. For the ice.", again: "Rematch! I been training! I been nice to people all week!" },
  sabine: { bust: "I've handled a great deal of marble breast. It's always slightly smug. Yours move when you laugh. I've lost all interest in marble.", hips: "And the line from the waist, down and round and under. I've seen a man spend eleven years on that line and get it wrong.", legs: "And then the fold where the thigh meets the rest. In my trade one calls it 'the resolution'. I've been looking at yours, and I'm not in the least resolved.", ask: "I should like to touch it. You. I'd pay properly and I'd be careful, I'm always careful. You'd say where. And if you say stop, I stop, that's the difference between a collector and a thief.", b: "It gives. It gives back. Oh, how completely unreasonable.", h: "Eleven years. And all he had to do was ask somebody nicely.", look: "Please do not touch the exhibits. I've had that printed on four hundred little cards. It serves me right.", no: 'Then the rope goes up again. I shall stand at it. I know how to stand at a rope.', again: "I've had the bronze moved. It never recovered from you. Neither, I'm afraid, did I." },
  lucan: { sour: true, bust: 'Off the record. Entirely off. Your breasts have carried every district in this room, including the ones that never vote for anybody.', hips: 'And I should like it noted, well, not noted, that your behind has my full and unconditional support.', legs: 'As to where your legs meet, I have no public position. Privately I have thought about it through two budgets.', ask: 'I would be prepared to make a further contribution. A considerable one. In return, a hand. Mine. On you. You would set the terms, and the terms would be respected. I can say that sentence and, for once, mean it.', b: "That's the most honest thing I've had in my hand since I took office.", h: 'Carried. By acclamation. Good heavens.', look: 'An observer. You are granting me observer status. ...I accept the mission.', no: "I see. I wonder if you realise who... No. Then I think we must look again at tonight's figure. Some of it was, let us say, provisional.", again: 'You were not seen last time. I checked. I checked rather often. I think I wanted a reason to say your name.' },
  emeric: { bust: "Can I just say your breasts are, um. I had a word. I had a really good word. It's gone. They took it.", hips: "And when you walked to the window, I dropped the spoon. You heard it. That was about your... that was about the back of you.", legs: "And I'm trying so hard not to look where your legs meet, I've been staring at a plant for ten minutes. I know everything about this plant.", ask: "Would you let me touch you? I'd pay you whatever. You tell me where, and you tell me when it's enough. I'll set a timer. No. I won't set a timer. That's weird. I'll listen.", b: 'You can feel me shaking, right? Sorry. I sold a company without shaking.', h: "Wow. Okay. I'm going to remember this when I'm ninety, and they'll think I've got something wrong with me.", look: "I can pay just to look? And it's not rude? Nobody ever tells you there's a version that isn't rude!", no: "Sure. Yes. No, I mean, sure, no. Thank you for not laughing. You're smiling a bit. That's okay. That's allowed.", again: "I got better cereal. That's not a metaphor. The other thing is also still true." },
  valentina: { bust: 'Che meraviglia. I had a bosom like that. Two duels, and a tenor fell off a balcony. Yours would have finished the opera.', hips: 'And from behind, tesoro, you are an argument against going to bed early.', legs: "And as for that sweet place where your thighs meet, I'm a Contessa, I know nine words for it, and I'm keeping them for later.", ask: "I should like to touch you. I'll pay outrageously, because outrage is good for the circulation. You will put my hand where you want it, and you'll slap it when it's had enough. I've been slapped by experts.", b: 'Ah. There. For a moment I was thirty, and it was raining in Trieste.', h: "Santo cielo. The third husband died happy, but not THAT happy.", look: "Look, and don't touch, and pay! You've made me a tourist in my own drawing room. Brava. Take it.", no: "Good. Keep a no in your purse at all times, next to the lipstick. One uses it less, but one stands better.", again: 'You see I wore the emeralds. One wears emeralds when one is about to behave badly.' },
};
/** What is told of the longest yes: she leads, and the picture goes dark. */
const DARK = ["I took the hand and put it where they'd been looking all evening. I said how. I said how slowly. Then somebody turned down the lamp, and I think it was me.", "I said yes, and I said where, and I said it in a voice I didn't know I had. The fire was nearly out. Nobody got up to see to it.", "'Slower,' I said. It turned out to be the only word anybody needed. The clock struck eleven, and nobody counted."];
const L = (id, t, g) => ['say', id, t, ...(g ? [g] : [])], ALL = { ...CLIENTS, ...CLIENTS8 };
// The surcharge belongs to one dancer and one booking. Neither answer
// sets relationship, reputation or overnight flags.
export function contactOffer(client, key, area = 'hips') {
  const paz = key === 'sis_paz_skin', who = paz ? 'paz' : 'me';
  const label = paz ? 'Paz' : 'Me';
  const lines = paz ? [
    L(client, 'I like how you take the lead, Paz. You make that turn look effortless.'),
    ['narr', 'A soft moan slipped into her answer.'],
    L(who, 'Mm… I rehearsed it in the lift. Twice.'),
    L(client, 'That smile and the way you move your hips were worth the wait.'),
  ] : area === 'bust' ? [
    L(client, 'You have a beautiful neckline. I like that you told me exactly what you wanted.'),
    L(who, 'Ah… give me a second. There.'),
    L(client, 'Of course. I could spend the rest of the song looking into those eyes.'),
  ] : [
    L(client, 'I love the curve of your waist. And that little nod when you’ve made up your mind.'),
    ['narr', 'She let out a quiet moan, then picked up the conversation again.'],
    L(who, 'Mmm… you noticed that?'),
    L(client, 'I did. You have a lovely way of taking charge without missing a beat.'),
  ];
  return [
    L(client, paz ? 'Paz, may I touch your skin under the fabric? Half as much again on your fee for this dance.' :
      'May I touch your skin under the fabric, just where you said? I’ll add half to your fee for this dance.'),
    ['choice', [
      { t: label + ' — Yes, under the fabric (+50% contact fee).', fx: { [key]: true },
        beats: [L(who, 'Yes, just there. I’ll guide you.'), ['narr', 'The touch shifted beneath the fabric.'], ...lines] },
      { t: label + ' — Keep it over the clothes (regular fee).', fx: { [key]: false },
        beats: [L(who, 'Over the fabric, please.'), L(client, 'Of course.')] },
    ]],
  ];
}

export const OFFERS = OFFER, SCENES8 = {};
evenings(CLIENTS8, SCENES8);
for (const [n, [id, o]] of Object.entries(OFFER).entries()) {
  const refuse = o.sour ? [['do', 'me', 'crossed'], L(id, o.no, 'point'), ['think', "There it is. It's always the ones who say 'gentleman'. The door's behind me and to the left."], ['choice', [
    { t: 'Take what is left of the money. Go.', fx: { pv_touch: 'docked', rep: 4, brands: 1 }, beats: [['do', 'me', 'nod'], ['exit', 'me', 'offL'], ['think', "He'll tell it differently tomorrow. Let him. I was there."]] },
    { t: '"The whole fee. And I will say it louder with the door open."', fx: { pv_touch: 'loud', rep: 2, fame: 1, heat: 6 }, beats: [['do', 'me', 'point'], ['fx', 'shake'], L('me', "TWELVE LOOKS! That's what you bought! I counted them! Did the NEIGHBOURS count them?"), L(id, "All right! All right. The whole fee. Please. The window's open.", 'surprise'), ['exit', 'me', 'offL']] },
  ]]] : [['do', 'me', 'nod'], L(id, o.no, 'nod'), ['think', 'It is a small word. It was very quiet after it, and I was still standing up straight.']];
  SCENES8['pt_' + id] = { set: ALL[id].set, time: 'night', beats: [['put', id, 'right', 'think'], ['put', 'me', 'mid', 'hip'], ['cam', 'two', id], ['music', 'soft'],
    ['if', { ['touch_' + id]: ['yes', 'dark'] }, [L(id, o.again, 'shy')], [L(id, o.bust, 'talk'), ['cam', 'orbit', 'me'], L(id, o.hips, 'explain'), ['cam', 'close', id], L(id, o.legs, 'shy')]],
    L(id, o.ask, 'talk'), ['cam', 'close', 'me'], ['think', "It's a question, so it has an answer. It stops when I say so, and whatever I say, it's me who says it."], ['choice', [
      { t: 'My breasts. Over the dress, until I say stop.', fx: { pv_touch: 'bust', ['touch_' + id]: 'yes', heat: 8, rep: -3, charm: 1 }, beats: [['do', 'me', 'slow_dance', id], ['cam', 'close', 'me'], ...contactOffer(id, 'pv_skin', 'bust'), ['wait', 2], ['think', "Warm hands, and careful with them. I counted to twenty. Then I said stop, and it stopped."], ['cam', 'two', id], L(id, o.b, 'shy')] },
      { t: 'My hips, and what is behind them. One dance.', fx: { pv_touch: 'hips', ['touch_' + id]: 'yes', heat: 7, rep: -3, charm: 1 }, beats: [['do', 'me', 'slow_dance', id], ['cam', 'orbit', 'me'], ...contactOffer(id, 'pv_skin'), ['wait', 2.4], ['think', 'One song long. When the song ended I stepped back, and the hands stayed where I had left them, in the air.'], ['cam', 'two', id], L(id, o.h, 'surprise')] },
      { t: 'Where you have been looking all evening. I lead.', if: { charm: '>=6' }, fx: { pv_touch: 'dark', ['touch_' + id]: 'dark', heat: 14, rep: -6, charm: 2, whisper: 1 }, beats: [['do', 'me', 'hold_hands', id], ['cam', 'close', 'me'], ['wait', 1], ['fx', 'fade'], ['narr', DARK[n % 3]], ['narr', 'What it paid: more than the walking did. What it costs: people always know, and nobody ever says how.']] },
      { t: 'Say all that again. The looking is extra, the hands stay home.', if: { charm: '>=3' }, fx: { pv_touch: 'look', ['touch_' + id]: 'look', charm: 1, heat: 2 }, beats: [['do', 'me', 'flirt'], L(id, o.look, 'laugh')] },
      { t: 'No. You bought twelve looks. I am not one of them.', fx: { pv_touch: 'no', rep: 3 }, beats: refuse },
    ]]] };
}

// ================================================================================ THE NEXT DAY
/** What can come of it. on: which evenings lead to it ('touch', 'night', 'no', 'sour'); by: only after these clients. Each is told once. */
export const AFTER8 = [
  { id: 'af_wife', on: ['night'], by: ['lucan'] }, { id: 'af_lilies', on: ['night', 'dark', 'touch'], by: ['emeric', 'dorian'] }, { id: 'af_theatre', on: ['night'], by: ['valentina', 'sabine', 'noor'] }, { id: 'af_flag', on: ['night', 'touch', 'dark'], by: ['bastian', 'holt', 'americo'] }, { id: 'af_sour', on: ['sour'], by: ['rocco'] }, { id: 'af_permit', on: ['sour'], by: ['lucan'] },
  { id: 'af_photo', on: ['night'] }, { id: 'af_mirror', on: ['night', 'dark'] }, { id: 'af_vesna', on: ['touch', 'dark', 'night'], need: when('friend_vesna>=1') }, { id: 'af_box', on: ['touch', 'dark'] }, { id: 'af_cancel', on: ['night', 'dark'] }, { id: 'af_word', on: ['no'] },
];
Object.assign(SCENES8, scenes(String.raw`
## af_photo loft day
@right lexi phone
>mid me offL
#two lexi
%tense
lexi: Sweetheart, sit down. Somebody was standing across the road last night. With a lens like a drainpipe.
lexi: It's you, a doorstep, and seven in the morning. Yesterday's dress. It's a VERY good dress. [shy]
(I look happy in it. That's the part they'll print twice.)
? Buy it. Before lunch. {cash>=600} | cash=-600 heat=-10 af_pic=bought
  lexi: Six hundred for a doorstep. I know people who pay less for the house. [nod]
? Post it myself. "Good morning. Great shoes." | fame=4 inf=2 rep=-4 heat=6 af_pic=posted
  *me phone
  !phones
  lexi: Nine hundred thousand. In an hour. Half of them want the shoes and the other half want to pray for you. [laugh]
? Say it isn't me | rep=-3 heat=10 af_pic=denied
  lexi: Sweetheart. Nobody else in this city comes down a step like that. [shrug]

## af_wife cafe day
@seatA rosa idle
>mid me offL
#wide
%tense
rosa: You've a visitor. She's been and gone. She didn't sit down. She left you this. [point]
-- A visiting card, a good one. On the back, in green ink: "You're the fourth. He tells everyone the scar was a donkey. I hope he paid you properly. Mrs."
(He'd said there was nobody. No. I'd asked, and he'd admired my earrings.)
? Write back. The truth, and an apology. | rep=4 heat=-4 charm=-1 af_wife=truth
  *me write
  -- The answer came by return, on the same green ink. "Thank you. Nobody ever writes back. I run a charity ball. I need somebody who can walk."
  +brands=1 run=1
? Send her the envelope. All of it. {cash>=900} | cash=-900 rep=6 brands=1 af_wife=money
  rosa: The whole envelope? Reyes. That's the most expensive clean conscience in the harbour. [surprise]
? Put it in the drawer. He made the promise, not me. | rep=-4 heat=10 af_wife=drawer
  rosa: True. Every word. It'll still be in the drawer, though. [shrug]

## af_lilies street day
@right bruno talk
>mid me offL
#wide
%soft
bruno: There are two hundred lilies in the stairwell. TWO HUNDRED. The postman's had to lie down.
bruno: The card says, "I can't stop thinking about it. When can I see you? I've cleared the year."
(One evening. He's bought one evening, and he's trying to move into it.)
? Ring him. Kindly, clearly, once. | rep=4 af_lily=clear
  -- He was quiet for a while. Then he said it was the first time anybody had rung him to say no, instead of just not ringing.
  bruno: And the lilies? ...Can I have the lilies? [plead]
? Let him hope a little. Hope sends hampers. | cash=700 heat=10 charm=1 rep=-3 af_lily=hope
  bruno: A hamper! And another hamper! And a man in a car outside, who's been there since noon, writing a poem! [surprise]
  (The hampers were very good. I took the back stairs for a week.)
? Give the lilies to the hospital, with his name on. | rep=5 fame=1 af_lily=gave
  bruno: Now he's a benefactor! He's crying on the telephone! He says nobody ever made him look so GOOD! [laugh]

## af_flag cafe day
@right tess write
>mid me offL
#two tess
%soft
tess: A gentleman came in, left you a parcel, and tipped me forty for a glass of water. He took his hat off to the PARCEL. [surprise]
-- Inside: a brass compass, very old, polished that morning, and an envelope. The note says: "For an evening I had stopped expecting. It points home. You needn't do anything about it."
+cash=500
? Keep the compass | af_gift=kept charm=1 rep=1
  (It does point home. I checked it twice from the tram.)
? Send it back with a thank-you. He'll need it more. | rep=3 af_gift=back
  tess: He sent it straight back AGAIN. With cake. I think this could go on for years. [laugh]
? Split the envelope with Tess | cash=-250 friend_tess=2 af_gift=tess
  *tess hug me

## af_theatre agency day
@right cass phone
>mid me offL
#two cass
%soft
cass: I have had a telephone call. From a person who does not telephone. I stood up to take it. I was already standing.
cass: They want you for the opening of the season. By name. They would not say how they knew you. They laughed. It was quite a low laugh. [think]
(I know that laugh. I know what it sounds like at six in the morning.)
? "I walked for them. They liked it." | run=2 fame=2 heat=4 af_open=short
  cass: One does not ask. One simply raises the fee. [nod]
? "I'd like it on the walking. Put me on the list with the others." | rep=5 brands=1 af_open=list
  cass: Audition? You HAVE it. ...Very well. They will think us mad. They will tell everybody. [surprise]
  -- She walked eleventh out of forty, and she got it eleventh out of forty.
  +run=1
? "How much did they say?" | cash=1200 charm=1 rep=-2 af_open=fee
  cass: They said, "Whatever she says." I have waited thirty years for somebody to say that to me. [cry]

## af_mirror home day
>mid me offL
#close me
%soft
-- She slept until noon. Then she sat on the edge of the bath with a cup of tea and had a look at herself.
(Same face. I don't know what I expected. A stamp.)
? It was my idea, my price, and I had a good time. | charm=2 energy=10 af_felt=good
  *me proud
  (There. I said it out loud, and the tap didn't even drip.)
? I'd sooner have had the money and slept at home. | rep=3 energy=-8 charm=-1 af_felt=tired
  *me think_down
  (Then that's worth knowing. It cost one night to find out. I've paid more for shoes.)
? I don't know yet. I'll have some toast first. | energy=5 af_felt=toast
  *me shrug
  (It's possible to be fine and not fine. It's possible to be both, with jam on.)

## af_vesna backstage day
@right vesna crossed
>mid me offL
#two vesna
%soft
vesna: You have new boots, and you do not look at them. I know this envelope. I was offered it also. In four cities. [think]
vesna: I do not ask. I count only. One thing I will say, and then I will do my hair.
? "What did you say, in the four cities?" | friend_vesna=2 rep=1 af_ves=asked
  vesna: Two times no. One time yes, and it was nice, he had a dog. One time yes, and I should have said no. The dog is the one I remember. [shrug]
? "It was my choice." | friend_vesna=1 charm=1 af_ves=mine
  vesna: Good. Then keep it yours. Write the price on your own hand, not on theirs. [nod]
? "Are you going to tell the others?" | friend_vesna=-1 heat=-4 af_ves=scared
  vesna: I have carried bigger things down longer stairs. No. [shake_head]

## af_box loft day
@right yuna surprise
>mid me offL
#two yuna
%soft
yuna: There's a box! It's got a RIBBON! It came with a man, and the man had GLOVES! [cheers]
-- Silk, in tissue paper, in exactly her size, though nobody had asked for it. "I have a good memory for proportions."
? Wear it tonight | charm=2 fame=1 heat=4 af_silk=wore
  yuna: It fits like somebody drew round you! ...How did they know? [think]
  me: They paid attention. [shy]
? Sell it. It's worth a month's rent. | cash=650 af_silk=sold
  yuna: You sold the RIBBON as well? [cry]
? Give it to Yuna | friend_yuna=2 rep=2 af_silk=yuna
  *yuna hug me

## af_cancel agency day
@right cass idle
>mid me offL
#two cass
%tense
cass: The linen people have rung. They had you down for the spring. They now have somebody else down for the spring. [think_down]
cass: They said "a question of tone". I asked them to hum it. They rang off.
+brands=-1
? "I'll go and see them. In person. In linen." | energy=-12 rep=6 brands=1 af_linen=went
  -- She walked in, sat down, and asked them what they'd heard. Nobody wanted to be the one to say it. Twenty minutes later they'd found the spring again.
? "Then they can iron it themselves." | charm=1 fame=1 rep=-2 af_linen=let
  cass: I shall put that in a letter. I shall take out "iron". [nod]
? "Is there anybody who minds less, and pays more?" | cash=800 heat=6 rep=-3 af_linen=other
  cass: My dear. There is always somebody who minds less. That was never the difficulty. [shrug]

## af_word cafe day
@right dot write
>mid me offL
#two dot
%soft
dot: I heard something nice about you. I don't often. A very rich person told a very dull dinner that you'd turned them down flat. [laugh]
dot: They were boasting. They tell it better every time. By the pudding you'd thrown a lamp.
? "There was no lamp. Print that." | rep=4 brands=1 af_lamp=true
  dot: 'There Was No Lamp.' That's not a correction, that's a headline. [write]
? "It was a small lamp." | fame=3 charm=1 af_lamp=false
  dot: I'll put 'ornamental'. [nod]

## af_permit agency day
@right cass crossed
>mid me offL
#two cass
%tense
cass: The city has discovered a problem with our staircase. It is the same staircase as last week. [shrug]
cass: No shows here until it has been "looked into". The letter is signed by a councillor. In person. He has pressed very hard with the pen.
(A staircase. I said no in a drawing room, and he's sent a letter to a staircase.)
? Give Dot the letter, and tell her the rest | fame=2 rep=5 heat=8 brands=1 af_stair=dot
  -- It ran on page three, under a very good photograph of the stairs. By the evening the problem had been looked into.
? Walk the show in the street instead | energy=-14 fame=4 rep=2 af_stair=street
  cass: Outdoors. In heels. In front of the bus. ...They applauded from the BUS. [surprise]
? Pay for the new banister and keep quiet {cash>=400} | cash=-400 rep=-2 heat=-6 af_stair=paid
  cass: It is a very handsome banister. I shall think of him whenever I do not hold it. [nod]

## af_sour agency day
@right bruno talk
>mid me offL
#two bruno
%tense
bruno: Now don't be cross. Somebody important is telling people you're DIFFICULT. In a loud voice. At a lunch. I was under the table, I'd dropped a pear.
(I said no, and he took a quarter of the money. I wonder which of us that makes difficult.)
? Tell it first, and funnier: twelve looks, one no, and the ice. | fame=3 rep=3 heat=5 af_hard=told
  !phones
  bruno: They're all saying it! "I'm knocking a quarter off for the ICE!" People are putting it on MUGS! [laugh]
? Say nothing. Ask Rosa who else has walked out of that house. | rep=5 heat=-6 brands=1 af_hard=rosa
  -- Rosa knew of six. By Friday they'd all had tea together, and by Monday nobody would work there for less than double, in advance, with the door open.
? Send flowers, and hope it passes | cash=-120 rep=-3 heat=-8 af_hard=flowers
  bruno: He says you've got class. He's still a pig. The flowers were lovely. [shrug]
`));
