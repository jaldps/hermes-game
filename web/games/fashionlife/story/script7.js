// Book seven, "Two at Once": what happens when there is somebody else in the dress.
// Career one (act one): an ex with an umbrella, and a line of clothes with spare cloth in the seams. Career two (act two): the father belongs to somebody else.
// The event: it can happen in any chapter, with anybody, and then every ending can be reached with company.
// Everybody here is a grown-up. A night is a door that closes. Nobody pours her anything stronger than ginger beer. Written in the signs of write.js.
//
// New words the script can test or set:
//   one7, two7, ev7   how far each story has come (each scene of a line adds one)
//   exp_who     'ex' | 'unknown' | 'nico' | 'cassian' | the id of a lover      exp_act 1 | 2 | 0      bump_career 'first' | 'second' | 'event'
//   exp_told    'mum' | 'father' | 'women' | 'all': the last circle that knows
//   gabe_is     'in' | 'trial' | 'out'            one_clause 'struck' | 'paid' | 'coat'       one_label the name is on the door
//   two7_took   'flat' | 'money' | 'quiet' | 'nothing'     two7_how 'told' | 'found'     two7_end 'house' | 'truce' | 'cold'
//   baby_name   what it is going to be called       pat_<id> what a private client gave her
import { scenes, when, facts } from './write.js';

export const SCENES7 = scenes(String.raw`
## one_gabe bar night
@backR gus crossed
@left lola idle
>mid me offL
#wide
%bar
!rain
-- A wet Tuesday. The fair is back on the harbour car park. It has a big wheel, a goldfish stall, and one man she had hoped not to see.
>right gabe offR
#two gabe
gabe: I've brought your umbrella back.
me: You borrowed that two years ago. On a dry day. [crossed]
gabe: I know. It's been on my conscience. It's been to Portugal. [shy]
(Gabe. He runs the wheel. He left with it on a Monday, and I heard about it from the man with the goldfish.)
gus: He owes me for eleven peas! EACH! [point]
gabe: I'm here till Thursday. I'd like to say sorry properly. I've got it written down. It's quite long.
? Read it to me | charm=1 met_gabe one_sorry
  *gabe write
  gabe: "One: I'm an idiot. Two: see one." It goes on like that. There's a drawing. [shy]
? Give me the umbrella. Goodnight, Gabe. | rep=1 met_gabe
  gabe: Fair. That's fair. ...It doesn't open any more. I should have said that first.
  *me laugh
? You've got till closing. Buy me a lemonade. | energy=4 met_gabe
  gus: LEMONADE! On the good glass! He's paying! [cheers]
#close me
(He's still got that tooth. The one that goes the other way. I'd told everybody I'd forgotten it.)
gabe: The wheel's off. I've got the key. You can see your mother's kitchen from the top.
? Go up in the wheel with him | one7=1 exp_who=ex one_night energy=-6
  *me hold_hands gabe
  /1
  -- Two lemonades, one key. At the top he stopped it, and asked her. She was asked again at the bottom. She said yes both times.
  !fade
  -- In the morning there was one shoe on the caravan step and a gull looking into it.
  (It was lovely. It was also over by breakfast. We shook hands. We actually shook hands.)
? Walk home. In the rain. With a broken umbrella. | rep=1 energy=4 gabe_no
  <offL me
  gabe: She took it, though. [shy]
  lola: Santa Rita, get out of the light, you're dripping on my floor. [point]
!fade

## one_test loft night
@left yuna snack
@right lola crossed
>mid me offL
#wide
%tense
-- Five weeks later. The fair is in another country. She has cried at an advertisement for gravel.
yuna: You ate my noodles, and then you ate the noodles' FRIENDS. I'm not cross. I'm frightened.
*me queasy
/1
lola: I went to three chemists. In a hat. There's a test in the bread bin. [point]
#two lola
lola: It says three minutes. It says not to shake it. Santa Rita, put it DOWN.
#close me
(I've got two hundred dollars, a contract with thirty clauses, and half a career. This isn't the week. There was never going to be a week.)
yuna: It's done. I'm not looking. I looked. [surprise]
? Two lines | expecting bump_career=first exp_act=1 heat=4
  *me think_down
  /1.6
  me: No. No, no. I've got a casting on Thursday. [cry]
  *lola hug me
  lola: Then you've got a casting on Thursday. That's one thing. We'll do the other thing on Friday.
  yuna: Whose is it? You don't have to say. Is it the goldfish man? [plead]
  me: It's the WHEEL man, Yuna.
  (I didn't want it. I'm saying that once, quietly, so that it's been said. I didn't want it, and I couldn't stop holding the bread bin.)
? One line. A false alarm. | exp_who=no one_shut energy=10
  *me laugh
  yuna: So the gravel advert was just really good?
  lola: I'm going to lie down in the hall. Nobody step on me. [cry]
+one7=1
!fade

## one_midge clinic day
@right midge write
>mid me offL
#wide
%soft
midge: Up you hop, ducky. I'm Midge. Four thousand and nine babies, two bicycles. Would you like a raffle ticket? It's for the roof.
me: I'm not sure I'm staying. [think_down]
midge: Nobody is, the first time. I had a woman hold on to her coat for eight months. [nod]
#two midge
midge: Now. There's more than one road out of this room, and I'll walk you down whichever it is. No faces, no sighing. So what would YOU like?
#close me
(Everybody I know has an opinion about my hips. Nobody had asked me that in a year.)
? I want it. I've no idea how. But I want it. | wants7=yes energy=6
  *me cradle
  midge: "How" is my department. You just bring the rest of you.
? Ask me in a week | wants7=slow
  midge: Then I'll put the kettle on for a week.
  !fade
  -- She rang on the sixth day, from a phone box, and said: "Yes. I think it's yes. Is that enough?" Midge said it usually was.
? I'm scared of doing it by myself | wants7=scared friend_midge=1
  midge: By yourself! There are six people in my corridor. One of them has brought a saucepan. [laugh]
  me: That's Lola. She thinks I'll need soup. [shy]
midge: You'll be sick, you'll be sleepy, and you'll cry at gravel.
me: How did you know about the gravel? [surprise]
midge: It's a very good advert. [shrug]
+one7=1 met_midge
!fade

## one_mum home evening
@seatA mum sit_cross
>mid me offL
#wide
%soft
mum: You're early. You're never early. Sit down before you say it.
~seatB me
*me sit
#two mum
me: Mum. How did you do it? By yourself?
/1.4
mum: Badly. Then a bit less badly. Then you were seven, and you corrected my sums. [think]
#close mum
mum: ...How far along?
? Two months. It's Gabe's. He doesn't know. | friend_mum=1 exp_told=mum
  mum: The boy with the umbrella? I liked that umbrella.
? I didn't want it to be like you. That's why I'm crying. | friend_mum=2 exp_told=mum one_likeher
  *me cry
  mum: Like me how? Tired? Or like me, with a daughter who comes home on a Wednesday and tells me the truth?
? You said "wait", once. I didn't. | friend_mum=1 exp_told=mum
  mum: I said it while I was letting out my own waistband, love. I was hardly in a position. [laugh]
*mum hug me
/1.4
mum: I had you with a sewing machine, one good chair and a landlord who hummed. You'll have me, and I've still got the chair.
mum: I'm not going to say it's easy. I'm going to say I never once wished for the evening back.
(She got out the tin. Needle, scissors, red thread. She undid my side seam, right there, with me in it.)
mum: Always leave spare cloth in a seam. People change. Good clothes know that.
+one7=1 one_seam
!fade

## one_gus bar evening
@right gus drink
@backL tess idle
>mid me offL
#two gus
%bar
gus: The usual?
me: Ginger beer. The usual's on holiday.
gus: On holiday till when?
me: ...About spring. [shy]
/1.2
*gus surprise
gus: TESS! TURN THE MUSIC DOWN! TURN IT OFF! NO! TURN IT DOWN! It can HEAR! [point]
tess: How big is it?
me: It's an olive.
gus: An OLIVE! In MY BAR! It's one of US! [cry]
? Don't tell anybody, Gus | friend_gus=1 heat=10 exp_told=all
  gus: Me? I'm a TOMB! [proud]
  -- By nine o'clock there was a collection jar on the bar. It said FOR NOBODY IN PARTICULAR. It had forty dollars in it.
  +cash=40
? I still want my Fridays | cash=60 friend_gus=1 exp_told=all
  gus: You'll have your Fridays! You'll have a STOOL! You'll have a stool ON the stage! With a CUSHION!
? Can I put my feet on the crate? | energy=10 exp_told=all
  *me sit_feet
  gus: That's the good crate. That crate was for the Bishop. He never came. It's yours. [nod]
tess: Gus is ironing the bar towels. He's never ironed anything. [whisper]
+one7=1

## one_paz loft day
@left paz backache
>right me offR
#wide
%soft
me: What are you doing with that cushion?
paz: I put it up my jumper to see what it's like. You can't see your feet! I walked into the fridge! Twice! [laugh]
#two paz
paz: I'm going to be an AUNT. I've got eleven dollars and no address, and I'm somebody's aunt.
? You're the first one I'm asking: will you stand next to me? | friend_paz=3
  *paz cry
  paz: I'll stand next to you, behind you and in front of you. I'll be a fence.
? Give me the cushion. My back's killing me. | friend_paz=1 energy=8
  *me backache
  paz: Mum says it's the hips. Mum says ours open like a cupboard. I didn't ask any more questions. [shy]
? Are you cross that Mum's knitting for somebody else? | friend_paz=2
  paz: I was. For about a morning. Then she gave me the wool to hold. [shrug]
*me feel paz
/1.6
paz: Hello in there. I'm Paz. I do towels. [whisper]

## one_cass agency day
@seatA cass write
>mid me offL
#wide
%tense
cass: Do sit, my dear. You're looking... thorough.
#two cass
cass: Clause twenty-two. "The Artist shall not make material alterations to the silhouette." I'm told there's been an alteration.
me: My mum does alterations. This is something else. [proud]
cass: Quite. One congratulates you. One also has nine dresses cut for a waist that has left the building. [shrug]
#close me
(He's never once raised his voice. He just lowers the ceiling.)
? Read the next line. "Except by act of nature." Mum found it. | one_clause=struck rep=3
  /1.2
  *cass surprise
  cass: Your mother reads. How very tiring for everybody. [write]
  cass: Struck out, then. But you'll do prams, my dear. I shall be asked for prams.
? Then I'm two people. Pay two people. {charm>=4} | one_clause=paid cash=300 charm=1
  cass: One and a half.
  me: It's got a heartbeat, Cassian. [crossed]
  cass: ...One and three quarters. I'm not made of stone. I've had it checked. [nod]
? Give me two months. Under a coat, nobody'll know. | one_clause=coat heat=8 cash=150
  cass: A coat. In August. How very mysterious. The Germans will adore it.
  (I bought the coat. I got a heat rash and a cover.)
cass: And the father?
me: He's in fairs.
cass: Affairs?
me: FAIRS, Cassian. With a wheel. [laugh]
+one7=1

## one_job studio day
@right otis camera
>mid me offL
#wide
%soft
-- The first job on which it showed. It was a handbag. They had asked her to hold it rather high.
otis: Lower.
me: The client said higher.
otis: Client's hiding you with a purse. Bad picture. Lower. [camera]
#close me
(I'd breathed in for three weeks. I'd been breathing in since a Tuesday in August.)
? Put the handbag on the floor. Breathe out. | fame=2 mag=1 shows_bump one_out
  *me belly
  /1.2
  !flash
  otis: There. That's the picture. Handbag can wait.
  -- The handbag sold out in a day. It was hardly in the photograph.
? Hold the bag exactly where they said. I need the fee. | cash=320 energy=-6
  *me hold_dress
  !flash
  otis: Hm. Nice bag. [shrug]
? Ask him to take one just for me | friend_otis=1 mag=1
  *me cradle
  !flash
  otis: That one's yours. No charge. ...It's the best one. That's annoying.
*me kick
/1
otis: What was that?
me: I don't know. A bubble. A fish. ...Otis, I think that was SOMEBODY. [surprise]
*otis think_down
otis: Light's gone in my eye. Give me a minute.
+one7=1

## one_drop agency day
@seatA delphine sit_cross
@left cass idle
>mid me offL
#two delphine
%tense
delphine: We adore you. I want that understood. Pomfret Hosiery adores you. We're simply going in a flatter direction. [talk]
me: I've got eleven weeks left with you. It's on paper.
delphine: And we've such lovely memories of the first two. [shy]
#close me
(She'd brought me a plant. When somebody brings a plant, the money's already in the car.)
? Pay me the eleven weeks, and I'll water the plant | cash=700 rep=1 brands=-1
  delphine: Eleven? One had hoped you'd say four.
  cass: Eleven, Delphine. She reads. The whole family reads. It's a kind of illness. [shrug]
? "Say it plainly. Say why." | rep=4 fame=1 brands=-1
  /1.4
  delphine: ...Because a pregnant woman makes people think about time. And we sell tights.
  me: Thank you. That's the first honest thing in the room. The plant's plastic. [proud]
? Ring Dot from the corridor | fame=3 heat=8 brands=-2
  *me call
  -- MOTHER-TO-BE, LEGS NOT WANTED. By Thursday nine hundred women had posted their tights back. Unwashed.
delphine: I've got three of my own, you know. I had them in the holidays. Nobody at work ever found out. [think_down]
(She said it to the plant.)
+one7=1 one_dropped

## one_gabe2 beach evening
@right gabe idle
>mid me offL
#wide
%soft
-- The fair came back in November, out of season. Somebody in a bar had told somebody with a goldfish.
gabe: Gus rang me. He was crying. I thought somebody had died. [plead]
#two gabe
gabe: Is it... am I...
? You are. I'm not asking for anything. | exp_told=father rep=1
? Sit down first. On the sand. Now: yes. | exp_told=father charm=1
? You gave me back the umbrella. Consider this the deposit. | exp_told=father charm=2
  *me laugh
#close gabe
/2
gabe: Right. Yes. Right. I've... I've got to see to the wheel. [surprise]
<offR gabe
#close me
(There's no wheel. It's in pieces on a lorry. I can see it from here.)
*me think_down
/1
*me kick
(All right. I know. I saw him go, too.)
+one7=1 gabe_ran
!fade

## one_want cafe day
@seatA rosa write
>mid me offL
~seatB me
#two rosa
%bar
rosa: I've got a man called Abel. He has made boots for sixty years. His wife has died, and he's looked at his own posters for the first time.
rosa: He said: "Rosa, there isn't one woman on this wall who looks as if she's ever sat down in my shop."
me: And he wants a pregnant one. [shy]
rosa: He wants YOU. He said, "the one who put the handbag on the floor". [nod]
{one_out}
(One breath out. That's all it was. One.)
{else}
(I never put it on the floor. I'd only wanted to. It must have been in my face.)
{/}
? How much is he paying for my ankles? | cash=850 fame=2 brands=1
  rosa: Double. He says he's measured, and there's twice as much to be grateful for. [laugh]
? Only if the boots come in wide | rep=2 fame=2 brands=1 cash=400
  /1
  rosa: ...They don't. They never have. Sixty years. [write]
  rosa: I'll ring him now. I think you've just invented a boot.
? I want Mum in the picture as well | friend_mum=1 fame=2 cash=500 brands=1 one_mumboot
  rosa: Marisol Reyes in boots. I'd better warn the harbour. [surprise]
rosa: I found you on a plank, you know. I thought, that one leaves before the end.
rosa: You didn't leave this one. I'm rather proud. Don't tell anybody. [shy]
+one7=1

## one_gabe3 street evening
@right gabe idle
>mid me offL
#two gabe
%soft
-- Three weeks later. He was sitting on her step with a cardboard box, and he had plainly been there since lunch.
gabe: I ran. I ran as far as the ring road. Then I sat down and I thought: this is what my dad did. This exact ring road.
gabe: I've got four things. A night light. It's a moon. A very small high-visibility jacket. And I've sold the goldfish stall.
me: That's three.
gabe: The fourth one's the umbrella. I mended it. I learned how. It opens. [shy]
*gabe wave
#close me
(I don't love him. I love that he mended it. Those are two different things, and I'd better know which one I'm talking to.)
? Come in. As the father, not as the boyfriend. | gabe_is=in rep=1
  *me hug gabe
  gabe: What does the father do?
  me: Tonight? He carries the box up five floors.
? Thursdays. You get Thursdays. Be there for ten in a row. | gabe_is=trial charm=1
  gabe: And if I'm there for ten? [plead]
  me: Then there'll be an eleventh.
? No, Gabe. Leave the light. Take the rest. | gabe_is=out rep=2 energy=-6
  /1.4
  gabe: ...Can I write? When there's somebody to write to?
  me: You can write. I'm good at letters. I read them when I'm ready. [nod]
(I watched him go down the street, or up the stairs, or whatever it is that people do when you've told them the truth.)
+one7=1
!fade

## one_ottilie atelier day
@right ottilie think
>mid me offL
#wide
%soft
ottilie: Stand there. Turn. Again. Who let out this seam?
me: My mother. In the kitchen. I was in it. [shy]
#close ottilie
ottilie: It's insolent. She's left four centimetres inside. Nobody leaves four. Cloth costs money.
me: She says people change. Good clothes ought to know it.
/1.4
*ottilie write
ottilie: Forty years I've cut for women who promised me they wouldn't. Say that again. Slowly.
? "Good clothes know that people change." | one_idea=1 friend_ottilie=1
  ottilie: That is either a philosophy or a hem. I'd like to see the drawings by Friday.
? Every dress with a spare seam. For any size you're going to be. | one_idea=2 rep=1
  ottilie: For before, for during, for after. For after the after. ...I'm sixty, I could wear it myself. Damn. [surprise]
? Mum could cut it. I'd wear it. We'd need a room. | one_idea=1 friend_mum=1
  ottilie: You'll need more than a room, child. You'll need somebody to shout at the button people. I'm very good at it. [proud]
ottilie: They'll tell you it's a niche. Ask them how they got here. Every one of them came out of the niche.
+one7=1

## one_imani school evening
@right imani crossed
>mid me offL
#two imani
%soft
imani: Walk.
*me proud
/1
imani: That's a different walk. [think]
me: It's a waddle, Imani.
imani: It's a walk with an argument in it. The weight's in front, the spine answers back. I've been trying to teach that for twenty years.
>left tess offL
>backL midge offL
midge: Coo-ee! Is this the breathing? I've brought six! They're on the stairs, they're having a rest! [wave]
#wide
-- Six women came in, one after the other, holding on to the rail. The youngest drove a bus. The oldest had been told it was wind.
imani: What's this? [surprise]
? They want to learn to walk. I said you'd shout at them. | friend_imani=2 one_class=yes
  imani: Shoulders. DOWN. You're not carrying shopping. You're carrying the plot. [point]
? They're my first customers. They don't know it yet. | friend_imani=1 one_class=yes charm=1
  midge: Ooh, are there coats? I'd like one with room for sandwiches.
? I'll teach. You sit down for once. | friend_imani=1 one_class=yes skill=1 energy=-8
  *me explain
  me: Hand in the small of the back. No. Not like an ache. Like a queen with an ache.
(They went down the room in a line. Nobody floated. The floor knew all about it. I'd never seen anything so grand.)
+one7=1

## one_name atelier evening
@seatA mum sit_cross
@backR vesna write
>mid me offL
#wide
%soft
-- A back room at Ottilie's. One table, two lamps, and a rail with eleven coats on it that don't exist anywhere else.
mum: It wants a name. You can't sew "thing" into a collar.
vesna: I have a list. There are forty names. Thirty-nine are bad. I do not know yet which one is the other one.
#two mum
me: What do you always say? When you've got the pins in your mouth.
mum: "Hold still."
me: After that.
/1
mum: ..."I've let it out a centimetre." [surprise]
*vesna surprise
vesna: LET OUT. That is number forty-one. I had not got that far.
? LET OUT. With Mum's name under it. | one_label=mum friend_mum=2
  *mum cry
  mum: It'll look like an advert for a flat, love. Do it. Do it anyway.
? LET OUT. Just that. They'll know. | one_label=plain rep=2
  vesna: Two words. Six letters. It is a very well-fed name. [nod]
? LET OUT. Red thread in every seam, on the inside. | one_label=thread charm=1 fame=1
  mum: Where nobody'll see it. [shy]
  me: Where SHE'll see it. When she lets it out.
? Who runs it with me? Ottilie. She frightens the button people. | one_label=house one_helper=ottilie brands=1
  mum: I'll do the seams, she can do the shouting. We've each got our gifts. [shrug]
? Who runs it with me? Imani. She knows how we walk. | one_label=house one_helper=imani friend_imani=1
  vesna: Then every coat will stand up straight. Even on the hanger.
+one7=1
!fade

## one_show backstage night
@left mum crossed
@backR vesna write
@right midge fan
>mid me offL
#wide
%tense
-- The first showing of LET OUT. Not a hall. A shoe warehouse, eighty folding chairs, one of them for Abel.
vesna: We are eleven women and nine more. I have counted twenty. The programme says eleven. I have corrected all the programmes by hand.
midge: The bus driver's having a wobble, the dentist wants a pickle, and there's a lady in row two who I think is EARLY. [surprise]
mum: Everybody sit. Nobody sit on the green one. [point]
#close me
(The zip's stopped. Halfway. It's looking at me. It's got a point.)
? Mum. Four centimetres. Now. | friend_mum=1 skill=1
  *mum think
  -- She did it with the pins in her mouth, in ninety seconds, while Vesna read out the seconds.
  mum: That's the whole collection, that is. In one go. [proud]
? Leave it open. Red thread on the outside. | fame=2 charm=1
  *me proud
  vesna: The seam is undone. It is a mistake. It is the best thing in the room. I shall need to lie down.
? Send the bus driver out first. She's earned it. | rep=2 fame=1
  -- She went out as if she were taking the number nine round a tight corner. Eighty people got to their feet.
*me yawn
midge: That's it, ducky. Yawn. You can't be frightened and yawn at the same time. It's medical. [nod]
!spotlight
%triumph
(I didn't look at the third lamp. I couldn't see the floor. I walked on what I remembered of it.)
+one7=1 fame=2 cash=900
!fade

## one_door home night
@seatA mum sit_cross
>mid me offL
~seatB me
#two mum
%soft
mum: You're looking at that chair again.
me: It's only a chair.
mum: It's the chair. I fed you in it, and your sister. I hemmed the whole harbour in it. I cried in it, too, but only on Sundays.
#close me
(It's got a dip on the left. It took me a while to see that it's the shape of an elbow, holding somebody.)
{gabe_is=in}
mum: And him? The wheel?
me: He's painting the hall. He's painted the light switch as well. He's painted the CAT, Mum. He's trying.
{else}
{gabe_is=trial}
mum: And him? The wheel?
me: Nine Thursdays. He rang the bell eleven minutes early for all of them, and then he waited in the rain till it was time.
{else}
mum: And you're sure? By yourself?
me: I've got you, a bus driver, six dentists and a man who makes boots. It's the least by myself I've ever been. [laugh]
{/}
{/}
mum: They've written, those people. With the big door. You'll have to say something.
? I want the big door AND the chair | one_hope=both charm=1
  mum: Then make them widen the door, love. We've got the cloth. [laugh]
? I want this. What we've made. I want it to have a shop. | one_hope=shop rep=1
  mum: With a bench. For sitting. Nobody ever thinks of a bench.
? I want to sleep, Mum | one_hope=sleep energy=20
  *me yawn
  mum: Come here. Lean. I've got you both.
*mum side_hug me
/1.4
+one7=1
!fade

## two7_open penthouse night
@right cass talk
@backL leo cheers
>mid me offL
#wide
%bar
-- Thorne's summer party, on the terrace. She was driving everybody home, so she had ginger beer, and remembered all of it.
leo: Nobody's looking at the view, darling. You're in front of it. [cheers]
cass: My dear. Cassandra's in the mountains, selling a watch. One finds the evening has a hole in it. [shrug]
{nico_one !nico_done !paz_gone !paz_war}
>left nico offL
nico: Paz has gone home with a blister. She said, "Look after my sister." She said it with her mouth full. [laugh]
(He hums. He doesn't know he does it. It's always the same four bars.)
{/}
#close me
(There's a kind of evening that has a sign on it. "Wet paint." You can read it perfectly well. You put your hand out all the same.)
? Nico. My sister's Nico. He hums. {nico_one !nico_done !paz_gone !paz_war} | exp_who=nico nico_done=two7 heat=10 =two7_night
  *me hold_hands nico
  nico: This is a very bad idea.
  me: I know. I've got it in writing. [shy]
? Cassian. Cassandra's Cassian. My boss's own voice, with the tie off. | exp_who=cassian heat=10 =two7_night
  *me whisper cass
  cass: You don't work for me after eight. I should like that to be quite clear. I'd like you to say it.
  me: I don't work for you after eight. And it was my idea. [flirt]
? Neither. Drive everybody home. | two7_shut rep=2 energy=6
  *me shake_head
  leo: How sensible. How disappointing. How sensible. [nod]
  (I dropped them all at their doors. It was a very full car, and I sang.)
!fade

## two7_night beach night
{exp_who=nico}
@right nico shy
{else}
@right cass shy
{/}
>mid me offL
#wide
%soft
{exp_who=nico}
nico: Ernesto's gone for a walk. He's taken the keys with him. He's a very good man.
nico: Tell me to go home. I would. I'd hum all the way, but I'd go. [plead]
{else}
-- He had taken off his shoes, and put his socks inside them, folded. Without the desk he was a good deal shorter.
cass: I haven't stood on sand since I was nine. It gets into everything. ...I'd forgotten that was the point.
(He said "I". I'd never heard him use it. He's got a whole other voice in there, and it's nervous.)
{/}
#close me
(Stone sober, half past one, and nobody pushing. I'd like to blame somebody. I've looked. There's only me.)
? "Stay where you are. I'm coming over there." | charm=1
? "One evening. Then we've never met." | rep=1
{exp_who=nico}
*me kiss nico
{else}
*me kiss cass
{/}
!hearts
!fade
-- The tide came in, and tidied up. Whatever else was said that night, neither of them ever repeated it. Not even to each other.
+two7=1
!fade

## two7_morning loft morning
%soft
{exp_who=nico}
@right paz laugh
>mid me offL
#two paz
paz: I brought croissants! He sent flowers! He never sends flowers! He must have done something WONDERFUL! [surprise]
(Thirty roses. I counted. When a man sends thirty roses to the wrong sister, they've got an odd smell. Like a hospital.)
paz: You look terrible. Did you sleep? You look like I feel when I've broken something and swept it under the rug.
{else}
@right cassandra hip
>mid me offL
#two cassandra
cassandra: I came straight from the station. I sold nine hundred watches and I've got no idea what day it is.
cassandra: He's had his hair cut. He met the TRAIN, darling. He's never met a train in his life. What have you all been feeding him? [think]
(There's sand in my left shoe. I moved the shoe. She looked at the shoe. She looks at everybody's shoes.)
{/}
#close me
? Say you've got a headache. It's true by now. | energy=-6 heat=6
? Make breakfast. Too much breakfast. | energy=-4 two7_eggs
  -- Eleven eggs. Nobody spoke. It's very hard to be suspicious of somebody who's making you an omelette.
? "I did something stupid." Then stop there. | rep=1 two7_almost
  *me think_down
  {exp_who=nico}
  paz: Is it money? It's money. It's always money. We'll sell the swan. [side_hug]
  {else}
  cassandra: Only one thing? Before breakfast? You're losing your touch. [laugh]
  {/}
(It was one evening. It's finished. That's the thing about evenings. They've got an end.)
+two7=1

## two7_test loft night
@seatA vesna sit_cross
@right midge write
>mid me offL
#wide
%tense
-- Six weeks later. Vesna had stopped the clock on the kitchen wall. She said it was "breathing too loud".
midge: Three minutes, ducky. While we wait: raffle ticket? First prize is a ham. [talk]
vesna: You have yawned eleven times since the soup. You have been sick at a photograph of a trout. I did not want to say the word. I have written it down.
*me queasy
/1
midge: That's the pinger. Now, shall I look, or will you? [shy]
#close me
(Please. One line. I'll be good. I'll send back everything I ever kept.)
? Two lines | expecting bump_career=second exp_act=2 heat=8 met_midge
  *me think_down
  /1.8
  me: Oh, no. Oh no, no, no.
  midge: There's no wrong face, ducky. I've seen them all. That's number six: "it would have to be HIM." [nod]
  vesna: I will now ask a question, and you will not answer it. Whose dates do I leave out of the calendar?
  (I didn't answer. She closed the book, very gently, as if it were asleep.)
? One line. Send everything back. | exp_who=no two7_shut energy=8 rep=1
  *me laugh
  vesna: One. I was wrong. I have never been so pleased to be a poor mathematician.
  -- She slept for fourteen hours. On Monday she bought a very large, very boring calendar.
+two7=1
!fade

## two7_count backstage night
@right vesna crossed
>mid me offL
#two vesna
%tense
vesna: I have not asked. I want you to know how much I have not asked. It is a great deal.
vesna: But I count. I cannot help it. It was the night of the terrace. You were driving. You had sand in the car on Sunday. [think]
{exp_who=nico}
vesna: On that night one person's boyfriend was in town. He hums. The pedal of your car hums now, too. In the same key.
{else}
vesna: On that night one person's girlfriend was in the mountains. And on the Monday, Mr. Thorne said "I" in a meeting. Eleven people wrote it down.
{/}
#close me
? "Who else can count, Vesna?" | heat=-6 friend_vesna=1
  vesna: Many people can. They do not enjoy it. That is your whole protection. [nod]
? "Please forget it." | friend_vesna=1 two7_vesna=asked
  /1
  vesna: I cannot forget a number. I can put it on a high shelf, behind the lemons.
? "I want it. I don't want HIM. Is that allowed?" | wants7=yes friend_vesna=2
  *vesna think_down
  vesna: It is arithmetic. You take the one away, and you look at what is left. [hold_hands]
vesna: You have until the ninth of the month. After that the dress will say it, and dresses cannot keep anything to themselves.
+two7=1

## two7_father agency evening
{exp_who=nico}
@right nico proud
{else}
@right cass write
{/}
>mid me offL
#wide
%tense
-- After hours. The cleaners had gone. She'd practised one sentence in the lift, all nine floors of it.
me: I'm going to have a baby. It's yours. I'm not asking you a question. I'm telling you the time. [crossed]
{exp_who=nico}
#close nico
/1.6
nico: ...Does it hum? [surprise]
me: NICO.
nico: I'm sorry. I'm sorry. I've got a mother with four hundred hats and I've just thought of her face. [think_down]
{else}
#close cass
/1.6
cass: One is... delighted. One is naturally... One would need to look at the calendar. [think_down]
(There it goes. The "I". It put its coat on and left by the back.)
{/}
? "Say something that isn't about you." | rep=2 exp_told=father
  /1.4
  {exp_who=nico}
  nico: How are your feet?
  (Damn. That's quite a good one.)
  {else}
  cass: ...Have you eaten? [shy]
  (He'd gone quite pink. I don't think he's ever asked anybody. I don't think there's a column for it.)
  {/}
? "Nobody knows. It can stay that way, if you're decent." | heat=-8 exp_told=father
  {exp_who=nico}
  nico: I'm always decent. It's my chief fault. Things happen to me while I'm being decent.
  {else}
  cass: Discretion. Yes. There I can be of real use. [nod]
  {/}
? "She's going to find out. I'd like you to be brave first." | exp_told=father charm=1 two7_dare
  {exp_who=nico}
  nico: Paz? She'll throw the swan. It's solid silver. I had it made so nicely.
  {else}
  cass: Cassandra. Dear God. She's got excellent aim, and I bought her the vases. [surprise]
  {/}
+two7=1
!fade

## two7_offer agency day
{exp_who=nico}
@seatA nico sit_cross
{else}
@seatA cass sit_cross
{/}
>mid me offL
#wide
%tense
{exp_who=nico}
-- He'd asked her to meet him "somewhere neutral". He had borrowed Cassian's meeting room. There was a plate of madeleines, arranged like a peace treaty.
nico: There's a flat over the harbour. You can see all the cranes from the bath. There's an account. There's Ernesto, he never asks.
nico: And in return, nobody ever has to be sad. That's all I want. I can't bear it when people are sad. [plead]
{else}
-- He'd had it typed. It was four pages, with a ribbon. The heading said "A Discretionary Arrangement".
cass: A flat. A monthly sum. A doctor in the mountains with a very poor memory. In return, a name one doesn't mention.
cass: Page three deals with birthdays. One would send something. Unsigned. [write]
{/}
#close me
(It's a good offer. That's what's the matter with it. Somebody's sat down and worked out exactly what I cost.)
? "Leave it with me." | two7_ans=later
  *me think
  (I took it home and put it under the short leg of the table. It didn't wobble any more. I couldn't sleep for how much it didn't wobble.)
? "I'll want page four." | two7_ans=price charm=1 cash=800
  {exp_who=nico}
  nico: There isn't a page four. There aren't any pages.
  me: There will be. My mother reads. [proud]
  {else}
  cass: There IS no page four.
  me: I know. I'm going to write it. My mother's lending me her pen. [proud]
  {/}
? "No. You can't buy the quiet. It isn't mine to sell." | two7_ans=no rep=3
  *me shake_head
  {exp_who=nico}
  nico: Everybody always says that. Then they usually see the bath. [shrug]
  {else}
  cass: Everything's for sale, my dear. It's merely a question of whom one asks.
  {/}
*me kick
/1
me: It's just kicked. I think it's a "no", too. [laugh]
+two7=1

## two7_gifts loft day
@left yuna surprise
@right gus point
>mid me offL
#wide
%bar
yuna: There's a PRAM in the hall. It's got SUSPENSION. It came with a man in gloves. There's no card! There's never a card!
gus: I carried it up! Five floors! It's heavier than my first CAR! [cheers]
{exp_who=nico}
-- Under the blanket lay a very small silver swan. She knew the silversmith. So did her sister.
{else}
-- Under the blanket lay an envelope. In the envelope lay a fountain pen, filled with green ink. Nobody else in the city used green.
{/}
#close me
(No card. As if that hid anything. It's the most signed thing I've ever seen.)
? Sell it. Buy forty coats for Midge's corridor. | cash=300 rep=3 friend_midge=1
  gus: I carry it DOWN again? ...For the ladies? ...I'll carry it down. I'll carry it down SINGING! [proud]
? Keep the pram. Send back what's under the blanket. | rep=1 two7_pram
  yuna: Good. It's a really good pram. I had a go in it. My legs stick out. [shy]
? Keep it all. Write down what everything costs. | two7_pram two7_ledger charm=1
  *me write
  (Mum kept her receipts in a biscuit tin. I've got a bigger tin. I've got a feeling about this tin.)
yuna: Whose IS it, though? I've got three theories. One of them's the man in the gloves.
? "It's mine, Yuna. That's as far as I've got." | friend_yuna=1
  yuna: Okay! That's allowed! I'll cross out the gloves.
? "Ask me when I've told somebody else first." | friend_yuna=1 heat=6
  yuna: Ooh. That's theory TWO. [surprise]
+two7=1

## two7_lie cafe day
%soft
{exp_who=nico}
@seatA paz sit_lean
>mid me offL
~seatB me
#two paz
paz: I've been thinking. When it's born I'll move in, if you want. I'll do nights. I'm good at nights. I was on a ship.
paz: And Nico says he'll help! He went all quiet when I told him, and then he said, "Whatever she needs." Isn't that lovely? [shy]
(Whatever she needs. Oh, he's very decent. Somebody ought to stop him.)
{else}
@seatA cassandra sit_cross
>mid me offL
~seatB me
#two cassandra
cassandra: I asked him once about children. Over the fish. He said they were "a poor use of an evening".
cassandra: And now he stands in shop windows, darling. In front of tiny shoes. He thinks I don't see it. What's got into the man? [think]
(I had a biscuit in my mouth. I've never chewed anything for so long in my life.)
{/}
#close me
? Now. Tell her now. It'll never be a better day, only a later one. | rep=3 two7_how=told two7=2 =two7_found
? "Let's have cake." | heat=10 energy=-6 two7_cake=1
  -- They had cake. It was very good. She'd never be able to eat that cake again.
? Say half. "The father's somebody who isn't free." | rep=1 two7_half
  {exp_who=nico}
  paz: Married? Is he MARRIED? Oh, you poor thing. I'm going to hate him so much for you. [hold_hands]
  {else}
  cassandra: They never are, darling. I've been waiting for one for six years. What's he like? Is he worth the shoes? [shrug]
  {/}
+two7=1

## two7_table mansion night
%tense
{exp_who=nico}
@left paz laugh
@right nico proud
{else}
@left cassandra proud
@right cass talk
{/}
@backL ottilie think
>mid me offL
#wide
-- A dinner for the harbour hospital. Four at one table, and a candle in the middle that was plainly enjoying itself.
{exp_who=nico}
paz: I told them to put us together! My three favourite people! Four! Four and a BUMP! [cheers]
nico: Would you... could I pass you the... is it warm in here? It's the candle. [surprise]
ottilie: How old is the child now, exactly? I ask as a cutter. One needs the weeks. [think]
{else}
cassandra: Cassian, you've filled her glass with water four times. She's expecting, not on fire. [laugh]
cass: One is merely... attentive.
ottilie: You? You charged me for a chair once, Cassian. While I was sitting in it. [think]
{/}
(Everybody looked at the bump. Then everybody looked at the bread. It was the best-looked-at bread in the city.)
? Count the weeks out loud. Get them wrong. | heat=-8 charm=1 two7_weeks=wrong
  *me explain
  ottilie: Hm. That isn't what your side seam says. ...But I'm an old woman, and the soup's here. [shrug]
? Count them out loud. Get them right. | rep=2 heat=12 two7_weeks=right
  /1.6
  -- You could hear the candle. One person at that table was a good deal better at sums than she'd ever let on.
? "Excuse me. I'm going to be sick on a duchess." | energy=-6 charm=1
  *me queasy
  <offL me
  -- She missed the duchess. It was the kindest thing that happened to anybody that evening.
+two7=1
!fade

## two7_found loft night
%tense
{exp_who=nico}
@right paz think_down
{else}
@right cassandra think_down
{/}
>mid me offL
{two7_how=told}
-- Not in the café. At home, with the door shut, and the cake still in its box.
#close me
me: It's his. The baby. It was the night of the terrace. Nobody was drunk, and nobody was in love. I haven't got a reason. I've looked for one. [plead]
{else}
+two7_how=found
{exp_who=nico}
-- She'd been folding the small clothes into a drawer. At the bottom of the drawer was a silver swan. The little brother of her own.
{else}
-- She had come to borrow a needle. On the table was a list of names for a baby. It was written in green ink.
{/}
{/}
{exp_who=nico}
#close paz
/2
paz: I bought it socks. [cry]
paz: I bought it SOCKS. With boats on. I held them up to him, and he said, "How charming."
{else}
#close cassandra
/2
cassandra: Six years. I signed for him. I laughed in the right places. I learned to like FISH.
cassandra: And he told me I wasn't the sort of woman one imagines with a child. He said it as a compliment. [think_down]
{/}
? "I'm sorry. I'm not sorry about who's in here. I'm sorry about you." | rep=2 two7_sorry=2
  *me cradle
? "Throw something. I've put the good plates away." | charm=1 two7_sorry=1
  -- She threw a cushion. It wasn't enough. She threw it again. In the end they were both sitting on the floor in a great many feathers.
? Say nothing. Hold the door open, or shut, whichever she wants. | two7_sorry=1 energy=-6
  *me think_down
{exp_who=nico}
{friend_paz>=6 two7_how=told}
paz: You came and told me. He's had four months and a dinner. [cry]
paz: I'm not all right. I'm going to sleep on the bathroom floor, with my hat on. But I'm going to do it HERE.
+two7_stay paz_nico=over friend_paz=-1 paz_forgave
{else}
paz: I'm going to Mum's. I'm taking the socks. [cry]
/1
paz: ...No. I'm leaving the socks. It didn't do anything.
<offR paz
+paz_gone paz_nico=over friend_paz=-3
{/}
{else}
{two7_how=told}
cassandra: Nobody in that building has ever told me anything to my face. You've ruined my life, and you've done it very politely. [shrug]
+two7_stay friend_cassandra=1
{else}
cassandra: I'd have forgiven you for him, darling. I'd have sent a card. It's the biscuit I mind. You sat there and chewed.
<offR cassandra
+friend_cassandra=-2
{/}
{/}
(I'd thought the worst part would be the shouting. The worst part was how carefully she closed the door.)
+two7=1 exp_told=women
!fade

## two7_alone home night
@seatA mum sit_cross
>mid me offL
#two mum
%sad
mum: Shoes off. Feet up. You've got ankles like bollards.
*me sit_feet
/1
{exp_who=nico}
mum: Your sister's been. She sat there, and she didn't eat. She folded my whole drawer of napkins into birds. There are ninety birds, love. [think_down]
{else}
mum: There was a woman here. Fur collar, very good posture. She asked if I was the mother. I gave her tea, and she cried in it, and she washed the cup.
{/}
me: Go on. Say it. [cry]
mum: I'm not going to say it. You've been saying it to yourself all the way up the hill, I could hear you from the gate.
#close mum
mum: You did a selfish thing. People do. I did, with an accordion. Now you'll do about nine hundred that aren't. That's how it comes out in the wash.
? "What if she never speaks to me again?" | friend_mum=1
  mum: Then you'll speak. Every week. Same day. You'll be boring about it. Nobody can hate anybody who's boring for long.
? "Was Dad... was the saxophone somebody else's, too?" | friend_mum=2 two7_sax
  /1.6
  mum: ...He may have been. Slightly. Drink your milk. [shy]
? Just let her rub your feet | energy=16
  *me yawn
  /1.4
  mum: There. That's where they keep it all. Third toe.
+two7=1
!fade

## two7_him street night
!rain
{exp_who=nico}
@right nico plead
{else}
@right cass think_down
{/}
>mid me offL
#wide
%tense
{exp_who=nico}
-- He was standing under the lamp with a suitcase, a hat, and no driver.
nico: She threw me out. My mother threw me out. ERNESTO threw me out. He asked, {name}. He's never asked before. He asked me what sort of man I was.
{else}
-- He was standing under the lamp. The umbrella was in his hand. It hadn't occurred to him to open it.
cass: She has gone to stay with a friend. I didn't know she had one. I appear to have left that column blank.
{/}
#close me
(Look at him. A man who's always had somebody to hold the coat. I could say one kind word, and he'd be here until he was ninety.)
me: I don't want you, and I don't want to punish you. I've got a list. Read it, and sign it.
{exp_who=nico}
nico: You've written it on the back of the gas bill.
me: It used to be a swan. [crossed]
{else}
cass: It's... it's very well drafted. [surprise]
me: I learned from the best. Page nine's the good one.
{/}
? The keys to the flat. In MY name. | two7_took=flat fame=1 brands=-1
  (It's got two bedrooms and a bath with a view. I know exactly who's going to have the second bedroom. She doesn't, yet.)
? Money. In the child's name, every month, till it's twenty-one. | two7_took=money cash=2500 rep=1
  {exp_who=nico}
  nico: Is it a lot?
  me: It's one crane, Nico. You'll hardly miss it.
  {else}
  cass: Index-linked? You've index-linked it. I'm... I'm oddly proud.
  {/}
? He pays, and never says whose it is. Nor do I. | two7_took=quiet cash=5000 whisper=1 heat=12
  (Five thousand for one small word. I checked whether I felt sold. I felt tired. I'll check again in the morning.)
? Nothing. But Sundays. If you turn up, sober and on time. | two7_took=nothing rep=3
  /1.2
  {exp_who=nico}
  nico: I've never been on time for anything. I didn't know it was a thing one could do BY ONESELF.
  {else}
  cass: Every Sunday? In perpetuity? ...I should like that. I should like it in writing. No. I should just like it.
  {/}
+two7=1
!fade

## two7_women cafe evening
%soft
{exp_who=nico}
@seatA paz sit_sad
{else}
@seatA cassandra sit_sad
{/}
>mid me offL
~seatB me
#wide
-- One table, two cups, and a chair with a bump at it. She had asked for ten minutes. She'd been told seven.
{exp_who=nico}
paz: I don't want to talk about him. He's the least interesting person in it. [think_down]
paz: I want to talk about you giving me the good half of the sandwich for twenty years, and then this.
{else}
cassandra: Seven minutes. I've had my hair done for it. I want you to feel how much trouble I've gone to.
cassandra: I haven't left him yet. He expects me to leave this week. I shall leave on a day that costs him something. [proud]
{/}
#close me
? "I need you. Not to forgive me. Just to be there and be furious." | two7_ask=need
  *me plead
? "I've got a room. It's got a window and your name on the bell." {two7_took=flat} | two7_ask=room
? "I came to say it's not your job to like me." | two7_ask=nothing rep=1
  /1.2
{exp_who=nico}
{friend_paz>=2}
{two7_ask=nothing}
paz: No. It isn't. I'll come for the baby. On Wednesdays. You can be in the other room. [crossed]
+two7_end=truce paz_gone=no
{else}
/1.4
paz: I'm going to be angry till about March. I've looked at the calendar. After March I'd just be doing it for show. [cry]
paz: Who's doing the nights? You can't do nights, you're useless at nights. ...I'll do the nights.
*paz hug me
+two7_end=house paz_gone=no paz_forgave friend_paz=3
{/}
{else}
paz: I can't. I look at you, and I hear humming. [cry]
<offL paz
-- She'd left something on the saucer. A pair of socks, very small. With boats on.
+two7_end=cold paz_gone=no
{/}
{else}
{friend_cassandra>=2}
{two7_ask=nothing}
cassandra: How restful. Then I shan't. We'll be two women who nod. I've got a very good nod. [nod]
+two7_end=truce
{else}
/1.4
cassandra: Nobody's ever told me they needed me. They've told me they needed me at eight, in the blue. [cry]
cassandra: Do you know I can swaddle? I was the eldest of five. I've never told a soul. It isn't the sort of thing one puts on a card.
*cassandra hold_hands me
+two7_end=house friend_cassandra=3
{/}
{cassa=rival}
+cassa=truce
{/}
{else}
cassandra: No. I looked at it all the way here in the taxi. I turned it round. It hasn't got a nice side.
cassandra: I'll be civil in lifts. That's a good deal more than I'd do for him.
<offL cassandra
+two7_end=cold
{/}
{/}
+two7=1
!fade

## two7_house loft day
@left vesna write
@right yuna snack
>mid me offL
#wide
%bar
{two7_end=house}
vesna: I have made a chart. There is one baby, there are five adults, and there is one bathroom. It is not possible. I have made it possible. [proud]
{exp_who=nico}
>backR paz offR
paz: I've folded the night feeds into swans. You pick one, you unfold it, and that's your hour. Nobody can swap! It's FATE! [laugh]
{else}
>backR cassandra offR
cassandra: Who wrote "Cassandra: nappies"? Is it a threat? ...Is it a promise? Hand me the thing with the pins. [crossed]
{/}
{else}
vesna: I have made a chart. There is an empty line in it. I did not write a name there. I made the line a little longer, so that it is comfortable.
{exp_who=nico}
yuna: Paz sent a box. No letter. It's towels. They're all folded into the same bird. They're all looking the other way. [think_down]
{else}
yuna: Cassandra nodded at me in the lift! It was a really GOOD nod! I nodded back and bit my tongue. [surprise]
{/}
{/}
#close me
? "Put me down for the four o'clock. I'm up anyway." | energy=-6 friend_vesna=1
  *me yawn
? "Put HIM down for Sundays. In pencil." | rep=1 two7_sunday
  vesna: In pencil. It is a wise instrument. [nod]
? "Is there a line for nobody doing anything for an hour?" | energy=12 friend_yuna=1
  yuna: There is! It's mine! It's Thursdays! You can share it! [cheers]
*me kick
/1
vesna: That was the fourteenth today. I have given it its own column.
+two7=1

## two7_door penthouse night
@seatA leo sit_cross
@right rosa idle
>mid me offL
#wide
%soft
leo: There's a rumour that you've turned down three covers, darling. And another that you've accepted a cot.
me: Both. The cot was in better taste. [laugh]
#two rosa
rosa: They're saying it was a scandal. They're also saying it was the first interesting thing at Thorne's since the lift stopped.
{two7_end=house}
rosa: Two women who ought to be at each other's throats, buying one kettle. People don't know where to look. They're looking anyway. [shrug]
{else}
rosa: They wait for the two of you to meet. Every opening, every lift. It never comes to anything. It's sold a lot of tickets.
{/}
#close me
(Somebody had to be the villain. I'd kept the seat warm. And then I needed the seat, because of my back.)
? "Let them talk. I've got somebody who only wants the vowels." | fame=2 charm=1 two7_hope=loud
  *me cradle
  leo: What's its first word going to be? I'd like to reserve it. For the cover.
? "I want a front door, a hall, and nobody in it whispering." | rep=2 two7_hope=quiet
  rosa: Then have a very small hall. They won't fit. [nod]
? "Ask her. If she wants to tell it, it's hers to tell." | rep=3 two7_hope=hers
  /1
  rosa: ...That's rather good. I'd have made a note of you for that, if I hadn't already.
+two7=1
!fade

## ev7_lover loft morning
@mid me yawn
#close me
%soft
-- Rain on the window, and nowhere to be until eleven. There was somebody else's coat on the chair.
(It's a good coat. I know whose it is. I've been looking at it for an hour, so that I needn't move.)
? THE COATS
-- From the kitchen came the sound of a person looking for a second cup, and trying to do it quietly.
#orbit me
? Stay in bed till eleven | energy=8 charm=1
  !hearts
  -- The coffee came on a chopping board, because nobody could find the tray. There was a flower on it. It was a radish.
? Get up. Make toast. Wear the coat. | energy=4 rep=1
  *me laugh
  (The sleeves come down to my knees. I burnt four slices, and we ate all four, standing up, at the window.)
? "You'd better go. I've got a casting." | charm=1
  -- A kiss on the stairs, then another on the next landing. It took somebody nine minutes to leave five floors.
!fade
+ev7_morning
=ev7_test

## ev7_ex bar night
@backR gus point
>mid me offL
#wide
%bar
{met_gabe}
gus: He's BACK! The wheel's back! He's brought me the money for the peas! In COINS! [surprise]
{else}
gus: There's a man asking for you! He's got a wheel! He says you'll know! [point]
{/}
>right gabe offR
#two gabe
{met_gabe}
gabe: I know. I said Thursday. I didn't say which Thursday. [shy]
{else}
gabe: Hello. It's been two years. I've brought your umbrella back.
(Gabe. He runs the big wheel at the fair. He left with it, on a Monday, and I heard it from the man with the goldfish.)
{/}
+met_gabe
gabe: We're only here till Sunday. I've no right to ask you anything. Would you like to see the harbour from the top?
#close me
(I'm sober, I'm sensible, and I know precisely how this ends. It ends at the bottom. It's a wheel.)
? Go up | exp_who=ex charm=1
  *me hold_hands gabe
  -- He stopped it at the top. He asked her there, and he asked her again on the ground, in case it had been the view.
  !fade
  -- In the morning the wheel was already on the lorry. They waved. It was all very friendly, and that was that.
  !fade
  =ev7_test
? "I've seen the harbour, Gabe." | rep=1 energy=5
  gabe: Yes. It's mostly the same. ...I'll leave you the umbrella. [wave]
  <offR gabe
  gus: He left a TIP! It's a goldfish! [surprise]
!fade

## ev7_party mansion night
@right leo cheers
>mid me offL
#wide
%soft
-- A masked ball, for the restoration of a ceiling. Two hundred people, and not one of them with a face.
leo: The rule is no names, darling. Nobody's to know anybody until breakfast. I'm Leo, by the way. Damn. [laugh]
#close me
(There's a fox by the staircase. He's been holding the same glass of water for an hour. He's laughing at the ceiling, by himself.)
? "What's so funny about the ceiling?" | exp_who=unknown charm=1
  -- It was one of the angels. It had two left feet. After that they couldn't stop.
  *me dance_bar
  /2
  -- They danced until the candles went. No names. It had been her idea. The rest of the evening they had both thought of at once.
  !fade
  -- He was gone before the gardeners came. On the chair lay a fox's face, and a note. "Thank you for the angel."
  !fade
  =ev7_test
? Leave the fox to his ceiling | rep=1 energy=6
  leo: You're going? You're the only one I've recognised all evening. It was the walk. [wave]
  (I looked back once. The fox had, too. It would have been a very good story.)
!fade

## ev7_test bar night
@backR gus idle
@left tess write
>mid me offL
#wide
%tense
-- Some weeks later. After closing. The chairs were on the tables, and she had been sick into Gus's hat.
gus: It's all right! It's an OLD hat! ...It was my wedding hat. It's all right!
*me dizzy
/1
tess: I bought one of these. In case. It was next to the plasters. [shy]
#two tess
tess: Three minutes. I'll put it behind the pickles, so that nobody has to look at it.
#close me
(It's only a stick. I've been judged by professionals. I've been judged by the French. And I can't look at a STICK.)
? Two lines | expecting bump_career=event exp_act=0 ev7=1 heat=4
  tess: Two. ...That's two, isn't it? It isn't one and a shadow? [surprise]
  *me cradle
  /1.8
  gus: What does TWO mean? TESS! WHAT DOES TWO MEAN? [plead]
  me: It means I need the hat again, Gus. [cry]
  *gus hug me
  !hearts
  (I'd got a plan. It was a good plan, in ink. Well. I've got plenty of ink.)
? One line. A bad oyster. | exp_who=no ev7_false=1 energy=8
  tess: One! It's one! It was only the oyster!
  *me laugh
  gus: It was a VERY GOOD OYSTER! ...It was an oyster. I'll move the oysters. [shy]
  (I laughed all the way home. I was on the stairs before I noticed that I'd have to stop and look at that, some time.)
!fade

## ev7_ex_tell street evening
@right gabe camera
>mid me offL
#two gabe
%soft
-- The fair had got as far as the next town. She took the bus. He was painting a horse.
@right gabe idle
gabe: You came to ME? Nobody ever comes to where the wheel is. They wait for it to go away.
? "I'm having a baby. It's yours. I'm fine." | exp_told=father ev7=1
  /1.6
  gabe: You're fine. Right. Good. I'm going to sit on this horse. [surprise]
? Put his hand on it, and wait till he's got there by himself | exp_told=father charm=1 ev7=1
  *me feel gabe
  /1.8
  gabe: Oh. ...OH. Is that... that's not lunch. [surprise]
gabe: My dad was fairs, too. I got a postcard for every birthday. I've still got them. There are five. [think_down]
gabe: I don't want to be five postcards. But I don't know how you do the other thing.
? "Thursdays. We'll start with Thursdays." | gabe_is=trial
  gabe: I can do Thursdays. I'll move the wheel. It comes apart. EVERYTHING comes apart, if you've got the right spanner.
? "Come and be there. Properly. As a father." | gabe_is=in
  *gabe hug me
  gabe: Can I finish the horse? Then I'm yours. Then I'm ITS.
? "Send postcards. Send more than five." | gabe_is=out rep=1
  gabe: I'll send one every week. I'll send the horse. [cry]
!fade

## ev7_nobody loft evening
@right tess think
>mid me offL
#wide
%soft
-- On the table lay a mask. A fox, papier mâché, one ear a little bent. That was the whole of the father.
tess: We could put an advert in. "Fox, tall, laughs at angels." Somebody'd know him. [write]
#close me
(I could find him. There are two hundred names on a list, and Leo's hopeless at secrets.)
? Put the advert in | ev7_fox=sought ev7=1
  !phones
  -- She had forty-one answers. Thirty-nine of them weren't tall. One was a dentist. One had written only: "How's the angel?"
  (I've got the letter in the drawer. I haven't answered. I like that it's there. It's a door, and I've got the handle on my side.)
? Hang the fox over the bed. That'll do. | ev7_fox=wall charm=1 ev7=1
  tess: What'll you tell it? When it asks?
  me: That its father was very funny, and had one bent ear. It's more than most people know. [laugh]
? "I don't want to find him. I had a lovely evening. It's allowed to be just that." | ev7_fox=free rep=2 ev7=1
  /1
  tess: ...I didn't know that was allowed. I'm going to write that down for me. [shy]
*me kick
/1
tess: Does it know we're talking about it? [surprise]
me: It's laughing at the ceiling. [shy]

## ev7_friends bar evening
@left lola crossed
@backR gus cheers
@right imani idle
>mid me offL
#wide
%bar
gus: QUIET! She's got something to SAY! I don't know what it is! I DO know what it is! I've been SO GOOD! [plead]
me: I'm going to have a baby. [shy]
/1.4
lola: ...You drank lemonade at my BIRTHDAY. You told me it was for your VOICE. You haven't GOT a voice! [cry]
*lola hug me
#two imani
imani: Left hip's dropped. Since the ninth. I've been waiting for you to notice. [nod]
me: You KNEW?
imani: I know when a woman's walking for two. She stops hurrying the turn.
? "Say something nice. All of you. One each." | energy=10 friend_lola=1 friend_imani=1 ev7=1 exp_told=all
  lola: You'll be loud and it'll be loved. That's all I had, and look at me. [cry]
  gus: I've bought it a STOOL! It's very SMALL!
  imani: You'll do it again tomorrow. That's not nice, that's the job. ...You'll be good at it. That's nice.
? "Say something useful. All of you. One each." | rep=1 skill=1 friend_imani=1 ev7=1 exp_told=all
  lola: Two bags. Always pack two bags. One's got crisps in it.
  imani: Flat shoes. From today. I'll check.
  gus: NEVER WAKE IT UP! I don't know how I know that! I just KNOW!
? "Nobody's asked me who." | charm=1 friend_lola=1 ev7=1 exp_told=all
  lola: We had a bet on. Then Vesna said it was vulgar, and then Vesna bet eleven dollars. [laugh]
!fade

## ev7_mum home evening
@seatA mum sit_cross
>mid me offL
#wide
%soft
me: Mum? What have you got behind your back?
mum: Nothing. Wool. [shy]
me: Why have you got wool?
mum: Because on Sunday you had thirds, and then you thanked the potatoes. [laugh]
~seatB me
#two mum
? "I'm frightened, Mum." | friend_mum=2 ev7=1
  mum: Good. The frightened ones look both ways. I was so frightened with you that I ironed the coal.
? "I'm happy. Is that stupid?" | friend_mum=1 energy=12 ev7=1
  mum: It's not stupid. It's just early. Sit in it. It's like the bath, it goes cold if you keep getting out to check.
? "Will you teach me the blanket stitch?" | friend_mum=1 skill=1 ev7=1
  mum: I tried when you were nine. You sewed it to the cat. ...Come here. Small, small, long. [proud]
{exp_who=unknown}
mum: And the father?
me: He was a fox, Mum. [shy]
mum: Mine was a saxophone. We'd get on. [laugh]
{else}
mum: And him? Is he any good?
me: He's a nice man, Mum. I don't know yet if he's a good one.
mum: You'll know when it's got a temperature. That's when they come out, or don't.
{/}
*mum feel me
/1.4
!hearts

## ev7_cass agency day
@seatA cass write
>mid me offL
#two cass
%tense
cass: You asked for ten minutes, my dear. It must be money. It's always money, or a death.
? "It's the other one. The one at the beginning." | charm=1 ev7=1
  /1.4
  cass: ...Ah. One forgets there is one. [surprise]
? Turn sideways. Let him work it out. | charm=1 ev7=1
  *me belly
  cass: Good God. It's got a profile. [surprise]
cass: Clause twenty-two says I may "suspend". I've never cared for the word. It sounds like trousers.
#close me
(He's looking at me the way he looks at the weather. He's wondering whether it can be sold.)
? "Suspend me, and I'll be in every paper by six. In profile." | rep=3 fame=1 one_clause=struck
  cass: Then we shall be terribly modern about it. By five. [write]
? "There are people who'd pay more for me now. Ask them." | cash=250 one_clause=paid
  cass: I have. That's what's so disturbing. There's a gentleman with a telescope. [think]
? "I'll wear the coat, Cassian. For now." | heat=8 cash=120 one_clause=coat
  cass: A big one. With a story. Say it's Belgian.

## ev7_names cafe day
@seatA vesna write
@left lola sit
>mid me offL
~seatB me
#wide
%bar
lola: Twenty-two years I've been saving these up. Ready? "Lola." No? "Lola Two." I'm only trying to help! [laugh]
vesna: I have made a table. In the left column, names. In the right column, what children will do to them in the yard.
lola: Mum looked at your ankles. She says it's a girl. She's never been wrong about ankles.
#close me
(Nobody tells you about this bit. You say a name out loud, and somebody's suddenly standing there, waiting to be fetched.)
? Alma. It was my gran's. | baby_name=Alma friend_mum=1 ev7=1
  /1
  vesna: Nothing rhymes with it that hurts. It has passed. [nod]
? Luz. Because she'll come out and look for the lamp. | baby_name=Luz charm=1 ev7=1
  lola: She'll FIND the lamp. She'll tell it to move over. [cry]
? Augusta. Gussie, for short. | baby_name=Gussie friend_gus=2 ev7=1
  -- Gus wasn't told until the evening. He had to go and stand in the cold room. You could hear him through the door.
? Perla. She's been in there making herself out of nothing. | baby_name=Perla rep=1 ev7=1
  vesna: That is how pearls are made. Out of irritation. It is correct twice.
*me cradle
me: {baby_name}. [whisper]
*me kick
/1
lola: She ANSWERED! Santa Rita! She's got my TIMING! [cry]
!hearts

## day7_pickle loft night
@mid me snack
#close me
%soft
-- Four in the morning. The fridge was open, and it was the only light on in the street.
(Pickle. Peanut butter. Pickle. I know what I look like. Nobody's here. That's the point of four o'clock.)
>right yuna offL
#two yuna
yuna: ...Are you having a MEAL without me? [surprise]
? Give her a spoon | friend_yuna=1 energy=6
  yuna: Is it good? It's horrible. It's REALLY horrible. Give me another one. [laugh]
? "It isn't me. It's her." | charm=1 energy=6
  yuna: Then I'm eating for solidarity. I'm eating for BOTH of you. That's three. [proud]
? "I'd kill for a peach. In a tin. From the ferry kiosk." | friend_yuna=2 energy=10
  !fade
  -- She was back at ten to five, in her pyjamas, with nine tins. She'd told the man that it was for the navy.

## day7_shoes backstage evening
@mid me think_down
@right lola crossed
#wide
%bar
me: They fitted on Tuesday.
lola: That was Tuesday's foot. Push. [point]
me: I AM pushing.
lola: I can't see your face, I can only see bump. Are you pushing with your FACE?
? Butter | charm=1 energy=-4
  -- They got it on. At midnight they needed two stagehands and a spatula to get it off again.
? Gus's slippers. The tartan ones. On a runway. | fame=2 charm=1
  -- By Friday there wasn't a tartan slipper to be had in Port Amparo. Gus walked about in a carrier bag, enormously proud.
? Barefoot. And dare them to say something. | rep=2
  *me proud
  lola: Nobody said a word. A woman in row three took hers off, too. Then the whole ROW. [surprise]
  *me fan
me: I miss my feet, Lola. How are they?
lola: They're fine. They're a bit wide. They ask after you.

## day7_tram street day
@seatA me sit
@seatB yuna sit
#wide
%soft
-- The number nine tram, at half past five. Forty people, thirty-nine newspapers, and nobody who had noticed anything.
yuna: I'm going to say something. I'm going to say it LOUDLY.
me: Don't. I'm sitting down now, aren't I?
yuna: Because a little old man of ninety got up! With a STICK! And then he fell on a priest! [laugh]
#two yuna
? Get up again, and give the seat back to the old man | rep=2 energy=-6
  -- They took turns, he and she, one stop each, as far as the harbour. He'd driven this tram for forty years. He told her where it squeaks.
? "Excuse me. Is anybody here sitting on my patience?" | charm=2
  -- Eleven people got up at once. She chose the seat by the window, and slept past her stop.
? Fall asleep on Yuna | energy=14 friend_yuna=1
  *me yawn
  yuna: Nobody move. NOBODY MOVE. She's drooling. It's an honour. [whisper]

## day7_knit loft evening
@seatA vesna sit
>mid me offL
#two vesna
%soft
vesna: I have knitted. I followed the instructions exactly. I do not understand what has happened. [think_down]
-- She held it up. It was grey. It had three sleeves, a collar, and what seemed to be a handle.
? "It's beautiful. Which way up is it?" | friend_vesna=1
  vesna: That is what I had hoped you would tell me.
? Put it on the bump. It fits the bump. | friend_vesna=2 charm=1
  *me cradle
  /1
  vesna: It is a jumper for a sphere. I have solved a different problem. [proud]
? "What's the third sleeve for?" | friend_vesna=2
  /1
  vesna: For me. So that I can hold on. [shy]
  (I went and stood in the kitchen for a bit. You can cry at gravel, and you can cry at a sleeve.)
vesna: I also made a hat. We shall not speak of the hat. Gregor is wearing the hat.

## day7_lexi loft day
@right lexi write
>mid me offL
#two lexi
%bar
lexi: Okay! Names! I've done research! I asked four million people and I've taken out all the rude ones! There are nine left! [explain]
lexi: "Glimmer." "Lexi." "Lexington." "Alexis." "Little Lexi." Do you see where the data's going, sweetheart?
? "It's a very clear trend, Lexi." | friend_lexi=1 inf=1
  lexi: I know! I had NOTHING to do with it! I voted twice! [laugh]
? "What did your mum nearly call you?" | friend_lexi=2
  /1.4
  lexi: ...Brenda. She said it'd open doors. In offices. [shy]
  lexi: Put Brenda on the list. At the bottom. In pencil. For her.
? "Lexington's a middle name if ever I heard one" | friend_lexi=2 charm=1
  *lexi surprise
  lexi: MIDDLE! I'd be in the MIDDLE! That's where the chorus goes! [cry]

## day7_yuna loft night
@left yuna sit
@right me sit_lean
#two yuna
%soft
yuna: It can hear now. I read that. So I'm reading to it. Are you ready, down there? [write]
yuna: "Chapter one. The body was in the library." ...Is this all right? It's all I've got. It's this, or the microwave book.
? "Go on. Who did it?" | energy=8 friend_yuna=1
  yuna: The vicar. Sorry. I always look first. I can't stand not knowing. [shy]
? "Do the microwave book. With voices." | friend_yuna=2 energy=8
  yuna: "NEVER put in METAL." That was the villain. "Stir halfway through." That was the love interest.
  *me laugh
? Put her hand where the kicking is | friend_yuna=2
  *me feel yuna
  /1.6
  yuna: It doesn't like the vicar. It KNOWS! It's going to be a DETECTIVE! [surprise]
*me yawn
-- She slept by page six. Yuna read on to the end, very quietly, to the only one who was still listening.
!fade

## day7_mum home day
@right mum think
@mid me backache
#wide
%soft
mum: Arms up. Don't breathe for me, I've seen it all. ...Ninety-eight. [write]
me: What was it last week?
mum: You don't want the numbers, love. You want the ribbon.
-- It was red. She had made a knot in it for every week. She'd done it with both her girls, and never told either of them.
#two mum
? "Which knot's me being sick at the priest?" | friend_mum=1 charm=1
  mum: That's this one. It's a double. [laugh]
? "Where are mine? Have you still got mine?" | friend_mum=2
  /1.4
  mum: You're wearing it. It's been in every hem I ever did you. Where did you think I got the thread? [shy]
  !hearts
? "I don't fit in anything, Mum." | friend_mum=1 energy=8
  mum: You fit in that door. You fit in that chair. That's two more than I've ever needed. [side_hug]
mum: Turn round. Look at that. I could hang the washing on it. [proud]

## day7_crib loft day
@left paz think
@right me laugh
#wide
%bar
-- There had been instructions. Paz had folded them into a swan, before reading them.
paz: It's a crib. It's nearly a crib. It's got crib ENERGY. [proud]
me: It's got five legs, Paz.
paz: One's a spare. In case it's a dancer. [laugh]
#two paz
? Get down on the floor and help | friend_paz=1 energy=-6
  -- It took them four hours to put it together. It took them half an hour to get her up off the floor again.
? "Is it meant to roll?" | friend_paz=1 charm=1
  *paz surprise
  -- It got as far as the lift. A neighbour sent it back up, with a note: "Very smooth."
? Unfold the swan. Read the instructions. | friend_paz=1 skill=1
  paz: "Step one: do not begin alone." ...Oh. That's quite nice, for a crib. [shy]
paz: I'm going to sleep in it tonight. To test it. If I'm alive tomorrow, it's yours.

## day7_kick loft night
@mid me sit_feet
#close me
%soft
-- Late. The radio low, somebody next to her on the floor, hunting for the end of the sticky tape.
{kick_gus}
(It was Gus. He'd come to mend a tap. He'd been mending it since Tuesday.)
{else}
(He's bad with sticky tape. He's good at sitting on the floor. You need more of the second sort.)
{/}
*me kick
/1.2
me: There. No, THERE. Give me your hand. Quick, before she turns over. [surprise]
? Hold the hand quite still, and watch his face | charm=1 energy=6
  /1.8
  -- First nothing at all. Then his whole face went up, like a blind. He looked at his hand as though it had said something.
? "That's her foot. Or it's an elbow. Say hello to the elbow." | energy=6
  -- "Good evening," he said, to an elbow. He took off his glasses to say it. He didn't wear glasses. He'd borrowed them for the tape.
? Say nothing. Let him find it by himself. | rep=1 energy=6
  /1.8
  -- He forgot to breathe. She had to remind him. He'd still got the tape stuck to his ear.
!hearts
(I'll forget the covers. I'd like to keep that one. Somewhere without a lens in it.)
!fade

## day7_breath school evening
@backL midge explain
@right bruno sit
@seatA imani sit_cross
>mid me offL
#wide
%bar
midge: In for four, out for eight! And lean on your partner, that's what he's FOR!
me: Bruno, you're not my partner.
bruno: They said bring SOMEBODY! I'm SOMEBODY! I've cleared my AFTERNOON! [plead]
*bruno dizzy
imani: He's forgotten the out. [think]
? Teach Bruno to breathe | friend_bruno=1 charm=1
  *me explain
  bruno: Ooooout! I've been holding that since NINETEEN NINETY-FOUR! [cry]
? Swap him for Imani | friend_imani=1 energy=8
  *me steady imani
  imani: Lean. More. I've carried runways, I can carry you.
? Let him lie down. Put a cushion under him. Go on without him. | rep=1 energy=6
  midge: There's always one. There was a colonel once. We had to wake him for the birth. [laugh]

## day7_bath loft night
@right tess idle
@mid me sit_lean
#two tess
%soft
tess: Can I ask you something? Are you still you? I mean, is it like being you with a guest, or like being a house?
? "Some days a guest. Some days a hotel with no staff." | charm=1 friend_tess=1
  *tess laugh
? "I'm more me. There's just less room for the rest." | rep=2 friend_tess=1
  /1.2
  tess: That's what I'd like. Without the baby. Is there a way to do it without the baby? [think]
? "Ask me when I've been to the loo again." | energy=4 friend_tess=1
  tess: That's the ninth time. I've started a list. Vesna asked me to.
tess: I think you walk better now. You used to walk as if somebody was after you. [shy]
(Nobody asks the questions Tess asks. She picks them up off the floor, where the rest of us have stepped over them.)

## low7_runway backstage night
@right vesna idle
@backL bruno surprise
>mid me offL
#wide
%tense
*me queasy
/1.2
*me steady vesna
-- She had made it to the end, turned, smiled, and come back rather quickly. Then she'd met a bucket of roses.
bruno: Those were for the MINISTER! [surprise]
vesna: They are now for nobody. I have moved the roses, and I have moved the Minister. [nod]
#two vesna
vesna: You were green from the third lamp. It went very well with the coat. Somebody applauded the green.
? Rinse. Lipstick. Go out for the finale. | fame=2 rep=2 energy=-14
  *me proud
  vesna: I shall walk on your left side, with a small bag. It will look like an accessory.
? "Tell them why. Out loud. I'm not going to say it was the fish." | rep=3 fame=1 brands=-1
  -- Half the front row had been sick on something expensive in its time. They stood up. The other half wrote to the sponsor.
? Go home in a taxi with the bucket on her knee | energy=12 cash=-60 brands=-1
  -- The driver had four of his own. He turned the meter off, and told her about each of them, with his window down.

## low7_cancel agency evening
@seatA cass phone
>mid me offL
#two cass
%sad
cass: The champagne people have withdrawn. Delicately. By telegram. "In view of the optics."
me: What optics?
cass: You, my dear. Holding a glass. You, not holding a glass. Either way there's a letter from a bishop. [shrug]
#close me
(That was the winter. The whole of it. I'd already spent January on a boiler.)
? "Keep a third. They signed." | cash=600 rep=1 brands=-1
  cass: A quarter.
  me: I can cry whenever I like now, Cassian. I don't even need gravel.
  cass: ...A third. [write]
? "Find me the people who sell ginger beer." | cash=250 brands=1 charm=1
  /1
  cass: Ginger beer. With a bump. ...It's either the end of me, or it's a yacht. [surprise]
? "Fine. I'll sleep in January." | energy=18 rep=1
  *me yawn
  (I said it with my chin up. The chin came down on the stairs. I sat with it for a bit.)

## low7_photo studio day
@right leo talk
@left otis crossed
>mid me offL
#wide
%tense
-- It was a new photographer. He stayed behind his camera, and he never told anybody his name. He only sighed.
leo: He says, darling... he says you're ravishing, and would you come back AFTER. [shy]
me: After what?
leo: After. He made a gesture. I'd rather not do the gesture. [think_down]
#close me
(After. As if I'd gone out of the room. As if this were the bit between two pictures.)
? "Tell him it's now or never. It's only on till spring." | fame=1 charm=2 mag=1
  otis: I'll do it. Give me the camera. [camera]
  !flash
  otis: He can hold the lamp. He sighs steady.
? "After, I'll cost double." | rep=3
  leo: I've written that down. I've underlined it. I'm going to have it put on the lift. [applaud]
? Take her coat, and take Otis with her | mag=1 love_otis=1 friend_otis=1
  *me link_arms otis
  otis: Never liked that lamp anyway.

## low7_faint studio evening
@right rosa phone
@left otis camera
@mid me dizzy
#close me
%tense
(Warm. It's very warm. The lamp's got a second lamp next to it. That's nice for it.)
!shake
!fade
-- It was only four seconds. When she opened her eyes, there were eleven people round her, all of them giving orders.
#wide
rosa: AIR! Give her AIR! Bruno, that means YOU, go and stand in another ROOM! [point]
otis: Caught her. Broke the camera. Doesn't matter. [shy]
*me sit
#two rosa
rosa: Listen to me. No picture's worth it. I've said that to a hundred girls, and I've meant it about six times. This is one.
? "Then the lamps go down, and there's a chair in every contract. Mine and everybody's." | rep=4 friend_rosa=1 brands=-1
  rosa: A chair clause. They'll scream. ...I'll enjoy that. [write]
? Drink the water. Eat the biscuit. Go home. | energy=16 cash=-80
  -- Midge came round on the bicycle, took her pulse, sold Rosa nine raffle tickets, and told her to lie on her left.
? "Four seconds? I've done longer blinks. Lamp up." | cash=260 energy=-16 rep=-1
  otis: No.
  /1
  otis: I said no. I've got no camera. I dropped it. Remember? [crossed]

## low7_rival backstage night
@right cassandra crossed
>mid me offL
#two cassandra
%tense
cassandra: They've given you the November cover. MY November. I've been hungry for it since June, darling. Literally.
cassandra: And you had a sandwich, and got it for being ROUND. [angry]
#close me
(She's got a carrot stick in her hand. She's holding it like a cigarette. I don't think she's sat down since the summer.)
? "Half my sandwich. The cheese half." | friend_cassandra=2 energy=-4
  /1.6
  cassandra: ...I'll hate you with my mouth full, then. [snack]
? "It isn't a prize. My feet are a size nine, and I cry at gravel." | friend_cassandra=1 rep=1
  cassandra: You can still have the feet. It's the crying I'm jealous of. I haven't had time. [think_down]
? "You should have thought of it first." | fame=1 friend_cassandra=-1 charm=1
  *cassandra laugh
  cassandra: Oh, that's good. That's horrid. I'm going to be so awful to you when you can run again.
cassandra: Put your feet on that chair. No, that one. That one's his. [point]

## pn7_aldous mansion night
@right aldous think
@mid me sit
#two aldous
%soft
aldous: I've something to put to you. Do stop me if it's peculiar. My late sister always did.
aldous: I found a small moon, in seventy-one. Eleven kilometres across. It's got a number. I've never cared for the number.
aldous: I should like to name it after the person in there. And there'd be a trust. A modest one. Schoolbooks, a telescope, that sort of thing. [shy]
#close me
(A moon. My mother hangs out other people's washing, and somebody's offering us a MOON.)
? "Yes. And put it in the papers. Children ought to know you can get one." | pat_aldous=trust brands=2 fame=2 cash=600
  *me hold_hands aldous
  aldous: In the papers? With my name? They've not rung since the comet. I shall need a collar. [surprise]
  -- Two respectable houses rang on Monday. They'd always been fond of astronomy.
? "Yes. But quietly. Just us and the moon." | pat_aldous=quiet cash=1500 whisper=1
  aldous: Just the three of us. And the Observatory. And, I'm afraid, my housekeeper, who tells the butcher. [nod]
? "Name it after your sister, Professor." | pat_aldous=sister rep=4
  /1.8
  aldous: ...Winifred. Yes. She'd have said, "Is that all? ELEVEN kilometres?" [cry]
  *aldous nod
  aldous: You'll come and look at her? On clear nights? Bring the round one.

## pn7_perpetua villa night
@right perpetua think
@mid me cradle
#two perpetua
%soft
perpetua: Forty years, and every one of them stands in my garden with a stomach. The neighbours think it's a cult.
perpetua: The museum rings me every spring. "A mother, Madame Vell, for the front steps." I tell them I haven't met her. Tonight I rang THEM. [point]
#close me
(The front steps. School trips. Pigeons. In marble, for ever, with my shoes off.)
? "The front steps. With my name on it, and hers left blank." | pat_perpetua=museum brands=2 fame=3 cash=900
  perpetua: Blank! For her to carve herself! [applaud]
  -- By autumn there was a queue of women in front of it, every day. They laid a hand on the marble. It has a shine there now.
? "Not the steps. Your garden. Where nobody has to be anybody." | pat_perpetua=garden cash=2000 whisper=1
  perpetua: Next to the fig, then. The fig's discreet. Three collectors aren't. They'll want to know you. [flirt]
? "Do her hands. Only the hands. You can sell those to whoever you like." | pat_perpetua=hands rep=3 cash=700
  /1.4
  perpetua: Hands. Forty years of stomachs, and nobody ever mentioned that it was the HANDS. [surprise]
  perpetua: Get out. Come back at nine. Don't wash them. I like the jam.

## pn7_basil penthouse night
@right basil idle
@mid me sit
#two basil
%soft
basil: It's behind the curtain. I made it before you came. I make them when I'm nervous. I've been nervous for thirty years.
-- He drew the curtain back. A cradle, in pear wood, without one nail. It was rocking by itself, as if it had just thought of something.
*basil shy
basil: There are two hundred and twelve like it in the warehouse. My father sold them. I only ever finish them. Would you have this one?
#close me
? Take it. Send him a picture with somebody in it. | pat_basil=cradle friend_mum=1 rep=2 brands=1
  *me cheek_kiss basil
  basil: With somebody in it. I hadn't... I'd never thought of that part. [cry]
? "All of them, Basil. There are two hundred and twelve people who need one." | pat_basil=all rep=5 brands=2 cash=-200
  /1.6
  basil: Give them away? With what label? [surprise]
  me: "Borrowed. Pass it on." [proud]
  -- They were gone in nine days. One came back the next year, with a note, and somebody else's teeth marks.
? "Put me in your window with it. I'll rock. You'll sell." | pat_basil=window cash=1800 whisper=1 fame=1
  basil: In the window? With the light on? There'll be a crowd. ...There'll be a CROWD. [surprise]

## end_one bar night
+pregnant
@backR gus cheers
@left mum write
@right vesna write
#wide
%bar
-- Port Amparo. The Halfway. A Friday. The sign over the plank says LET OUT, and Gus has painted a small arrow, so that nobody takes it for a notice.
gus: A hundred and forty people! Sixty CUSHIONS! I've had the ice machine taken out! I've put in a CHAISE LONGUE! [proud]
vesna: There are nineteen models and thirty-four hearts. I have insured the plank. [nod]
>mid me offL
#low me
*me backache
{one_label=mum}
mum: They've put my name on the lorry, love. In letters. I hid behind it. [shy]
{else}
mum: There's red in every seam, on the inside. My fingers won't close. I've never been so well in my life.
{/}
{one_helper=imani}
(Imani's behind the curtain, with nineteen women in a row. I can hear her. "AGAIN. Both of you.")
{else}
(Ottilie Vane is behind the curtain, on her knees, with pins in her mouth. She's told the button people that she'll outlive them.)
{/}
{gabe_is=in}
-- Gabe was at the lights. He'd had the lamp off the big wheel, the one from the very top. He had painted it, too.
{else}
{gabe_is=trial}
-- At the bar stood Gabe. It was the thirty-second Thursday. It was a Friday. He'd come a day late, in order to be early for the next.
{else}
-- A card had come from a town with a fair. It said: "Good luck to everybody in the dress." It was the eleventh. She'd kept them all.
{/}
{/}
#close me
(Rosa's on her stool. She found me on this plank. I was a girl with one good hem who left before the end.)
*me kick
/1
vesna: Your walk has changed. You stopped at the second plank. There is no turn at the second plank.
? "It's nothing. She's only clapping." | end7=brave
? "Vesna. How many minutes between the last two?" | end7=count
  vesna: Seven. Before that, nine. I did not want to be the one to raise it. [shy]
? "Gus. Don't shout. I'm going to tell you something, and you're NOT GOING TO SHOUT." | end7=gus
  *gus surprise
  gus: ... [plead]
  -- He went purple. He held it for eleven seconds. It is still talked about.
%triumph
!spotlight
-- They came out one by one. The bus driver. The dentist. A grandmother in the coat she'd worn for three children, let out, and taken in, and let out again.
*me proud
!flash
(Third plank. Solid. I got to the very end of it. I turned round. And for once in my life I didn't want to leave.)
*me surprise
mum: Love? What's that on the plank? [point]
gus: IT'S THE ICE MACHINE!
vesna: It is not the ice machine.
*me laugh
me: Mum. I think I've let out a bit more than a centimetre.
!confetti
!fade
=end_one2

## end_one2 clinic morning
@left mum cry
@right midge laugh
#wide
%soft
-- They took the lorry, because it said LET OUT on it, and people did. Every light in the harbour was green. Gus had rung them up.
midge: Four thousand and ten! And in a finale coat! I've never had one in a finale coat. Look at that hem, it's hardly creased. [applaud]
+pregnant=no baby
@mid me baby
#orbit me
/1.6
{baby_name}
{else}
+baby_name=Alma
{/}
me: Hello. You're {baby_name}. You're four hours old, and you've already stopped a show. [baby]
!hearts
mum: She's got your way of looking at the door. [cry]
me: She can look. It isn't locked. [baby]
{gabe_is=in}
>backR gabe offR
gabe: I've got the moon lamp. I've got the jacket. I ran all the way. I ran TOWARDS it. [cry]
{else}
{gabe_is=trial}
>backR gabe offR
gabe: Is it Thursday? I don't know what day it is. Can it be Thursday? [plead]
me: It's Thursday, Gabe. Come in. [laugh]
{else}
-- On the windowsill lay an umbrella. Nobody had seen it arrive. It opened, first time, without a sound.
{/}
{/}
#close me
(I didn't want this. I said so once, to a bread bin. I'll tell her about it when she's old enough to laugh.)
? Sew the name into the hem of the blanket. Red. On the inside. | fin_one=thread
  mum: Small, small, long. ...That's it. You were listening. [proud]
? "Mum. Take her a minute. I want to see you two from here." | fin_one=mum
  *mum baby
  /1.6
  (There's a dip in her left arm. I'd wondered for years who it was for. It's for anybody.)
? Leave four centimetres in everything. She's going to need it. | fin_one=seam
  midge: That's the most sensible thing anybody's ever said to me in this room, ducky. Raffle ticket? [write]
(She'll outgrow the blanket. She'll outgrow me. That's all right. There's cloth in the seam.)
!flash
!fade
-- Ending: LET OUT

## coda_one atelier day
@left vesna write
@mid me baby
@right mum write
#wide
%soft
-- Some months later. A shop between the bakery and the bar. In the window there's a coat, and a bench. Mostly it's the bench that people come in for.
vesna: Nine hundred coats. Eleven returned. All eleven came back to be let out. It is not a complaint. It is a visit. [proud]
mum: Who's put a goldfish in my button drawer?
me: It was a tip, Mum. [laugh]
-- Midge drew the raffle on a Sunday. The roof still leaks. The ham was won by Cassian Thorne.
#close me
(She sleeps in the drawer with the red thread. She's got hold of the end of it. I haven't the heart to take it off her.)
!fade

## end_two7 loft evening
+pregnant
{two7_end=house}
{exp_who=nico}
@left paz explain
{else}
@left cassandra explain
{/}
{/}
@right vesna write
>mid me offL
#wide
%bar
{two7_took=flat}
-- A flat over the harbour, with a view of the cranes. The bell has two names on it, in two sorts of handwriting. Neither of them is a man's.
{else}
-- Five floors up. The bell has a strip of paper on it, with a good many names. A man's isn't among them. He has been told he may ring all the same.
{/}
{two7_end=house}
{exp_who=nico}
paz: Right! Bag, blanket, biscuits, SWAN. I've practised the stairs. I've practised them with a watermelon. [proud]
me: What happened to the watermelon?
paz: We don't talk about the watermelon. [shy]
{else}
cassandra: I've packed your bag, darling. Silk, lipstick, a hammer. I've read the leaflet. Nobody's going to speak to you in that tone while I've got a hammer.
me: You left him on a Friday, before the auditors.
cassandra: One picks one's day. It was the loveliest Friday. He held the lift for me out of habit. [laugh]
{/}
vesna: They fight about the kettle. They fight about the window. Neither of them has yet fought about the reason. I think they have lost it. [think]
{else}
{two7_end=truce}
{exp_who=nico}
vesna: Your sister comes on Wednesdays, from two until four. She speaks to the bump, and she nods to you. Last week it was four minutes past four. [nod]
{else}
vesna: Cassandra nodded to you at the opera. The papers have printed the nod. It is on page three. It is a very large picture.
{/}
{else}
{exp_who=nico}
vesna: Your sister has moved to the other side of the harbour. She can see your window. I know, because I can see that she looks. [think_down]
{else}
vesna: Cassandra has sent back your letter. She opened it first. She corrected a comma. I consider this a beginning. [think]
{/}
{/}
{/}
#close me
(People wait for me to say what I've learned. I've learned which floorboard creaks. I've learned that you can be wrong, and still have to do the washing.)
{exp_who=nico}
-- Down in the harbour a crane went by, humming to itself in four bars.
{else}
-- On the ninth floor of the Thorne building somebody had left a lamp on. He'd put a line in the green book: "Evening. Unspecified. Not deductible."
{/}
*me kick
/1
*me dizzy
? "Vesna. I'd like you to stay calm." | end7=brave
  vesna: I am calm. I have been calm since four o'clock. You have been counting out loud since four o'clock. [crossed]
? "Is it meant to feel like a tram?" | end7=count
  vesna: Which line?
  me: The NINE!
  vesna: Then we have eleven minutes.
? "Somebody ring him. He ought to pace up and down somewhere." | end7=call
  -- He was rung. He paced. A porter found him at dawn, on the wrong floor, comforting somebody else's uncle.
{two7_end=house}
{exp_who=nico}
paz: It's NOW? It's NOW now? Where's my HAT? [surprise]
{else}
cassandra: Coat. Lift. Hammer. MOVE, everybody. ...Beautifully! We move BEAUTIFULLY! [point]
{/}
{/}
!fade
=end_two72

## end_two72 home morning
+pregnant=no baby
@seatA mum sit_cross
{baby_name}
{else}
+baby_name=Luz
{/}
#wide
%soft
-- It took nineteen hours, two taxis and one hammer. Then there was a morning, and a kitchen, and one more person in it than there'd been the day before.
@mid me baby
#orbit me
/1.4
me: This is {baby_name}. She's got nobody's nose. I've asked round. [baby]
!hearts
mum: She's got a cross little forehead. That's a Reyes. That's a Reyes reading a contract. [laugh]
{exp_who=nico}
>right paz offR
{two7_end=house}
paz: I did the four o'clock! And the five! I told her about the ship! She was sick on me! We're CLOSE! [cry]
*paz hug me
{else}
#two paz
/1.8
paz: I'm not here for you. [crossed]
/1
paz: ...Which half of the sandwich have you had?
me: I left you the good one. [cry]
paz: Budge up, then. [cry]
{/}
paz: Does she hum?
/1.2
me: Four bars. [shy]
paz: Damn. ...It's quite a nice tune, without him on it. [laugh]
{else}
>right cassandra offR
{two7_end=house}
cassandra: She's been in my arms for an hour, and I've not once thought about my angles. Look at this sleeve. It's ruined. I adore it. [cry]
*cassandra hug me
{else}
#two cassandra
/1.8
cassandra: I was passing. I've been passing since six. It's a very uninteresting street.
/1
cassandra: She's got his eyebrows, poor lamb. Give her here. I know what to do with an eyebrow. [cry]
{/}
cassandra: Has he seen her?
me: He stood in the door for ten minutes. He said, "I should like to hold her." He said "I", Cassandra. [shy]
cassandra: ...Then it does go off on its own. I'd always wondered. [think_down]
{/}
#close me
{two7_took=flat}
(I took the keys. I'd take them again. A child can't sleep in a principle.)
{/}
{two7_took=money}
(It comes on the first of the month. I write it down, every penny, in a book. A red one. She can read it when she's twenty-one.)
{/}
{two7_took=quiet}
(I sold one word. I still lie there, some nights, and check whether I miss it. I'll buy it back when she asks me.)
{/}
{two7_took=nothing}
(Sundays, eleven o'clock. He's come to every one. He sits on the edge of the chair, as if it might be somebody else's.)
{/}
? "One day she'll ask. We'll tell her all of it. In order. With biscuits." | fin_two7=truth rep=3
? "To whoever turns up." | fin_two7=table
  *me laugh
  mum: That's not a toast, love. That's the family motto. I ought to have had it on a tea towel.
? Say nothing. Look who's in the kitchen. | fin_two7=quiet
  /2
(It isn't a family you could draw. Somebody'd have to hold the pencil, and somebody else would nudge them.)
mum: Who's putting the kettle on?
!confetti
-- Three women got up at once.
!flash
!fade
-- Ending: AN UNLIKELY HOUSEHOLD

## coda_two7 loft morning
@mid me baby
@left yuna yawn
@right vesna write
#wide
%soft
-- Some months later. The chart on the wall has been to the laminator's.
vesna: Wednesday. {baby_name} has had three breakfasts, from three persons, each of whom believed she was the only one. [write]
yuna: She came to ME. She looked at me. I'm not made of stone. [yawn]
{two7_end=cold}
-- There was a parcel on the mat. No letter. A pair of very small socks, one size up. She has had one every month. They always fit.
{else}
-- From the bathroom came the sound of two people agreeing, at the top of their voices, that it was somebody else's turn.
{/}
#close me
(I used to be the one who left before the end. These days I can't even get out of the hall.)
!fade

## bump_home home morning
@left mateo shy
@mid me baby
#two mateo
%soft
{exp_who=mateo}
mateo: I counted back. When you asked me who built the bench, there may have been two of you asking.
me: She'd have wanted to know about the varnish. [laugh]
{else}
mateo: Gus did the sums. Out loud. He says they don't come out.
me: And what did you say? [shy]
mateo: I said I'm a joiner. If it doesn't come out, you plane it till it does. [proud]
*me cheek_kiss mateo
{/}
mateo: I've built her a bench. She can't sit yet. It's for when somebody asks.
(The good lamp's on. She's looking at it as if she'd ordered it.)
!hearts
!fade

## bump_run airport night
@right yuna snack
@mid me cradle
#two yuna
%soft
-- Gate 12, again. She was travelling with two passports, eleven bananas, and a stomach that had been given its own seat.
yuna: The airline wants to know if that's hand luggage. [laugh]
me: Tell them it's the second one. The first one's three, she's at Mum's, and she's got more stamps than I have.
*me kick
/1
me: She does it at every boarding call. I think she's got it from me. She thinks it's time to go. [shy]
yuna: Imani sent a telegram. "Hold the turn. Both of you. Again." [proud]
(The longest runway there is. I've walked it for one, and I've walked it for two. For two, it's shorter. You've got company.)
!fade

## bump_mag studio day
@left otis camera
@right ruby laugh
@mid me belly
#wide
%soft
ruby: Number 625, darling. The editor, sideways. No cushions, no scarf, no fog. I've written the headline. It says "Yes, and?" [proud]
me: Leo's grandmother is going to come down off the wall.
ruby: Leo's grandmother had SEVEN. He never tells anybody. He says it spoils the line. [laugh]
otis: Don't suck it in.
me: Otis, I couldn't suck this in with a pump. [laugh]
!flash
otis: That's the one. Both of you. Don't talk. Either of you. [shy]
(On page nine there's nobody made smaller. There's one that's going to get a good deal bigger.)
!fade

## bump_inf beach night
@left mum write
@mid me sit_feet
#two mum
%soft
-- The phone was off. Eleven million people were having to manage by themselves.
mum: What did you tell them? About that? [point]
me: Nothing. They told ME. I had four hundred thousand messages before I'd bought the test. "Queen, sit down." [laugh]
mum: Have they eaten?
me: They want to call it Pepita.
mum: ...It's not bad, you know. For a bus. [think]
*me kick
/1
(No signal down here. One bar, in there. It comes and goes. It's the only one I pick up on the first ring.)
!fade

## bump_house atelier evening
@left mum crossed
@right vesna write
@mid me backache
#wide
%soft
vesna: The order book is closed. There is one order outstanding. It has no measurements, no address, and no patience. [nod]
mum: I've cut it a coat. The first coat with the new label. It's got four centimetres in it, look. I don't know why I'm crying, it's only a coat. [cry]
*mum hug me
me: What does the label say? It's too small, Mum, I can't read it. [shy]
mum: It says REYES, love. It's just that it's hardly been used.
*me kick
/1
vesna: Fifteen today. She would like to be put on the payroll. I shall make a column.
!fade

## bump_sisters atelier evening
@left paz laugh
@mid me sit_feet
#two paz
%soft
-- After closing. Eleven girls had gone home. One very small one was asleep in the swan basket. There was plainly another on the way.
paz: Two! You've got one in the basket and one in the oven! We'll have to change the sign AGAIN! [laugh]
me: We never finished it the first time.
paz: What comes after REYES & REYES?
me: "Mind the step." [yawn]
*me feel paz
/1.4
paz: Hello in there. I'm Paz. I'm the good one. She'll tell you it's her. [whisper]
(The one in the basket had got hold of a towel. She was bending it, very seriously, at one end. We didn't say a word. We held our breath.)
!fade

## bump_paz home night
@left paz laugh
@mid me laugh
#wide
%soft
-- The van smelled of chips and towels. In the kitchen, the most famous woman in the world was on her knees, with her ear on her sister.
*me listen paz
/1.6
paz: What's she say? Is she asking who I am? Everybody always knows who I am. It'd be LOVELY if she asked. [cry]
me: She's asking whether you've had the good half. [shy]
paz: Forty photographers behind a pillar, and not one of them's got THIS. [laugh]
me: The other one's upstairs. She's three. She's told her whole nursery you're a cook. She thinks "star" is something you do to eggs.
paz: Don't ever put her right. Promise me. [cry]
*me hug paz
!fade

## epi7_clients cafe day
@seatA perpetua sit_cross
@seatB basil sit
@backR aldous think
#wide
%soft
-- They met by accident, at a christening. All three had bought the same rattle.
perpetua: You're the one with the cradles. I can tell by your thumbs. Give me your hand. No, the other one. Oh, that's MARBLE, that hand. [surprise]
*basil shy
aldous: I say. If one held the rattle at arm's length, about there... it would cover the moon exactly. [point]
basil: Which moon?
/1.2
aldous: Would you like to see it? It's a clear night. I've three eyepieces. I've never known why I bought three. [shy]
-- They have supper on Fridays now. There is one chair more than they need. It is a high one.
!hearts
!fade

## epi7_gabe street sunset
@mid gabe write
#close gabe
%soft
-- A car park by some harbour. The wheel is going round. The man at the bottom of it has a pencil behind his ear.
{gabe_is=out}
gabe: "Dear all. It's raining here. I've got a new horse. I've called him Thursday." [write]
-- It is the sixth postcard. His father only ever sent five. He looked at it for a long time, and then he bought a stamp, and then he bought fifty.
{else}
gabe: Last ride, everybody! I've got to be somewhere at six! I'm NEVER late! Ask anybody! [wave]
-- There is a car on the wheel that nobody else may hire. It has a small belt, and a moon for a lamp. From the top you can see a kitchen.
{/}
!fade
`);

// ================================================================================ WHOSE COAT IS IT
/** Every man she may have breakfast with. The first five live in town; the others came home with her from the travels. */
const NEAR = { mateo: "Mateo's. There's sawdust in the pockets, and a pencil.", leo: "Leo's. The lining's better than the coat. So is he.", dario: "Dario's. There's a mute in the left pocket, and a ticket for a train he hasn't caught.", otis: "Otis's. Forty pockets, and a lens cap in every one of them.", bruno: "Bruno's. It's a woman's coat. Nobody has ever told him." };
const FAR = ['maxim', 'kenji', 'jax', 'rafael', 'caio', 'theo', 'wei'], MEN = [...Object.keys(NEAR), ...FAR];
const his = (id) => ({ ['hurt_' + id]: false, any: [{ ['love_' + id]: '>=2' }, { ['affair_' + id]: true }] }), anyOf = (l) => ({ any: l.map(his) });
const whichever = (l) => (l.length ? ['if', his(l[0]), [['set', { exp_who: l[0] }]], [whichever(l.slice(1))]] : ['set', { exp_who: 'unknown' }]);
{
  const b = SCENES7.ev7_lover.beats; b[b.findIndex((q) => q[0] === 'choice')] = ['choice', [
    ...Object.entries(NEAR).map(([id, t]) => ({ t, if: his(id), fx: { exp_who: id } })),
    { t: "It's come a long way, that coat. It still smells of aeroplane.", if: anyOf(FAR), beats: [whichever(FAR)] },
  ]];
  const k = SCENES7.day7_kick.beats.find((q) => q[0] === 'if'); k[1] = { any: [{ bump_career: 'second' }, { exp_who: 'unknown' }, { gabe_is: 'out' }, { exp_who: 'ex', gabe_is: false }] };
}

// ================================================================================ TELLING HIM
/** set, what he says first, what he says when he has thought, his answers to: I am only telling you / I would like you there / her hand puts his on it. */
const TELL = {
  mateo: ['studio', ["Hang on. I'm holding a wall.", 'idle'], "I've put it down. I've put it on my foot. It doesn't matter. Say it again.", "You don't have to ask. You never have to ask me. I was always going to build something.", "Then I'll be there. I'll be early. I'll bring a spirit level.", "It's... that's joinery. That's better than joinery. Who MADE that?"],
  leo: ['cafe', ["Nevertheless. That's the word I'd like to begin with. I don't know what comes after it.", 'surprise'], "Grandmother always said I'd be the last chapter. I've never been so pleased to be interrupted.", "How like you. Another man would be relieved. I find I'm rather put out.", "Then I'll come. In flat shoes. With a pram that I can't afford, and don't you dare stop me.", "Good evening. I'm Leo. I publish magazines. I expect you'll be wanting to cut something."],
  dario: ['bar', ["Is it a B flat? You've got a face like a B flat.", 'laugh'], "I've got a train at six. ...I've always got a train at six. Has anybody ever asked me what happens if I don't get on it?", "That's kinder than I deserve. I'd have liked to deserve it. Give me a minute with that.", "I'll stay till it can hum. Then I'll stay to hear what it hums.", "She went quiet. When I spoke. ...Nobody goes quiet for me. They usually order something."],
  otis: ['studio', ["Hm.", 'camera'], "Dropped the lens. It rolled under the stove. Leave it. It's not important. It was the good one.", "All right. Heard you. Still going to put a chair out.", "Yes. ...That's all. That's the whole answer. Yes.", "Moved. In my hand. I've never been this close to anything that good, and I've got no camera."],
  bruno: ['agency', ["I'LL RING YOU BACK! ...What? WHAT? I've hung up on the MINISTER!", 'surprise'], "I'm going to be somebody's FATHER! I'm not even anybody's MANAGER at the moment! I've got to sit down! I AM sitting down!", "I respect that! I respect it! I'm going to respect it in the CORRIDOR for a minute!", "I'll be there! I'll be QUIET! ...I'll be there!", "It KICKED me! It's got OPINIONS! That's MINE! That's definitely MINE!"],
  maxim: ['airport', ["I came at once. I didn't pack. I've brought some snow, but it's turned.", 'shy'], "I've photographed nine million flakes, and no two of them were the same. And now you tell me somebody's making another one.", "Then I'll only stand nearby. I'm good at that. Snow taught me.", "I can stay until it thaws. In my country that means a very long time.", "Six arms? No. Two. ...Two's better. Two's plenty."],
  kenji: ['airport', ["You rang, and I drove to the airport. Then I noticed I had to get on the plane as well.", 'idle'], "I did this once before, very young, and very badly. My daughter says I improved after ten years.", "I hear you. I'll leave the light on. It's what I do. Somebody always needs it at four.", "Then I'll drive slowly. Everybody says to hurry. Nobody should be hurried towards something like this.", "F sharp. ...I'm sorry. It's a bridge I know. It hums exactly like that."],
  jax: ['airport', ["You said, 'Are you standing up?' I was on a ROOF. I sat down.", 'surprise'], "Okay. So this is falling. I thought I knew falling. There aren't any boxes, are there?", "That's all right. That's fair. I'll just be underneath. In case.", "Yeah. Yes. I've done four storeys. I can do a Tuesday.", "She's doing STUNTS! In THERE! There isn't even any ROOM!"],
  rafael: ['airport', ["I've written a song about it on the plane. Forgive me. It has fourteen verses. The stewardess wept.", 'shy'], "In the ninth verse I'm frightened. I thought I'd better tell you, before you get to the ninth verse.", "Then I'll sing it from the street. It's where I'm at my best.", "I'll come up from under the balcony. I've never known what's on the other side of one.", "It rhymes. I don't know with what. But it rhymes."],
  caio: ['beach', ["I got here, and I went straight to the sea to think. Then I remembered it's YOUR sea.", 'laugh'], "I teach people who can't swim. You know what I tell them? 'You're already floating. You're only cross about it.'", "Okay. I'm around. I'm just going to be around. Like weather, but nice.", "All of it? The nights as well? I'm GOOD at nights! ...I'm not. I'll learn.", "She's paddling! She's paddling out! She's going to take the big one!"],
  theo: ['airport', ["I played the wrong chord for nine hours on the way over. In my head. The man beside me asked me to stop.", 'think'], "Nobody ever listens in that lobby. And all that time you were. And now I'm told there were two of you.", "That's a lovely clean ending. I don't believe it for a second. But I'll play it as written.", "Then I'll need a piano. A small one. With a small stool next to the big one.", "That's a left hand. You can tell. It's keeping time for somebody."],
  wei: ['airport', ["My band says I've lost my heading. In eleven years I've never had one. We only go up and down.", 'laugh'], "We leave at eight, and we come back at eleven, and we never arrive. I think I'd like to arrive somewhere. Just once.", "Then I'll be a boat. They're only ever a little way off, and you can always hear the band.", "Tell me when. I'll tie up. I've got a rope that has never been used.", "She does nine knots. The little one does thirty. It's the same as with us."],
};
for (const [id, [set, [first, how], then, a, b, c]] of Object.entries(TELL)) SCENES7['ev7_tell_' + id] = { set, time: 'evening', beats: [
  ['put', id, 'right', 'idle'], ['enter', 'me', 'mid', 'offL'], ['cam', 'two', id], ['music', 'soft'], ['say', 'me', FAR.includes(id) ? "I said it was good news. I didn't say get on a plane. I'm having a baby, I'm not having it TODAY." : "It's nothing bad. I'm going to have a baby. You'd better have the news from me, before Gus shouts it.", 'shy'], ['wait', 1.4],
  ['say', id, first, how], ['wait', 0.8], ['say', id, then, 'think_down'], ['cam', 'close', 'me'], ['think', "I'd got three ways of saying the next bit. I'd practised them on the kettle."],
  ['choice', [
    { t: "I'm not asking you for anything. I'm only telling you.", fx: { exp_told: 'father', dad_is: 'near', rep: 1 }, beats: [['say', id, a, 'nod']] },
    { t: "I'd like you to be there. I don't know what as, yet.", fx: { exp_told: 'father', dad_is: 'there', ['love_' + id]: 1 }, beats: [['say', id, b, 'shy'], ['do', 'me', 'hug', id], ['fx', 'hearts']] },
    { t: 'Say nothing. Put his hand on it.', fx: { exp_told: 'father', dad_is: 'there', ['love_' + id]: 1, energy: 6 }, beats: [['do', 'me', 'feel', id], ['wait', 1.8], ['say', id, c, 'surprise']] },
  ]], ['set', { ev7: 1 }], ['fx', 'fade'],
] };

// ================================================================================ THE NEW PEOPLE
export const CAST7 = {
  gabe: { n: 'Gabe', role: 'runs the big wheel. Left with it, once.', kind: 'guest', sex: 'm', look: 'thirty-one, sunburnt, brown curls that want cutting, two days of stubble, one crooked front tooth, laughing grey eyes; canvas work jacket, striped jersey', line: 'He means every word he says, and for years he said them from the back of a lorry.' },
  aldous: { n: 'Professor Wren', role: 'a private client. Retired astronomer, fond of round things a long way off.', kind: 'guest', sex: 'm', look: 'seventy-four, long and stooping, a white cloud of hair, half-moon glasses, a mild pink face; midnight-blue velvet jacket, bow tie, a waistcoat with chalk on it', line: 'He has loved the moon for fifty years, and has never once assumed that it noticed.' },
  perpetua: { n: 'Perpetua Vell', role: 'a private client. Sculptor. Forty years, one subject.', kind: 'guest', sex: 'f', look: 'sixty-eight, broad shoulders, cropped iron-grey hair, a hawk nose, strong dusty hands, big amber earrings; black linen smock over wide trousers', line: 'She shouts at marble and whispers to people, and both of them hold still for her.' },
  basil: { n: 'Basil Orme', role: 'a private client. Fourth generation of cradle makers, and the last.', kind: 'guest', sex: 'm', look: 'fifty-two, round and tidy, thinning fair hair combed very flat, kind worried eyes, a soft chin; mustard waistcoat, shirt sleeves, a folding rule in the pocket', line: 'He has made two hundred and twelve beds for people he has never met, and hopes they sleep well.' },
  midge: { n: 'Midge Pell', role: 'midwife. Four thousand and nine babies, two bicycles.', kind: 'guest', sex: 'f', look: 'fifty-eight, small and quick, freckled, a ginger-grey plait pinned up, gap teeth, crow’s feet; navy cardigan, fob watch, bicycle clips', line: 'Nothing has shocked her since 1989, and even then it was only the parking.' },
  delphine: { n: 'Delphine Pomfret', role: 'head of Pomfret Hosiery. Sells tights, and fears time.', kind: 'guest', sex: 'f', look: 'forty-nine, very thin, a pale blonde chignon without one loose hair, narrow lips, beautiful tired eyes; dove-grey suit, a silk scarf, no rings', line: 'She brings a plant when she has come to take something away.' },
};

// ================================================================================ PRIVATE CLIENTS WHO LIKE COMPANY
/** Like CLIENTS in script5.js. close / cold / sway: the three answers. need: when he or she begins to ring. brings: what the engine may add when the evening went well. */
export const CLIENTS7 = {
  aldous: { set: 'mansion', n: 'Professor Wren', pay: 1700, need: when('expecting !baby done:m_debut'), hi: "Do come in. Mind the globes. I've spent fifty years admiring round things from a very great distance. You're the first to come to the house.", hi2: "The gentlemen of my club collect pistols. I've never understood it. What would one DO with a pistol, on a clear night?", look: 'There are forty globes, and every one of them has been turned so that the seaside faces the fire.', ask: "I'd like to ask you something, and I'd like you to say no at once if it's a no. Might I lay a hand on it? Only the one. The clean one. I'd pay double, and I'd be brief. If you'd rather not, we'll say half, and I shall look at you through the opera glasses.", close: "Oh. Oh, there's somebody IN. One spends one's whole life listening for a knock, and it's always been static.", cold: 'Quite right. One admires. One does not land. Half, then, and the good armchair.', swayAsk: "I can't pay for a waltz, Professor. I can only sway.", sway: "So does the moon, my dear. It's called libration. It's the loveliest word I know, and I've never had anybody to use it on. The full fee.", think: 'His hand was shaking. He held it as you hold your hand over a candle: not near, for fear of putting it out.', perk: 'A moon with a name on it.', brings: { rep: 2, fame: 1 } },
  perpetua: { set: 'villa', n: 'Perpetua Vell', pay: 2000, need: when('expecting !baby chapter>=2'), hi: "Stand there. Breathe. NOT the coat. Take off the coat. The coat's lying.", hi2: "The gentlemen come here with cheques, and want a Venus. I tell them Venus never carried anything heavier than an apple.", look: "The garden's full of them. White, enormous, barefoot, chin up. They look like a queue for something wonderful.", ask: "I've got to know the weight. My eyes tell lies, my hands don't. One hand, flat, through the cloth, and you take it off again whenever you please. That's double. Without it I'm guessing, and for a guess I pay half.", close: "THERE. It's lower on the left. It's leaning on something. It's leaning on YOU, you see? Forty years I've been carving that the wrong way round.", cold: "No? Good. The ones who say no have the best spines. Half. Turn round. I'll take the spine.", swayAsk: "Marble doesn't move. I do. Put a record on.", sway: "I've never carved that. How would one carve that? ...Wait. Again. Slower. Oh, damn you. Full price, and a new block.", think: 'She smelled of dust and oranges. She shut her eyes, the way Mum does when she is feeling for a seam.', perk: 'A block of marble with somebody inside it.', brings: { mag: 1, fame: 2 } },
  basil: { set: 'penthouse', n: 'Basil Orme', pay: 2300, need: when('expecting !baby chapter>=3'), hi: "I've had the lift slowed down. I hope that wasn't forward. And there are eleven cushions. I didn't know which sort you'd be.", hi2: "Great-grandfather made cradles for two kings and a bishop. Nobody's ever told me why the bishop.", look: 'Everything in his flat has round corners. Somebody has even sanded the piano.', ask: "It's a very odd thing to ask. I make them, you see, and I've never... Would you allow me a hand? Where it sleeps? I'd pay twice over. I'd quite understand if not. Then it's half, and I'll make the tea.", close: "It turned over. It turned OVER, in there, in the dark, like anybody would. ...I've been making them four centimetres too narrow.", cold: "Of course. Of course. Quite right. I'd only have cried. Half. I'll still make the tea.", swayAsk: "You've rocked two hundred and twelve cradles, Basil. Has anybody ever rocked you?", sway: "...No. I don't believe it ever came up. Goodness. It's all in the ankles, isn't it? The whole fee. I'd got the ankles completely wrong.", think: 'He had taken off his watch first, and warmed his hand on the teapot. I thought that was one of the nicest things anybody had ever done.', perk: 'Two hundred and twelve cradles, and where they go.', brings: { charm: 1, rep: 1 } },
};
for (const [id, c] of Object.entries(CLIENTS7)) SCENES7['pc7_' + id] = { set: c.set, time: 'night', beats: [
  ['put', id, 'right', 'idle'], ['enter', 'me', 'mid', 'offL'], ['cam', 'wide'], ['music', 'soft'], ['say', id, c.hi], ['think', c.look], ['say', id, c.hi2, 'talk'], ['do', 'me', 'cradle'], ['cam', 'two', id], ['say', id, c.ask, 'shy'],
  ['cam', 'close', 'me'], ['think', "It stops when I say so, and anything later is another question. That's understood, at this end of the business. It's my belly. I'm only the landlady, but I've got the key."],
  ['choice', [
    { t: 'One hand. Here. Double.', fx: { pv: 'close', charm: 1, heat: 3 }, beats: [['do', 'me', 'feel', id], ['cam', 'orbit', 'me'], ['wait', 2], ['say', id, c.close, 'surprise'], ['say','me','Mmm… gently. I like hearing you say that.'], ['think', c.think]] },
    { t: 'You may look. Half.', fx: { pv: 'cold', rep: 2 }, beats: [['do', 'me', 'proud'], ['say', id, c.cold, 'nod']] },
    { t: c.swayAsk, fx: { pv: 'sway', fame: 1 }, beats: [['do', 'me', 'slow_dance', id], ['fx', 'spotlight'], ['wait', 2.2], ['say', id, c.sway, 'laugh']] },
    { t: 'No hands. But the two of us know what that pole is for.', fx: { pv: 'pole', fame: 1 }, beats: [['do', 'me', 'flirt'], ['fx', 'spotlight'], ['say', id, 'Both of you? On THAT? ...I shall hold my breath. The full fee, naturally.', 'surprise']] },
  ]],
] };

// ================================================================================ WHAT HAPPENS WHEN
const LN = (base, l) => l.map(([scene, need, gap = 1]) => ({ scene, need: when(`${need} ${base}`), gap })), J = (s) => facts(s);
const FIRST = 'bump_career=first expecting !baby', SECOND = 'bump_career=second expecting !baby', ANY = 'expecting !baby', FREE_ = '!exp_who !expecting !expecting_unknown !baby';
/** One list for each career, in order, and one for everything that can happen to anybody who is expecting. gap: days since the last of the same list. */
export const LINES7 = {
  one: [
    ...LN(FREE_, [['one_gabe', 'done:m_firststeps chapter<=2 !met_gabe', 0]]),
    ...LN('!expecting !baby', [['one_test', 'one_night one7>=1 exp_who=ex chapter>=2', 4]]),
    ...LN(FIRST, [['one_midge', 'one7>=2', 1], ['one_mum', 'one7>=3', 1], ['one_gus', 'one7>=4', 1], ['one_paz', 'one7>=4 paz_here !paz_gone !paz_war', 1], ['one_cass', 'one7>=5', 1], ['one_job', 'one7>=6', 2], ['one_gabe2', 'one7>=7', 1], ['one_drop', 'one7>=8', 1],
      ['one_want', 'one7>=9', 2], ['one_gabe3', 'one7>=10', 2], ['one_ottilie', 'one7>=11 done:m_atelier1', 1], ['one_imani', 'one7>=12', 1], ['one_name', 'one7>=13 chapter>=4', 1], ['one_show', 'one7>=14 chapter>=4', 2], ['one_door', 'one7>=15 chapter>=5', 1]]),
  ],
  two: [
    ...LN(FREE_, [['two7_open', 'chapter>=3 cas_met !cas_done !two7_shut', 0]]),
    ...LN('!expecting !baby !two7_shut', [['two7_morning', 'two7>=1 exp_who', 1], ['two7_test', 'two7>=2 exp_who', 4]]),
    ...LN(SECOND, [['two7_count', 'two7>=3', 1], ['two7_father', 'two7>=4', 1], ['two7_offer', 'two7>=5', 1], ['two7_gifts', 'two7>=6', 1], ['two7_lie', 'two7>=7', 2], ['two7_table', 'two7>=8 !two7_how', 1], ['two7_found', 'two7>=9', 1],
      ['two7_alone', 'two7>=10', 1], ['two7_him', 'two7>=11', 1], ['two7_women', 'two7>=12', 2], ['two7_house', 'two7>=13 chapter>=4', 2], ['two7_door', 'two7>=14 chapter>=5', 1]]),
  ],
  day: [
    ...LN(ANY, [
      ...MEN.map((id) => ['ev7_tell_' + id, `bump_career=event exp_who=${id}`, 1]), ['ev7_ex_tell', 'bump_career=event exp_who=ex', 1], ['ev7_nobody', 'bump_career=event exp_who=unknown', 1],
      ['low7_runway', 'done:m_debut chapter>=2', 2], ['ev7_mum', 'bump_career=event', 1], ['day7_pickle', 'chapter>=2', 2], ['ev7_friends', 'bump_career=event !betrayed_lola', 1], ['ev7_cass', 'bump_career=event done:m_debut', 1],
      ['day7_tram', 'chapter>=2', 2], ['low7_cancel', 'done:m_debut', 2], ['day7_kick', '', 2], ['day7_shoes', '!betrayed_lola', 2], ['day7_knit', 'chapter>=2 friend_vesna>=1', 2], ['low7_photo', 'chapter>=3', 2], ['day7_mum', '', 2], ['ev7_names', 'chapter>=2 !betrayed_lola', 2],
      ['low7_faint', 'chapter>=2', 2], ['day7_lexi', 'done:m_swoonly', 2], ['day7_crib', 'paz_here !paz_gone !paz_war', 2], ['low7_rival', 'cas_met !cas_done exp_who=!cassian', 2], ['day7_yuna', 'chapter>=2', 2], ['day7_breath', 'chapter>=2', 2], ['day7_bath', 'chapter>=2', 2],
    ]),
  ],
};
LINES7.two[0].need.chapter = [3, 4];

/** The event: offered again and again, until she says "Two lines" once. chance: for each half day in which nothing else happens. again: days before the same scene may come back. */
const LOVED = MEN.map(his), EV = (scene, need, chance, more) => ({ scene, need: { ...when(`${need} ${FREE_}`), ...more }, chance, again: 9 });
export const EVENTS7 = [
  EV('ev7_lover', 'chapter>=1', 0.14, { any: LOVED }), EV('ev7_lover', 'chapter>=3', 0.22, { any: LOVED }), EV('ev7_lover', 'chapter>=5', 0.35, { any: LOVED }),
  EV('ev7_ex', 'chapter>=1 done:m_firststeps met_gabe', 0.1), EV('ev7_ex', 'chapter>=3', 0.14), EV('ev7_ex', 'chapter>=5', 0.2),
  EV('ev7_party', 'chapter>=1 done:m_debut', 0.08), EV('ev7_party', 'chapter>=3', 0.14), EV('ev7_party', 'chapter>=5', 0.2),
];

// ================================================================================ WORK
const EXP = (s = '') => when(`expecting !baby ${s}`);
/** Work that nobody else in town can do. It pays accordingly. */
export const MISSIONS7 = [
  { id: 'b7_sway', ch: 1, n: 'The Slow Night', by: 'gus', type: 'dance', brief: 'Gus has thrown out the fast records. Nobody is to spill, nobody is to hurry, and there is a stool.', need: EXP(), goal: { set: 'bar', steps: 'dance_sway', moves: 8, score: 42 }, reward: J('cash=240 charm=1 energy=-8'), opt: 1, gig: 1 },
  { id: 'b7_prams', ch: 2, n: 'Wheels, and Nerve', by: 'rosa', type: 'show', brief: 'Nine prams, one ramp, no brakes. The house wants somebody who looks as if she meant it.', need: EXP(), goal: { venue: 1, rivals: 1, stars: 2 }, reward: J('cash=560 fame=1 energy=-12'), opt: 1, gig: 1 },
  { id: 'b7_milk', ch: 2, n: 'The Milk Board Regrets Nothing', by: 'otis', type: 'shoot', brief: 'They have photographed cows for thirty years. The cows have asked for a break.', need: EXP(), goal: { shots: 4, brief: ['upper', 'chair', 'fashion'], score: 46 }, reward: J('cash=480 mag=1 energy=-9'), opt: 1, gig: 1 },
  { id: 'b7_breathe', ch: 2, n: 'Breathe, Ducky', by: 'midge', type: 'class', brief: 'Midge shows the pose, you hold it, eleven women on mats copy you. One of them is Bruno.', need: EXP('chapter>=2'), goal: { teach: 'fashion', combo: 3 }, reward: J('cash=200 skill=1 rep=1 energy=6'), opt: 1, gig: 1 },
  { id: 'b7_lullaby', ch: 2, n: 'The Microwave Book, Live', by: 'yuna', type: 'live', brief: 'Yuna reads the instructions, you do the faces. Three hundred thousand people are asleep by page four.', need: EXP(), goal: { seconds: 35, hearts: 14 }, reward: J('cash=320 inf=2 energy=-6'), opt: 1, gig: 1 },
  { id: 'b7_boots', ch: 2, n: 'A Woman Who Has Sat Down', by: 'rosa', type: 'shoot', brief: 'Abel’s Boots. Sixty years of posters, and this is the first one with a chair in it.', need: EXP('bump_career=first one7>=10'), goal: { shots: 5, brief: ['chair', 'glamour', 'upper'], score: 50 }, reward: J('cash=1100 fame=2 brands=1 energy=-12'), opt: 1 },
  { id: 'b7_marble', ch: 2, n: 'Hold Still for Marble', by: 'perpetua', type: 'class', brief: 'Perpetua Vell does not say "again". She says "NO". It means the same.', need: EXP('pat_perpetua'), goal: { teach: 'glamour', combo: 4 }, reward: J('cash=900 mag=1 skill=1 energy=-12'), opt: 1 },
  { id: 'b7_moon', ch: 2, n: 'A Calendar of Full Moons', by: 'aldous', type: 'shoot', brief: 'Twelve months, one moon each, for the Observatory roof. The Professor has ironed the sky.', need: EXP('pat_aldous'), goal: { shots: 5, brief: ['back', 'glamour', 'upper'], score: 52 }, reward: J('cash=1000 mag=2 rep=1 energy=-12'), opt: 1 },
  { id: 'b7_cradle', ch: 3, n: 'Two Hundred and Twelve', by: 'basil', type: 'shoot', brief: 'A warehouse, a window at the far end, and a cradle in every square of the light.', need: EXP('pat_basil'), goal: { shots: 5, brief: ['fashion', 'chair', 'glamour'], score: 52 }, reward: J('cash=1200 mag=1 fame=2 energy=-12'), opt: 1 },
  { id: 'b7_letout', ch: 4, n: 'LET OUT, First Showing', by: 'ottilie', type: 'show', brief: 'Your own coats, your own thread, a shoe warehouse and eighty folding chairs.', need: EXP('bump_career=first one_label'), goal: { venue: 2, rivals: 0, stars: 3 }, reward: J('cash=1900 run=2 fame=3 brands=1 energy=-16'), opt: 1 },
  { id: 'b7_discreet', ch: 3, n: 'A House That Asks No Questions', by: 'leo', type: 'shoot', brief: 'Pearls, a high collar, and a client who has heard everything. That is why they rang.', need: EXP('bump_career=second two7>=5'), goal: { shots: 5, brief: ['glamour', 'upper', 'back'], score: 54 }, reward: J('cash=1500 mag=2 whisper=1 heat=6 energy=-12'), opt: 1 },
  { id: 'b7_charity', ch: 4, n: 'Everybody Will Be There', by: 'leo', type: 'dance', brief: 'The Founders’ Ball. Everybody who knows is coming, and so is everybody who does not. Sway.', need: EXP('bump_career=second two7>=10'), goal: { set: 'mansion', steps: 'dance_sway', moves: 12, score: 54 }, reward: J('cash=1700 fame=4 charm=1 energy=-14'), opt: 1 },
];

// ================================================================================ WHEN THE JOB GOES WRONG, FOR TWO
const BOTH = when('expecting !baby');
/** The format of MISHAPS in script4.js, with one more field on top: need. */
export const MISHAPS7 = [
  { id: 'b7_nausea', need: BOTH, type: ['show'], say: 'Halfway down, and somebody in row one has opened a tin of sardines.', pose: 'queasy', ways: [
    { t: 'A hand to the mouth, as if it were a secret', d: 'Turn it into a gesture', sum: 7, need: { charm: '>=4' }, no: 'It looked exactly like what it was.', yes: 'By Friday the whole of row two was holding its mouth like that.', fx: { fame: 1 }, off: -3 },
    { t: 'Walk faster. A great deal faster.', d: 'Straight to the bucket', sum: 1, e: -6, yes: 'It was the quickest finale in the history of the house. They put it down to nerve.' },
    { t: "'Would you mind? I'm two people, and one of us hates fish.'", d: 'Honest, and loud', sum: 3, yes: 'The sardines were passed along the row, and out. There was applause for the sardines.', fx: { rep: 2 } }] },
  { id: 'b7_dizzy', need: BOTH, type: ['show', 'shoot'], say: 'The lamps are hot. The floor is a long way down. It has started to look comfortable.', pose: 'dizzy', ways: [
    { t: 'Sit. On the edge of the set. Like a queen.', d: 'Nobody told her she could', sum: 5, yes: 'It became the picture. Everybody claims to have thought of it.', fx: { charm: 1 } },
    { t: 'Stop. Water. Five minutes.', d: 'Costs the client money. Costs her nothing.', sum: -2, e: 10, yes: 'Nobody died. The lamps were glad of it, too.', fx: { rep: 2 } },
    { t: 'Lean on a fern and breathe', d: 'In for four, out for eight', sum: 2, e: -4, yes: 'The fern held. It is said to be proud of itself.' }] },
  { id: 'b7_zip', need: BOTH, type: ['show', 'shoot'], say: 'The zip has given up. It fitted on Tuesday. It is not Tuesday.', pose: 'backache', ways: [
    { t: 'Red thread. Mum’s stitch. Ninety seconds.', d: 'Needs a practised hand', sum: 9, need: { skill: '>=4' }, no: 'She sewed the dress to the curtain.', yes: 'Let out by four centimetres. It hangs better than it did before.', fx: { rep: 1 }, off: -3 },
    { t: 'Wear it back to front', d: 'The gap becomes a neckline', sum: 4, yes: 'The designer went pale, and then went and rang his lawyer to protect the idea.', fx: { fame: 1 } },
    { t: 'A safety pin and a large bouquet', d: 'Tried and tested', sum: 1, yes: 'Nobody noticed the pin. Everybody noticed the bouquet. It was a leek.' }] },
  { id: 'b7_kick', need: BOTH, type: ['shoot'], say: 'The shutter is open, nobody is to move, and somebody in there has just scored a goal.', pose: 'kick', ways: [
    { t: 'Laugh. Leave it in.', d: 'It is a real one', sum: 7, yes: 'It was the only frame all day in which nobody was posing.', fx: { mag: 1 } },
    { t: "'She's asking who's holding the lamp'", d: 'Everybody gets introduced', sum: 3, yes: 'The lamp man blushed. It gave a lovely warm light on the left.', fx: { charm: 1 } },
    { t: 'Hold still. Hold BOTH of us still.', d: 'Only half of that is up to her', sum: 1, e: -5, yes: 'One of the two of them managed it.', fx: { rep: 1 } }] },
  { id: 'b7_asleep', need: BOTH, type: ['shoot'], say: 'They went to change the film. When they came back, she was asleep. Standing up.', pose: 'yawn', ways: [
    { t: 'Go on sleeping', d: 'It is a mattress firm, after all', sum: 6, yes: 'It was not a mattress firm. It is now.', fx: { fame: 1 } },
    { t: "'I was in the pose. I was very, very in the pose.'", d: 'With conviction', sum: 3, yes: 'They believed her. Two of them wrote it down.', fx: { charm: 1 } },
    { t: 'Twenty minutes on the coats', d: 'And a biscuit to follow', sum: 0, e: 14, yes: 'Somebody had put a coat over her. Nobody ever owned up to it.' }] },
  { id: 'b7_craving', need: BOTH, type: ['live'], say: 'Two hundred thousand people are watching, and she would sell all of them for a gherkin.', pose: 'snack', ways: [
    { t: 'Eat it. On camera. Straight from the jar.', d: 'With peanut butter', sum: 7, yes: 'By midnight there was not a gherkin left on the whole coast.', fx: { inf: 1 } },
    { t: 'Ask them what theirs was', d: 'Four thousand answers', sum: 5, yes: 'Chalk. Soap. A very particular brick. It was the nicest evening anybody had had on there for years.', fx: { inf: 1, charm: 1 } },
    { t: 'Be strong', d: 'And think of the gherkin', sum: 0, e: -4, yes: 'She was strong. She was so visibly strong that somebody sent an ambulance.' }] },
  { id: 'b7_feet', need: BOTH, type: ['show'], say: 'The shoes will not go on. They have been spoken to.', pose: 'think_down', ways: [
    { t: 'Barefoot', d: 'Chin up, as if it were the plan', sum: 5, yes: 'Three critics called it "earthed". One called it "Tuesday".', fx: { charm: 1 } },
    { t: 'Swap with the sound man', d: 'Size eleven, brown, honest', sum: 3, yes: 'He did the rest of the show in gold heels. He has never asked for them to be taken back off.', fx: { rep: 1 } },
    { t: 'Butter', d: 'Do not ask', sum: 2, e: -6, yes: 'They went on. The front row could smell toast.' }] },
  { id: 'b7_bladder', need: BOTH, type: ['show', 'shoot', 'live'], say: 'She needs to go. She went ten minutes ago. That was somebody else’s ten minutes.', pose: 'surprise', ways: [
    { t: "'Talk among yourselves.'", d: 'And run', sum: 3, yes: 'When she came back, they were all still talking among themselves. Two of them are engaged.', fx: { charm: 1 } },
    { t: 'Finish first. Think about deserts.', d: 'Costs strength', sum: 5, e: -10, yes: 'There was a look in her eyes that critics have called "urgent". It was.', fx: { fame: 1 } },
    { t: 'Take the camera with her as far as the door', d: 'A very short documentary', sum: 2, yes: 'The door has had more letters than she has.', fx: { rep: 1 } }] },
  { id: 'b7_rowone', need: BOTH, type: ['show', 'shoot'], say: 'A lady she has never seen before has put a hand on the belly without asking.', pose: 'surprise', ways: [
    { t: 'Put a hand on hers. Same place. Same face.', d: 'It teaches quickly', sum: 6, yes: 'The lady took her hand away. Then she laughed. Then she apologised, in that order.', fx: { charm: 1 } },
    { t: "'That's a museum, madam. There's a rope.'", d: 'Dry', sum: 4, yes: 'Somebody really did fetch a rope. It stayed up all evening.', fx: { rep: 2 } },
    { t: 'Step back. Say no. Go on.', d: 'It is a whole sentence', sum: 2, e: 4, yes: 'Nobody argued with it. Nobody ever does, when you leave it at that.', fx: { rep: 1 } }] },
];

// ================================================================================ TWO MORE WAYS FOR IT TO END
export const ENDINGS7 = [
  { id: 'one', n: 'Let Out', scene: 'end_one', need: { fin: 'one', bump_career: 'first' }, hint: 'A man comes back with an umbrella. Then a dress wants four more centimetres, and so do you.' },
  { id: 'two7', n: 'An Unlikely Household', scene: 'end_two7', need: { fin: 'two7', bump_career: 'second' }, hint: 'On the terrace there is a man who belongs to somebody else. Count the weeks. Somebody will.' },
];
/** The new doors in the last scene of the story. Only one of them is ever open. */
export const LAST_DOOR7 = [
  { t: 'The small door. LET OUT, with a bench in the window.', if: when(FIRST), fx: { fin: 'one' }, beats: [['do', 'me', 'cradle'], ['say', 'mum', 'There. I knew it had another four centimetres in it.', 'cry'], ['think', "They've kept the big door open for me. I'm going to need both my hands."]] },
  { t: "The door with two bells. We've both got a key.", if: when(`${SECOND} two7_end=house`), fx: { fin: 'two7' }, beats: [['do', 'me', 'belly'], ['say', 'rosa', "And who opens it, when it rings?", 'think'], ['say', 'me', 'Whoever has slept.', 'laugh']] },
  { t: "My own door. Whoever's angry with me may knock.", if: when(`${SECOND} two7_end=!house`), fx: { fin: 'two7' }, beats: [['do', 'me', 'belly'], ['say', 'mum', 'Leave it on the latch, love. They come when nobody is looking.', 'nod']] },
];
export const EPILOGUE7 = [
  { scene: 'epi7_clients', no: [], first: 1, need: { pat_aldous: true, pat_perpetua: true, pat_basil: true } },
  { scene: 'epi7_gabe', no: ['one'], need: { exp_who: 'ex', expecting: true, any: [{ gabe_is: 'in' }, { gabe_is: 'trial' }, { gabe_is: 'out' }] } },
];
/** After every ending that was there before: 'bump_' + its id, when she is expecting. */
export const BUMPS7 = ['home', 'run', 'mag', 'inf', 'house', 'sisters', 'paz'];

/** For the map of the story. */
export const FORKS7 = [
  { ch: 1, k: 'bump_career', n: 'Two at once', o: { first: 'The man with the wheel', second: 'Somebody else’s somebody', event: 'It simply happened' } },
  { ch: 2, k: 'one_clause', n: 'Clause twenty-two', o: { struck: 'An act of nature', paid: 'One and three quarters', coat: 'A very large coat' } },
  { ch: 3, k: 'gabe_is', n: 'The umbrella', o: { in: 'Come in', trial: 'Thursdays', out: 'You may write' } },
  { ch: 3, k: 'exp_who', n: 'Whose evening it was', o: { ex: 'The wheel', nico: 'Her sister’s', cassian: 'Her boss’s', unknown: 'A fox’s' } },
  { ch: 4, k: 'two7_how', n: 'How she heard', o: { told: 'From her', found: 'From a drawer' } },
  { ch: 4, k: 'two7_took', n: 'What she took', o: { flat: 'The keys', money: 'One crane a month', quiet: 'Five thousand for a word', nothing: 'Sundays' } },
  { ch: 5, k: 'two7_end', n: 'The two of them', o: { house: 'One kettle', truce: 'A very good nod', cold: 'A window across the water' } },
];
/** Conditions to add to scenes that were there before, so that nothing is told twice: { scene: need }. */
export const NEED7 = {
  exp_mum: when('!bump_career'), exp_cassandra: when('exp_who=!cassian'), exp_job: when('!one_dropped'), nico_gift: when('!nico_done'),
  sign_coffee: when('!bump_career'), sign_zip: when('!bump_career'), sign_pickle: when('!bump_career'), sign_nap: when('!bump_career'), who_test: when('!bump_career !expecting'),
};

// ================================================================================ FOR THE PAGE THAT EXPLAINS IT
export const PERKS7 = [
  { t: 'Clients with better manners', d: 'A professor, a sculptor and a cradle maker ring up. They ask first, they pay well, and they ring on top of everybody else.' },
  { t: 'Work nobody else can do', d: 'Prams, milk, marble and full moons. It pays better, and costs less strength.' },
  { t: 'Swaying', d: 'A dance of her own. Slow, short, and the whole room breathes with it.' },
  { t: 'Seats', d: 'On trams, at parties, in contracts. People get up. Some of them fall on a priest.' },
  { t: 'Honest friends', d: 'They come round at four in the morning with nine tins of peaches, and they tell her things.' },
  { t: 'Spare cloth', d: 'Every ending can be reached for two. Two more endings can only be reached that way.' },
];
export const COSTS7 = [
  { t: 'Nausea', d: 'It has an excellent sense of timing. It prefers finales.' },
  { t: 'Dizzy under the lamps', d: 'Now and then the floor looks comfortable. Sitting down in time costs points and saves the evening.' },
  { t: 'Zips, shoes and Tuesday', d: 'What fitted last week does not. Bring red thread.' },
  { t: 'Houses that stop ringing', d: 'Some brands go in a flatter direction. They send a plant.' },
  { t: 'Everything weighs more', d: 'Every door is still open. Jobs ask for more points and take more strength, a little more each week.' },
  { t: 'The clinic and the bar', d: 'Dr. Quist will do it, sighing: twice the rest, and people talk. Gus has laid in ginger beer.' },
  { t: 'People who can count', d: 'If the father belongs to somebody else, somebody will do the sum.' },
];
