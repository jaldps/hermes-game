// Book six, the world: seven cities, each with somebody to work for, somebody to beat, somebody to miss, and one thing that only that city has.
// Moscow toasts, Tokyo's sticker booth, a film in Los Angeles, a wish in Mexico, Carnival in Rio, a board over the Avenue in New York, a dress in Shanghai that fits nobody else.
// Everybody is a grown-up. Nobody falls in love while drunk: they ask her again in the morning.
import { scenes, when, facts } from './write.js';

export const SCENES6 = scenes(String.raw`
## mo_land moscow evening
@right irina crossed
@backL katya proud
>mid me offL
#wide
%soft
irina: You are the harbour girl. You are blue. It is only eighteen below. This is the warm week.
me: I can't feel my face.
irina: Good. The face should not be felt. It should be seen. [nod]
irina: In Russia nothing begins without a toast. To the work, to the cold, to the ones who are late. Three small glasses. [cheers]
? Drink all three | vodka=3 charm=1 friend_irina=1
  *me cheers
  /1
  (The first one was a surprise. The second one was an explanation. The third one was a friend.)
  irina: She stands! Straight! Katya, look, she stands! [laugh]
? One. For the ones who are late. | vodka=1 rep=1 friend_irina=1
  *me cheers
  irina: The careful one. I had a careful husband. He is alive. [nod]
? Tea, please {!expecting} | friend_irina=1 mo_tea
  irina: Tea is also a toast. It is only a longer one. [shrug]
? Tea. I'm carrying somebody who's underage. {expecting} | friend_irina=2 mo_tea
  irina: Tea! For two! And a chair! And a stove! KATYA, THE STOVE! [surprise]
#close katya
katya: I am the face of the Winter House. Four winters. You are a postcard. [crossed]
+in_moscow

## mo_katya backstage day
@right katya crossed
@left irina write
>mid me offL
#wide
%tense
-- Somebody had put her shoes out on the windowsill overnight. They were full of ice.
katya: Oh no. You must keep them inside. Everybody knows this. [shrug]
{vodka>=3}
(The floor is moving. No. I'm moving. The floor's being very polite about it.)
? Put them on. Ice and all. Walk. | rep=2 vodka=-2 mo_ice friend_irina=1
  *me proud
  /1.2
  irina: She is SOBER now. [surprise]
? Offer her a drink out of the left one | charm=2 friend_katya=1
  *me cheers
  katya: ...That is disgusting. That is the most Russian thing anybody has done this year. [laugh]
{else}
? Put them on. Ice and all. Walk. | rep=3 mo_ice friend_irina=1
  *me proud
  /1.2
  irina: No sound. She made no sound. [think]
? Walk barefoot | charm=1 rep=1 friend_irina=1
  irina: In the snow collection. With no shoes. It is so stupid that it is an idea. Write that down! [point]
{/}
? Tell Irina who did it | friend_katya=-1 friend_irina=-1
  irina: I know who did it. She did it to the last one, too. The last one went home. I was waiting to see what YOU do.
+mo_shoes

## mo_anya bar night
@right anya laugh
>mid me offL
#two anya
%bar
anya: Welcome to the Blue Samovar. There are rules. Never put an empty bottle on the table. Always eat something. Look into the eyes. Never drink to nothing.
? "To the bartender." | vodka=2 love_anya=1
  *me cheers
  anya: Now you have to eat a cucumber. I didn't make the rules. My grandmother did, and she's ninety-four, and she's in the kitchen. [laugh]
? "To my feet. They've been very brave." | vodka=1 friend_anya=1
  *anya laugh
? Kvass. Show me the rest without the vodka. | friend_anya=2 energy=6
  anya: Ah, a clever one. She'll remember tonight. You'll be the only one who does.
anya: The secret is this. The vodka isn't for getting drunk. It's for saying the one true thing you'd never say. Then you get one more, to forget that you've said it.
? "I'm frightened all the time." | friend_anya=2 rep=1
  /1.2
  anya: Everybody at this bar is. You're the first who said it before midnight. [hold_hands]
? "I miss my mum." | friend_anya=2 friend_mum=1
  anya: Call her! It's four in the morning there! She'll be delighted! She'll be FURIOUS! [laugh]
? "I like your arms." {vodka<3} | love_anya=1
  *anya shy
  anya: That's from the barrels. Say it again tomorrow, by daylight. [flirt]
+mo_bar

## mo_vera clinic day
@right vera think
>mid me offL
#two vera
%soft
vera: Irina sends me everybody. The House cuts one silhouette. Waist of a wasp, hips of a cello. I can give you both by Thursday.
vera: I say this quietly. I have said it to nine hundred women. Six hundred went away happy. The other three hundred had come for somebody else. For whom have you come?
? For me. And for the double fee. Both. | vera_ok charm=1
  vera: An honest order of things. The price is on the wall. [nod]
? For Irina | own_shape rep=1
  vera: Then Irina can have it done. [shrug]
? I only wanted to get warm | friend_vera=2 own_shape energy=8
  *vera laugh
  vera: Sit. There is soup. That is my best operation.

## mo_maxim moscow morning
@right maxim camera
>mid me offL
#two maxim
%soft
maxim: Don't move. There's a flake on your eyelash. It's got six arms. They've all got six arms, and I check every time. [camera]
!flash
maxim: I photograph snow. It's very easy to work with. It never asks how it looked.
? How did I look? | love_maxim=1
  maxim: Like the reason it came down. [shy]
? Six arms? Show me. | love_maxim=1 friend_maxim=1
  *me whisper maxim
  /1
  (There were six. I counted twice, so that I could stay.)
? You need to get out more, Maxim | friend_maxim=1
  maxim: I'm out. This IS out. It's all out. [laugh]
{vodka>=3}
(I nearly kissed him. He took a step back and put his scarf round me.)
maxim: Tomorrow. When you can say "Vladivostok". I want you to know that it was you.
{/}
+mo_max

## mo_truth backstage night
@seatA katya sit_sad
>mid me offL
#two katya
%sad
katya: Close the door. You didn't see this. My knee is finished. Two winters already. I put on ice, I drink two glasses, I walk. [think_down]
katya: You thought the ice was for YOU? It was my ice. You took my windowsill.
(Oh.)
katya: If Irina knows, I'm in my village by Sunday. My mother has told eleven people that I'm the face of Russia. [cry]
? Keep it. Walk on her bad side so she can lean. | friend_katya=4 mo_choice=lean rep=2
  *me hold_hands katya
  katya: Why would you do that?
  me: Somebody'll have to do it for me. I'm paying in. [shrug]
? Tell Irina. She has to stop before it breaks. | friend_katya=-1 mo_choice=told rep=1
  katya: You'll be sorry. I'd be sorry. I'd still do it, too. I hate that. [cry]
? Say nothing. Learn her walk. | mo_choice=took run=2 friend_katya=-2
  (I looked at the way she put her foot down. Like a full stop. I took it home with me.)
+mo_truth

## mo_end moscow night
@right irina proud
@left katya idle
>mid me offL
#wide
%triumph
!confetti
{mo_choice=lean}
irina: I am old, not blind. Two women walked down my stairs like one animal with four legs. I have never seen that. Do it again next winter. Both. [applaud]
katya: She carried me. I weigh nothing, but still. [shy]
+friend_irina=1 fame=2 cash=900
{else}
{mo_choice=told}
irina: Katya will teach. She shouted at me for an hour, then she asked how much. She will be a terror. [nod]
katya: I've made four of them cry already. It's lovely. [laugh]
+friend_katya=2 fame=1 rep=2
{else}
irina: She walks like Katya. Exactly like Katya. [think]
katya: Yes. She does. Congratulations. It hurts on the left, you'll see. [crossed]
+run=2 fame=3 rep=-2
{/}
{/}
irina: The last toast. "Na pososhok". To the walking stick. For the road. [cheers]
? Drink it. Look her in the eyes. | vodka=1 friend_irina=1
  *me cheers
? Pour it into the snow, for the late ones | rep=2 friend_irina=2
  /1
  irina: ...Who taught you that?
  me: Nobody. I was only thinking of who isn't here.
? Hug the most frightening woman in Russia | friend_irina=3
  *me hug irina
  irina: What is this? What is she doing? ...Leave it. It is warm.
+done_moscow
!fade

## mo_paz moscow evening
@left paz laugh
@right viktor cheers
>mid me offL
#wide
%bar
paz: I've been here for two hours and I've got a hat, a nickname and a DOG. [laugh]
viktor: Pazushka! She drinks like a sailor!
paz: I WAS a sailor. I folded the towels. [proud]
? Water. Now. Both of you. | friend_paz=1 vodka=-2
  paz: She's always like this. She used to cut my GRAPES.
? One toast. To Mum. | friend_paz=2 vodka=1
  *me cheers
  *paz cheers
  paz: To the only woman who could make this place take its coat off.
? Can I pat the dog? | friend_paz=2 energy=6
  -- He was called General. He slept on their feet until morning.

## mo_party bar night
@right anya cheers
@left viktor laugh
@backR katya drink
>mid me offL
#wide
%bar
viktor: A TOAST! To women who come from the sea! [cheers]
? Drink. Sing. Get up on the table. | vodka=3 charm=1 fame=1 heat=4
  *me dance_bar
  /3
  -- She sang a song in Russian. She didn't know any Russian. Eleven people cried at the second verse.
? One glass, then dance with the grandmother | vodka=1 rep=1 energy=4
  *me laugh
  anya: She's ninety-four! She'll wear you OUT! [laugh]
? Hold the glass. Watch. Listen. | friend_katya=1 rep=2
  katya: You didn't drink that. I saw it. It went into the palm tree.
  me: Did the palm tree say anything?
  katya: It's singing. [laugh]
!fade

## to_land tokyo night
@right rei crossed
>mid me offL
#wide
%club
rei: You are one centimetre too far to the left. [point]
*me surprise
rei: Better.
#two rei
rei: I am Kanda. I make four garments a year. Three of them I burn. In my house nobody poses. You stand. The cloth decides. [talk]
? Stand. Don't say a word. | friend_rei=2 rep=1
  /2.4
  rei: ...Most people last nine seconds. [nod]
? Why do you burn them? | friend_rei=1
  rei: Because they were almost right. "Almost" is a very bad smell in a small room.
? I'm not good at standing still | charm=1
  rei: No. I can see that. It will be interesting. Like a cat in a tea house.
+in_tokyo

## to_miyu tokyo night
@right miyu wave
@backR kenji idle
>mid me offL
#wide
%club
miyu: Hiiii! I'm Miyu! Number one for nine weeks! I love you! I love everybody! Buy the handkerchief! [wave]
-- Two hundred people waved two hundred little lamps. Then a man said a number, and they were gone.
#two miyu
miyu: ...Is he gone? Have they gone? [think_down]
miyu: I've smiled for eleven hours. I can't put it down. Look. It's stuck. [laugh]
? Hold her cheeks. Gently. "Down." | friend_miyu=2
  /1
  miyu: Oh. Oh, that's nice. That's my face. I'd forgotten it was heavy. [shy]
? When did you last eat something with your hands? | friend_miyu=2 to_crepe
  miyu: Contract. Page four. No crêpes in public.
  me: This isn't public. This is behind a vending machine.
  *miyu laugh
? I'm after your number, you know | fame=1 charm=1
  miyu: Take it! TAKE it! ...No. Don't. I don't know who I'd be on Monday. [think]
+to_met

## to_sora tokyo night
@right sora crossed
>mid me offL
#two sora
%club
sora: You're standing on my screwdriver.
me: Sorry. Is it broken, the machine?
sora: It's never broken. It's sulking. You have to ask what it did last. Then you know. [explain]
? What did YOU do last? | love_sora=1
  /1
  sora: ...Had dinner. By myself. With the manual. [shy]
? Bet you I can beat you at the one with the fish | friend_sora=1 charm=1
  -- She couldn't. She lost eleven fish. It was the first time all week that nobody had looked at how she was standing.
  sora: You've got no technique at all. Come again tomorrow. [laugh]
? Fix me. I've been sulking since the airport. | love_sora=1 energy=8
  *sora hold_hands me
  sora: Loose connection. Here. Eat this. It's a rice ball, it isn't a metaphor.
+to_sor

## to_kenji street night
@right kenji idle
>mid me offL
#two kenji
%soft
kenji: Last taxi. I don't ask where. It's better. People say where they SHOULD go. [idle]
? Then just drive | love_kenji=1 energy=8
  -- They crossed eleven bridges. He knew which of them hummed.
  kenji: This one is an F sharp. My daughter plays cello. She's at the university. She tunes to it. [shy]
? Somewhere with a light on | friend_kenji=1
  -- It was a noodle shop the size of a wardrobe. The cook looked at her shoes and gave her his own.
? The hotel. I SHOULD sleep. | rep=1 energy=12
  kenji: You see? Everybody does it. [laugh]
+to_ken

## to_mori clinic day
@right mori write
>mid me offL
#two mori
%soft
mori: Kanda-san has asked me for one millimetre. On the left. I have explained to her that a person isn't a sleeve. [think]
mori: But I do offer the smallest operation in the world. You lie down. I look very carefully. I do nothing. You pay, and you feel different.
? How much is nothing? | cash=-80 charm=2 energy=10
  mori: Eighty dollars. It's our bestseller. [nod]
  /1.6
  (I did feel different. That's the annoying part.)
? The full catalogue, please | mori_ok
  mori: Of course. It's in the shop, page by page. I'll sharpen the pencil.
? Leave the left as it is. It's my mother's. | own_shape rep=1

## to_swap tokyo night
@right miyu plead
>mid me offL
#wide
%tense
miyu: One day. I want one day. Tomorrow is the masked number. Nobody sees a face. You're the same height in the shoes.
miyu: I'd go on a train. To a place with a hill. I'd be nobody till six o'clock. [cry]
? I'll be you. Go and find your hill. | to_choice=swap friend_miyu=4
  *me hug miyu
  miyu: The left hand is the peace sign. The right hand is the heart. If you mix them up there's a FORUM.
? Come out with me and say it. "I'm tired." On the stage. | to_choice=say friend_miyu=2 rep=2
  miyu: In front of everybody? Without a song under it? [surprise]
  /1
  miyu: ...Would you stand next to me?
? Two million people would love to know this | to_choice=sell friend_miyu=-4 cash=1500 heat=12 rep=-4
  #close me
  (I pressed "send" in the lift. There's a mirror in that lift. I looked at the numbers instead.)
+to_swapped

## to_end tokyo evening
@right rei idle
@left miyu idle
>mid me offL
#wide
%soft
{to_choice=swap}
miyu: There was a hill! With a COW on it! It didn't want a photo! [laugh]
miyu: They're saying it was my best show ever. The forum's in tears. I've never been so good as when I was you. I'm going to do every other Tuesday as nobody. It's in the new contract. Page four. [proud]
+fame=2 friend_miyu=1
{else}
{to_choice=say}
miyu: I said it. There was no sound at all. Then one lamp went on. Then all of them. They just held them up. Nobody shouted. [cry]
miyu: I've got three weeks. I don't know what people DO with three weeks.
+rep=3 fame=1 friend_miyu=1
{else}
-- The idol wasn't there. There was a new number one. It had taken them four hours.
@left miyu think_down
miyu: I'm only here to get my handkerchiefs. [think_down]
(She smiled at me. It was still stuck.)
+rep=-2
{/}
{/}
#two rei
rei: I have not burned the fourth one. [think]
rei: You moved. I was very angry. I looked at it for two nights. It was right because you moved. I have been wrong for thirty years. It's a great relief.
? Bow | friend_rei=2 rep=1
  *me nod
  -- Rei Kanda bowed lower. People still talk about it.
? "It was one centimetre to the left." | friend_rei=2 charm=1
  *rei laugh
  rei: Get out of my studio. Come back in spring.
+done_tokyo cash=600
!fade

## to_paz tokyo night
@left paz laugh
@right sora laugh
>mid me offL
#wide
%club
paz: It's got a claw! And it's FULL of swans! [surprise]
sora: She's put forty dollars in. I've told her I've got the key. She says that's not the point.
? Lend her your last coin | friend_paz=2
  -- It dropped at the edge, looked at them, and fell in. Nobody in Shibuya was ever as loud.
  *paz hug me
? Into the sticker booth, both of you | friend_paz=2 fame=1
  *me side_hug paz
  !flash
  paz: You've got cat ears. I've got a moustache. This is how I want to be buried.

## to_party club night
@right miyu dance_club
@left sora crossed
>mid me offL
#wide
%club
-- Karaoke. A room for six, with nineteen people and a tambourine.
sora: I don't sing. [shake_head]
? Sing the saddest one, badly, for her | love_sora=1 charm=1
  *me plead
  /1.4
  sora: ...Give me the other microphone. That's not even the right DECADE.
? Do Miyu's number. All of the hands. | friend_miyu=1 charm=1 fame=1
  *me dance_club
  /3
  miyu: You did the heart on the LEFT! [laugh]
? The tambourine. Only the tambourine. | energy=6 rep=1
!fade

## la_land hollywood day
@right marlowe crossed
@left brandi proud
>mid me offL
#wide
%bar
marlowe: I've got eleven days, a pool and half a script. It's called THE LAST SWIMMER. You're the swimmer. She's the other one. [explain]
brandi: Other one? OTHER one? Babe, I'm on the POSTER! [surprise]
#two marlowe
marlowe: Three takes. Never four. In the fourth one people start acting. [nod]
? What's my first line? | friend_marlowe=1 rep=1
  marlowe: "You're standing in my light." You say it to a man who's leaving. You decide if you mean it.
? Do I actually swim? | charm=1
  brandi: In THOSE? You'd be a buoy! [laugh]
  marlowe: Nobody swims. It's a metaphor. It's a heated metaphor.
? Who plays the man? | la_jaxq
  marlowe: He's falling off the roof right now. Give him a minute.
+in_la

## la_jax hollywood day
@right jax laugh
>mid me offL
#two jax
%bar
jax: Four storeys. Cardboard boxes. It's all about the boxes. [explain]
me: Doesn't it frighten you?
jax: Falling? Nah. It's the only time all day I know exactly where I'm going. [shrug]
? Teach me to fall | love_jax=1 fame=1
  -- One storey. Then one and a half. She screamed the first time. The second time she laughed all the way down.
  *jax side_hug me
  jax: There it is! That's the face! Nobody's got that face on purpose!
? I know somebody at home who'd make you a mattress | friend_jax=1
  jax: Is she single? The mattress lady?
  me: She's my mother. ...Join the queue. [laugh]
? Where are you going the rest of the day? | love_jax=1
  /1
  jax: Nobody's asked me that at ground level. [shy]
+la_j

## la_skye clinic day
@right skye talk
>mid me offL
#two skye
%bar
skye: And we're ROLLING! Dr. Skye Lang, "Skye's the Limit", Tuesdays at nine! Tell America what you hate! [explain]
? Nothing. I came about the lead role. | skye_ok charm=1
  skye: Oh, honey. The lead's a D! It's in the drawing! I'll do the drawing! Cut! She's great! [laugh]
? Early mornings | rep=2 own_shape charm=1
  /1
  skye: ...Keep rolling. No, that's good. Can you hate anything I can BILL?
? You look tired, Dr. Lang | friend_skye=2 rep=1
  /1.4
  skye: Turn it off. ...I've had this smile since 2019. It's lovely. I can't always find the way out of it. [think_down]

## la_take hollywood evening
@right jax idle
@left marlowe write
>mid me offL
#two me
%tense
marlowe: Scene nine. He's going. You've got one line, and you've got three takes, and I'm only going to use one of them. Quiet! ...Go.
jax: I left the keys on the piano. [think_down]
? "You're standing in my light." (Cold.) | la_line=cold film=1
  *me crossed
  !flash
  marlowe: That one's got teeth. Print it.
? "You're standing in my light." (As if it were "stay".) | la_line=stay film=2
  *me think_down
  /1.6
  marlowe: ...Nobody breathe. [think]
  !flash
? "We haven't got a piano." | la_line=piano film=2 charm=1
  *me laugh
  *jax laugh
  !flash
  marlowe: That isn't in the script! ...It's in the script now.
brandi: Is it me now? [phone]
-- Brandi had one line. She'd written it on her hand. She'd been practising it in her car since April.
? Read it with her, in the corner, until it's good | friend_brandi=3 la_bran
  -- "I was never the other one." The fourth time, she forgot to be Brandi. It was the best thing on the reel.
? Let her find her own light | film=1
  (She stood a metre to the left of it. I saw it. I didn't say it.)
+la_shot

## la_cut agency day
@right sterling explain
@left marlowe crossed
>mid me offL
#wide
%tense
sterling: Love it. LOVE it. It's two hours of feelings! I've had an idea! We lose Brandi, and we use the pool more! [explain]
marlowe: He wants to cut her out. All of her. She doesn't know. She's bought a dress for the premiere.
? "Then lose me, too." | la_choice=both rep=4 friend_brandi=2 friend_marlowe=2
  sterling: You can't walk! You're the SWIMMER!
  me: It's a heated metaphor. [proud]
  /1
  sterling: ...Is that a yes to the pool, though?
? It's his film. Keep your head down. | la_choice=cut fame=3 mag=1 friend_brandi=-3
  marlowe: Yeah. That's what I did on my first one, too. [think_down]
? Dare him: one screening, both versions, you count who cries | la_choice=bet charm=2 friend_marlowe=1
  sterling: A CRY-OFF! Oh, that's television!
  -- Nineteen for the pool. Two hundred and four for Brandi. One of them was Sterling.
+la_cutq

## la_end hollywood night
@right marlowe idle
@left brandi idle
@backR jax applaud
>mid me offL
#wide
%triumph
!phones
-- The premiere of THE LAST SWIMMER. A carpet, a searchlight, and a real swan nobody had ordered.
{la_choice=cut}
brandi: I brought my mom. We stayed right to the end. Of the CREDITS. I thought maybe... [cry]
(Her mother had a corsage on. It matched the dress.)
+rep=-3
{else}
brandi: They clapped! At ME! I said the line and somebody went "oof"! I've never been an "oof"! [cry]
*brandi hug me
+fame=1 friend_brandi=1
{/}
#two marlowe
{la_line=stay}
marlowe: "You're standing in my light." I've had four letters from people who rang somebody up afterwards. [nod]
{else}
{la_line=piano}
marlowe: They're selling T-shirts. WE HAVEN'T GOT A PIANO. I get nothing. You get nothing. A man called Doug gets everything. [laugh]
{else}
marlowe: You could hear the ice in the drinks. It's a good line, cold. You'd be surprised who needed it. [nod]
{/}
{/}
? "Is there going to be another one?" | friend_marlowe=1 fame=2
  marlowe: I've got half a script. It's got a boat in it. Can you do boats? [think]
  me: I can do boats.
? Go and stand by the swan | charm=1 energy=6
  (It looked at me. I know that look. "First premiere, too?")
+done_la cash=1200 fame=2
!fade

## la_paz hollywood day
@left paz proud
@right sterling surprise
>mid me offL
#wide
%bar
sterling: Who's THIS? There's a second one? Is it a franchise? [surprise]
paz: I'm the prequel. [flirt]
? Get her a line in the film | friend_paz=2 paz_star=1 paz_skill=1
  -- "Your taxi's here." Take one. She looked at the taxi as if it were a whole life. Marlowe kept it in.
? She's here on holiday. Hands off. | friend_paz=1 rep=1
  paz: I had a HAND on that door! [crossed]
? Race her across the pool on the big flamingos | friend_paz=2 energy=8
  !confetti
  paz: You CHEATED! You've got more aerodynamics! [laugh]

## la_party villa night
@right brandi dance_club
@left jax cheers
@backR sterling explain
>mid me offL
#wide
%club
brandi: Pool party! Nobody goes in! It costs four hundred dollars, this HAIR! [laugh]
? Go in. In the dress. | fame=2 heat=6 love_jax=1
  !confetti
  -- For three seconds there was no sound at all. Then the whole of Los Angeles jumped in after her.
? Dance on the diving board | charm=2 fame=1
  *me dance_club
  /3
? Find whoever's washing up, and dry | rep=2 friend_brandi=1
  -- It was Brandi's mother. She'd been told it was a potluck.
!fade

## mx_land mercado night
@right itzel idle
@left lucia laugh
>mid me offL
#wide
%soft
lucia: The market sells everything twice. Once by day, once by night. Don't buy the same thing both times. [laugh]
#two itzel
itzel: You came in with two shadows, child. One is yours. The other one is following your mother. [think]
? "She's never been to Mexico." | mx_mum
  itzel: No. But somebody here once dreamed of a dress like water. It was a very long night. I sold her the candle.
? Buy a candle | cash=-20 friend_itzel=1 mx_candle
  itzel: This one burns backwards. In the morning it is longer. Don't show it to an engineer.
? "I don't believe in that." | rep=1
  itzel: It's all right. It isn't shy. [shrug]
itzel: I sell dresses, I sell wax, and on Thursdays I sell one wish. Today, look at that, it's Thursday. [nod]
+in_mexico

## mx_wish mercado night
@right itzel explain
>mid me offL
#close itzel
%tense
itzel: One. It will come true by the morning. It always does. And it takes something with it when it goes. It doesn't say what. That would be a contract. This is only magic.
#close me
? "I want every eye in the room." | mx_wish=eyes charm=6 fame=3
  !spotlight
  itzel: That's the most sold one. Take off your left earring. It will want something to hold.
? "I want never to worry about money again." | mx_wish=gold cash=4000
  !phones
  itzel: "Again" is a dangerous word. It has a long tail.
? "I want to know who tells me the truth." | mx_wish=truth heat=-20
  itzel: Oh, child. The gold is cheaper. [think_down]
? "I don't want anything. Can I just sit here?" | mx_wish=none rep=2 energy=15 friend_itzel=3
  /2
  itzel: ...Forty years I've waited for somebody to buy that one. [laugh]
+mx_w
!fade

## mx_ximena club night
@right ximena proud
>mid me offL
#wide
%bar
-- She danced alone. The light was behind her. On the wall her shadow raised its arm. Half a breath later, so did she.
(No. That's the wrong way round.)
#two ximena
ximena: You've seen it. Most people clap so they don't have to. [flirt]
ximena: I wished, too. I was twenty-one. I said: I want to be the best. I didn't say WHO should be the best. She is. She's extraordinary. I only try to keep up. [think_down]
? Dance with them both | friend_ximena=2 charm=1
  *me dance_show
  *ximena dance_show
  /3
  ximena: She likes you. She did a turn for you. She's never done one for me.
? "Can't you give it back?" | friend_ximena=1 mx_back
  ximena: To give it back I'd have to be bad again. In front of everybody. For years. [shy]
? "I'm going to beat both of you." | fame=1 mx_rival
  *ximena laugh
  ximena: Then practise in the dark, preciosa.
+mx_x

## mx_lucia mercado day
@right lucia explain
>mid me offL
#two lucia
%soft
lucia: Eleven metres of wall and no idea. I've drawn an eagle. Everybody draws an eagle. The eagle's sick of it. [think]
? Paint what your grandmother was afraid of | love_lucia=1 friend_lucia=1
  /1
  lucia: The telephone. She thought it only ever rang for the dead. ...Oh. Oh, that's a WALL. [surprise]
? Give me a brush | love_lucia=1 energy=-6
  -- By evening there was blue on her nose, on her knees, and, how, nobody knew, on the ceiling of a church.
  *lucia laugh
? Paint me | fame=2 charm=1
  lucia: I was going to. I was trying to get there politely. [shy]
+mx_l

## mx_rafael street night
@right rafael shy
>mid me offL
#two rafael
%soft
rafael: Forgive me. I've sung for two hours under the wrong balcony. A gentleman of eighty threw me a sock.
rafael: It was meant for you. The song. The sock was his idea. [shy]
? "Then sing it again. I'm down here now." | love_rafael=2
  *me shy
  /1.6
  !hearts
  (It had eleven verses. In the seventh one there was my walk. I didn't know that a walk could rhyme.)
? "Did you keep the sock?" | friend_rafael=1 love_rafael=1
  rafael: Of course. One review is one review. [laugh]
? "I'm only here for three weeks." | love_rafael=1 rep=1
  rafael: Then I'll sing faster.
+mx_r

## mx_price loft night
@mid me think
#close me
%tense
{mx_wish=eyes}
-- It had worked. Every head in every street. On the fourth night she passed a mirror and went by. The mirror didn't.
(They all look at me. I looked in the glass to see what they see. It was looking at them.)
+energy=-20 mx_owe
{else}
{mx_wish=gold}
-- It had worked. There was money in every pocket. On the fourth night she looked for the little tin. Needle, scissors, red thread. The tin was full of coins.
(I can buy a hundred tins. I turned the whole room over. It took the thread. Of all the things. It took the THREAD.)
+energy=-20 friend_mum=-1 mx_owe
{else}
{mx_wish=truth}
-- It had worked. She could hear it now. A small click, like a needle on a plate, whenever somebody lied. On the fourth night she said "I'm fine" on the phone.
!spotlight
(Click.)
+energy=-14 mx_owe
{else}
-- On the fourth night nothing happened. She slept for eleven hours. In the morning the candle was a little longer.
+energy=20
{/}
{/}
{/}
+mx_p
!fade

## mx_mirror mercado night
@right itzel think
@left ximena crossed
>mid me offL
#wide
%tense
itzel: Back already. They always come on the fifth night. The first four they're too pleased. [nod]
{mx_owe}
itzel: I can take it back. Then it's gone, all of it, the bad half and the good half. Or you keep it and learn to carry it. Like her. [point]
{else}
itzel: YOU owe nothing. But she does. And you have a wish left over, because you never used it. How annoying for you. [laugh]
{/}
#close ximena
ximena: Don't look at me. I'm used to her. [think_down]
? Give your own wish back | mx_choice=back charm=-3 rep=3 mx_owe=no friend_itzel=1
  !fade
  -- It went out like a lamp in another room. In the tin lay a red thread. In the mirror stood somebody rather tired, who waved.
? Trade it for hers. "Let Ximena be bad again." | mx_choice=free friend_ximena=5 rep=4 mx_owe=no friend_itzel=2
  !spotlight
  /1.4
  -- On the wall two shadows stopped, looked at each other, and lay down at the right pair of feet.
  *ximena surprise
  ximena: I'm... heavy. I'm so CLUMSY! Look! LOOK HOW BAD THIS IS! [cry]
  *ximena hug me
? Keep it. You can carry it. | mx_choice=keep charm=3 fame=3 energy=-10
  itzel: Then dance on Saturday. And whatever you do, don't look at the wall. [shrug]
+mx_m

## mx_end mercado evening
@right itzel wave
@left lucia laugh
@backR rafael cheers
>mid me offL
#wide
%triumph
!confetti
{mx_choice=free}
-- Ximena danced on Saturday. She fell twice. The whole square stood up. She said it was the first applause she'd ever heard that was for her.
+fame=1
{else}
{mx_choice=keep}
-- She danced on Saturday, and they threw their hats. She didn't look at the wall. She's never looked at a wall since.
+fame=2
{else}
-- She danced on Saturday, with one shadow, and with the thread round her wrist. It was very good. It was exactly as good as she was.
+rep=1
{/}
{/}
itzel: Take this. No, it isn't a wish. It's a sandwich. The bus takes six hours. [explain]
? "Was any of it real?" | friend_itzel=1
  itzel: You tell me, child. It was your Thursday.
? Hug everybody, twice | friend_lucia=1 friend_itzel=1 energy=8
  *me hug itzel
? Look at the wall | mx_wall charm=1
  #close me
  /1.4
  (Only me. She's a bit late. ...She waved.)
+done_mexico cash=700
!fade

## mx_paz mercado night
@left paz surprise
@right itzel laugh
>mid me offL
#wide
%soft
paz: This lady says I had a towel in a former life. [surprise]
itzel: I said you WERE one. Very soft. Everybody was glad of you.
? "What does she wish for?" | friend_paz=2
  paz: I've already got it. It's got big shoes and it's standing right there, being embarrassed. [side_hug]
? Buy her the dress with the little birds | cash=-60 friend_paz=2 paz_skill=1
  *paz proud
  itzel: Those were painted by somebody who was happy. It doesn't wash out.

## mx_party mercado night
@right rafael cheers
@left ximena flirt
@backR lucia laugh
>mid me offL
#wide
%bar
rafael: Tonight the dead are invited. They're very easy guests. They bring their own flowers. [cheers]
? Put out a chair for somebody | rep=2 energy=6
  /1.4
  (For the saxophone man. Mum's lovely evening. I don't know if he's dead. I gave him a chair, in case.)
? Dance till the candles are short | charm=1 love_rafael=1
  *me dance_show
  /3
? Let Ximena teach you the slow one | friend_ximena=1 charm=1
  *me slow_dance ximena
  /2
  ximena: Don't count. It hears you counting.
!fade

## ri_land rio evening
@right thais hip
@left davi laugh
>mid me offL
#wide
%club
thais: Six weeks to Carnival! Three thousand dancers! And they've sent me a girl who walks in a STRAIGHT LINE! [laugh]
davi: She's got a heartbeat, though. Listen. That's a two-four. [point]
#two thais
thais: In Rio we don't wear clothes, meu amor. We wear a suggestion. [flirt]
thais: Here you'll be loved by at least four people before Friday. Nobody minds. Just don't lie, and don't be late for rehearsal. [explain]
? "Which four?" | charm=1 friend_thais=1
  *thais laugh
? "I'm not very good at samba." | friend_thais=2
  thais: Nobody's good at it. It's good at you. Let go of your knees.
? "I brought a cardigan." | friend_thais=1 rep=1
  -- The whole square laughed. A lady of seventy in two feathers and a belt kissed her on both cheeks and took the cardigan away for ever.
+in_rio

## ri_bia beach day
@right bia laugh
@left caio idle
>mid me offL
#wide
%bar
bia: You! Tall one! We're one short! Do you play? [wave]
caio: She doesn't. She's holding the ball like a baby. [laugh]
? Play. Lose magnificently. | love_bia=1 energy=-8
  *bia side_hug me
  bia: Twenty-one to two! The two were beautiful! You closed your eyes both times!
? Ask him if he teaches | love_caio=1
  caio: I teach surfing. To people who can't swim. It keeps the group small. [shy]
? Lie down on the sand between them and don't move | charm=1 energy=10
  /1.4
  bia: Is she asleep?
  caio: She's from the cold.
  bia: Let's build something on her. [laugh]
+ri_b

## ri_luana rio night
@right luana dance_bar
@left davi applaud
>mid me offL
#wide
%bar
-- She sang at the kiosk until the ice ran out. Then she sang about the ice.
#two luana
luana: That one was for you. It's called "The Foreigner Who Folds Her Napkin". [flirt]
? Unfold it | love_luana=2
  *me slow_dance luana
  /2
  luana: There. Now it's a different song.
? "And who's the drummer singing for?" | love_davi=2
  *davi shy
  davi: I don't sing. I just hit things until somebody turns round.
  me: I turned round. [flirt]
? Ask them to teach you the words | friend_luana=1 friend_davi=1 charm=1
  -- There were nine words for "missing somebody". By the third she'd stopped writing them down.
+ri_l

## ri_moura clinic day
@right moura laugh
>mid me offL
#two moura
%bar
moura: Everybody! Before Carnival, everybody! The baker! My MOTHER! My mother's priest! [laugh]
moura: Here it's like getting your hair done. "What did you do this year?" "The back." "Lovely!" And they turn round and show you, in the queue at the bank.
? Put me in the diary | moura_ok charm=1
  moura: The Grand Finale, the Carioca edition! I give you a cushion and my brother's phone number! He's a dancer!
? Nothing this year. I'm wearing last year's. | own_shape rep=2
  *moura applaud
  moura: Vintage! Good! Show it to them! Slowly!
? Has anybody ever regretted it? | friend_moura=2
  /1
  moura: The ones who did it for a photo. Never the ones who did it for a dance. [think]

## ri_jussara backstage night
@right jussara crossed
>mid me offL
#two jussara
%tense
jussara: I've danced at the front of this school since I was twenty-one. My mother stood there. HER mother carried the water. [crossed]
jussara: And Seu Américo pays for a wing with your face on it. Two metres of your FACE. In feathers. [angry]
? "Then I'll carry the water." | friend_jussara=3 rep=3 ri_water
  /1.4
  jussara: ...What did you say?
  me: Somebody has to. I've got good arms. [shy]
? "Show me what your mother did." | friend_jussara=2 charm=1
  *jussara dance_show
  /2.6
  (I'd been doing steps. That wasn't steps. That was a street, with everybody still living in it.)
? "The feathers chose me." | friend_jussara=-2 fame=2
  jussara: Feathers come from chickens, meu bem.
+ri_j

## ri_wear atelier day
@right thais think
@left bia laugh
>mid me offL
#wide
%bar
thais: This is your costume. [point]
me: Where?
bia: She's holding it! In the other hand! [laugh]
? The suggestion. All nine sequins of it. | ri_suit=nine charm=2 fame=1 heat=4
  thais: And now walk as if you'd been born cold, and somebody's just shown you the sun.
? The gold one, with the train | ri_suit=gold rep=1 fame=1
  thais: Four metres. If it catches on the drum we lose the drum.
? "Give Jussara the wing. I'll take the water bottles and a bikini." {ri_water} | ri_suit=water friend_jussara=3 rep=3
  *thais surprise
  thais: You'd give away the WING?
  me: It's got the wrong face on it. [laugh]
+ri_w

## ri_wing backstage night
@right jussara plead
@left thais surprise
>mid me offL
#wide
%tense
-- Eleven minutes to the avenue. Three thousand people. The left wing of the float lay on the ground.
jussara: It wasn't me! I SWEAR it wasn't me! [plead]
thais: Everybody will say that it was. [think_down]
? "It wasn't her. I was with her." (You weren't.) | friend_jussara=4 ri_choice=cover rep=1
  jussara: ...Why? [cry]
  me: Do you know how to mend it?
  jussara: My grandmother mended worse with a FISHBONE.
? Red thread. Give me the light and nine minutes. | ri_choice=sew rep=3 fame=2 friend_thais=2
  -- She sewed four metres of wing on her knees in a gold costume. On the avenue nobody saw it. On television somebody zoomed in. There was a red line in it.
? One wing is enough. We go crooked. | ri_choice=crooked charm=2 fame=2
  thais: CROOKED! [laugh]
  thais: ...Tilt the drums! We're all going crooked! We MEANT it!
+ri_x

## ri_dawn beach sunset
@mid me idle
#wide
%soft
-- Ash Wednesday, a quarter to six. There were feathers all the way down to the water. The city was asleep where it had fallen.
? Bia, with two coconuts {love_bia>=1} | love_bia=2 ri_with=bia
  >right bia offR
  *me side_hug bia
  bia: You smell like a parrot. [laugh]
? Luana, who's lost her voice {love_luana>=1} | love_luana=2 ri_with=luana
  >right luana offR
  *me hold_hands luana
  luana: ... [shy]
  (She said it with her hands. There were nine words for it. She only needed one.)
? Caio, with one board for two {love_caio>=1} | love_caio=2 ri_with=caio
  >right caio offR
  *me laugh
  caio: Lesson one: you'll fall in. That's also lesson two. [laugh]
? Davi, still drumming on his knees {love_davi>=1} | love_davi=2 ri_with=davi
  >right davi offR
  *me slow_dance davi
  /1.4
  davi: That's you. That's what you sound like when you're not trying.
? Nobody. The sea, and two sore feet. | energy=16 rep=1 ri_with=sea
  /2
  (I'd been kissed by a whole city. I'd have liked to remember its name.)
!hearts
+ri_d
!fade

## ri_end rio evening
@right thais proud
@left jussara laugh
@backR americo applaud
>mid me offL
#wide
%triumph
!confetti
americo: SECOND PLACE! Second! Sixty years I've been waiting to be second! First place is so HEAVY! [cheers]
{friend_jussara>=4}
jussara: You're carrying the water next year. Officially. I've had a T-shirt made. [proud]
{else}
jussara: Second. Because of a wing. I'm not saying anything. I'm just saying it LOUDLY. [crossed]
{/}
thais: Come back when it's cold where you are. It's always cold where you are. [link_arms]
? "Give me back my cardigan." | charm=1 friend_thais=1
  -- The lady of seventy was wearing it. Only it.
? Leave them the shoes, and go to the airport barefoot | rep=2 friend_thais=2
  *me hug thais
+done_rio cash=900 fame=2
!fade

## ri_paz rio night
@left paz dance_club
@right davi laugh
>mid me offL
#wide
%club
paz: I've been in love since FOUR O'CLOCK! I don't know with who! I think it's the drums! [laugh]
? Dance next to her. Same step, other foot. | friend_paz=2 charm=1
  *me dance_club
  /3
? Teach her the word for it | friend_paz=2
  me: Saudade. It's when you miss something while you've still got it. [explain]
  /1
  paz: I had that all the way through dinner. I was looking at you. [shy]

## ri_party rio night
@right caio cheers
@left bia dance_club
@backR luana laugh
>mid me offL
#wide
%club
caio: It isn't a party. It's just Tuesday. [shrug]
? Dance with whoever's nearest, and then with whoever's next | charm=2 heat=3
  *me dance_club
  /3
  -- By midnight she'd danced with everybody, including a dog and a policeman.
? Bia. Only Bia. | love_bia=1
  *me slow_dance bia
  /2
? Teach them the Port Amparo bar twist | fame=1 friend_luana=1 friend_caio=1
  *me dance_bar
  /2.4
  luana: What do you call this? It's terrible! AGAIN! [laugh]
!fade

## ny_land agency day
@right bianca write
@left sloane phone
>mid me offL
#wide
%tense
bianca: You've got the lift, the corridor and four seconds. You've used the lift and the corridor. [write]
? Say nothing. Stand. | friend_bianca=2 rep=1
  /2
  bianca: That was six. Interesting. [think]
? "What are the four seconds for?" | friend_bianca=1 charm=1
  bianca: For me to be bored. You've got two left.
? "Then I'd better sit down." | charm=2 fame=1
  *me laugh
  sloane: Nobody sits in here. There isn't a CHAIR in here. [surprise]
  bianca: There used to be. I'd forgotten why I got rid of it. [think]
bianca: Sloane has had my September cover four years running. I'm beginning to know what she looks like. That's fatal. Bring me one I haven't seen. [talk]
#close sloane
sloane: Welcome to New York. I'd hold on to your bag. [flirt]
+in_ny

## ny_june newyork night
@right june wave
>mid me offL
#two june
%soft
june: Mind the bucket! I'm June. I hang the faces. [point]
june: That board's three storeys high. I've pasted every cover girl since I was twenty-three. You get to know them. I always start at the chin. If they're sad you can tell by the chin. [explain]
? "What does mine say?" | love_june=1
  *june whisper me
  june: That it hasn't had any dinner. I've got half a pastrami. [shy]
? "Can I hold the bucket?" | love_june=1 friend_june=1
  -- Forty metres up, New York goes quiet. She held the bucket. June did an eyebrow the size of a bus.
? "Who was the saddest?" | friend_june=1 ny_sad
  /1
  june: The one who's up there now. Four years. I paste her a little bit crooked, so she has something to be cross about. [think]
+ny_j

## ny_theo penthouse night
@right theo idle
>mid me offL
#two theo
%soft
theo: I play from ten till two. Nobody listens. It's the best job in the city. You can say anything you like with your left hand. [talk]
? Listen | love_theo=2
  /2.4
  theo: ...You stopped chewing. Nobody's ever stopped CHEWING. [shy]
? "What's your left hand saying now?" | love_theo=1
  theo: That the lady in the good shoes hasn't put her room key on the table, and that he's glad, and that he should play something quicker. [laugh]
? "Do you know the one from the van?" | friend_theo=1 friend_mum=1
  me: It goes... like somebody's washing up. In a good mood.
  /1.4
  (He found it. In four bars. My mother's kitchen, on the thirty-first floor.)
+ny_t

## ny_adler clinic day
@right adler write
>mid me offL
#two adler
%soft
adler: I've got a sign on the wall. "Are you sure?" It's cost me about four million. [laugh]
adler: They'll have told you what a cover needs. I've operated on four covers. Do you know what they had in common? A good retoucher.
? "I'm sure." | adler_ok charm=1
  adler: All right. Then we do it well. It's in the shop, with the prices the right way up.
? "I'm not sure." | own_shape rep=2 energy=8
  adler: Then have a mint. It's the whole consultation. [nod]

## ny_sloane newyork night
@right sloane idle
>mid me offL
#two sloane
%tense
sloane: You can see it from up here. The board. I come up to look at it. I thought it would help. [think_down]
sloane: Four years. I know what I weigh, what I'm worth and what I'm called. I bought my father a boat. He asked me when I was going to do something with my LIFE.
? "What would you do?" | friend_sloane=2
  /1.4
  sloane: ...Horses. Don't laugh. I'm very good with a frightened horse. [shy]
? "Shall I take it off your hands?" | friend_sloane=1 charm=1
  *sloane laugh
  sloane: God, you're awful. I might even mean yes.
? Say nothing. Share the wall. | friend_sloane=2 energy=6
  /2
+ny_s

## ny_offer agency night
@right bianca explain
>mid me offL
#two bianca
%tense
bianca: September is yours. On one condition. I run the piece about Sloane next to it. She told somebody on a roof that she's bored. [write]
bianca: It's cruel. It'll sell. I'm told that you were the roof.
? "Then I was never on a roof." | ny_choice=quiet friend_sloane=3 rep=4 friend_bianca=1
  /1.4
  bianca: You'd lose the cover over it?
  me: I'd lose the roof otherwise. [proud]
  bianca: ...How irritating. Now I have to give it to you for the right reason.
? "Print it." | ny_choice=print fame=5 mag=2 friend_sloane=-5 rep=-3 heat=8
  bianca: Good. You'll go far. I did. There's no chair here, either. [nod]
? "Print the horses instead. Two covers. One goes out, one comes in." | ny_choice=horses friend_sloane=4 friend_bianca=2 fame=3
  bianca: A farewell. With an animal. [think]
  bianca: ...Sloane on a horse. Oh, that's revolting. I'll have to print twice as many.
+ny_o

## ny_board newyork evening
@right june proud
@left theo applaud
>mid me offL
#wide
%triumph
!phones
june: Don't look yet! Don't look! I've still got the chin! ...Now. NOW!
#orbit me
/2.4
(Three storeys. I've got a freckle the size of a door. I didn't know I had a freckle.)
? Ring Mum | friend_mum=2 rep=1
  *me call
  me: Mum. MUM. Go to the window. No, it's not... it's in New York, Mum. I'm holding the phone up. Can you hear it?
  -- She could hear a great many cars. She said it looked lovely.
? "It's crooked." | love_june=1 friend_june=1
  june: A tiny bit. So you've got something to be cross about. [laugh]
? Look at who's looking | fame=1 charm=1
  -- A man on a bicycle. Two nuns. A girl of about twenty with terrible shoes, who stood there through three green lights.
+ny_up
!fade

## ny_end newyork night
@right bianca idle
@left sloane idle
>mid me offL
#wide
%soft
{ny_choice=horses}
sloane: I've got four horses and eleven acres. One of them bites. I've called him Bianca. [laugh]
bianca: I'm told he's very well dressed.
+friend_sloane=1 cash=600
{else}
{ny_choice=quiet}
sloane: She told me what you turned down. I've been trying to find what's wrong with it for a week. [think]
sloane: There's a horse with your name on it. A real one. She's lazy, and everybody loves her. [laugh]
+friend_sloane=1 rep=1
{else}
sloane: I'm fine. Everybody's been very kind. That's how you know. [think_down]
(She held out her hand and wished me luck. She meant it. It was the worst thing anybody did to me in New York.)
+rep=-1
{/}
{/}
bianca: I've had a chair put in. For visitors. You may sit on it for one minute. [point]
? Sit | friend_bianca=2 energy=6
  /1.6
  bianca: ...What's it like?
  me: It's a chair, Bianca. Come here. There's room. [laugh]
? "Keep it warm for the next one." | rep=2 fame=1
+done_ny cash=1500
!fade

## ny_paz newyork day
@left paz surprise
@right june laugh
>mid me offL
#wide
%bar
paz: I asked a man for the way to the park. He gave me the way, his card, and an opinion. [laugh]
? "Come on. I'll show you where they hang the faces." | friend_paz=2 paz_star=1
  june: There's half a board free on Eleventh. It's only for shampoo...
  paz: I've got HAIR! [proud]
? Hot dogs on the kerb in evening gowns | friend_paz=2 energy=6
  *me side_hug paz
  paz: Mum'd kill us. Mustard on SILK.

## ny_party penthouse night
@right bianca cheers
@left sloane drink
@backR theo idle
>mid me offL
#wide
%bar
bianca: Everybody here has ruined somebody else here. It makes for such lively seating. [cheers]
? Work the room | fame=2 mag=1 charm=1
? Sit on the piano | love_theo=1 charm=1
  *me flirt
  theo: That's not a chair.
  me: Neither is anything else in this town.
? Leave with the coats and find a jukebox | rep=1 energy=8 friend_sloane=1
  *me dance_bar
  /2.4
  sloane: I haven't danced since I was FAMOUS! [laugh]
!fade

## sh_land shanghai evening
@right lin idle
@left xiaoyu idle
>mid me offL
#wide
%soft
lin: Stand in the light. Don't breathe in. Everybody breathes in. [think]
/1.4
lin: Ninety-one and a half. You were cold as a child. You carry your bag on the left. And somebody loved you very much and showed it with hems. [nod]
*me surprise
#two lin
lin: I measure with the eyes. The tape is only for the customers. [laugh]
#close xiaoyu
xiaoyu: Here clothes are cut like ink. One stroke. I am the stroke. [proud]
xiaoyu: You are... a whole letter. With a stamp on it.
? "Somebody has to be." | charm=1 friend_xiaoyu=1
  *xiaoyu laugh
? "What does the letter say?" | friend_lin=1
  lin: I haven't opened it. One doesn't open other people's letters. One makes an envelope.
? "How did you know about the hems?" | friend_lin=2
  lin: Your left one. It has a red line on the inside. I've seen that line before.
+in_shanghai

## sh_xiaoyu shanghai day
@right xiaoyu crossed
>mid me offL
#two xiaoyu
%soft
xiaoyu: Everybody asks what I eat. I eat EVERYTHING. I eat like a tram driver. My father's the same. My grandmother was the same. We're a family of umbrellas. [laugh]
xiaoyu: Nobody asks if I can sew. Or that I read four languages. They see the line and stop reading.
? "They see the curve and stop, too." | friend_xiaoyu=3
  /1
  xiaoyu: ...So we're both a first page. [think]
? "Which four?" | friend_xiaoyu=2
  xiaoyu: You're the first. In four years. I'm going to tell you in all of them. [shy]
? "Dumplings. Now. I'm paying." | friend_xiaoyu=2 cash=-30 energy=10
  -- She ate forty-four. The cook came out to shake her hand. She'd clearly been there before.
+sh_x

## sh_lan shanghai day
@right lan laugh
>mid me offL
#two lan
%soft
lan: Hold this. HOLD it. Not like a handbag! It's got opinions! [laugh]
-- It was a kite in the shape of a carp, four metres long. It wanted to go to Korea.
? Hold on | love_lan=1 energy=-5
  *lan side_hug me
  lan: You see? You don't pull it. You just let it know that you're there.
? Let go | love_lan=1 rep=1
  /1.4
  lan: ...That was my best one. [surprise]
  lan: I've wanted to do that for eleven years. I never dared. LOOK at it go!
? "Does it come in stilettos?" | friend_lan=1 charm=1
  *lan laugh
+sh_l

## sh_wei shanghai night
@right wei idle
>mid me offL
#two wei
%soft
wei: She does nine knots, and the band does thirty. We leave at eight and come back at eleven. We've never once arrived anywhere. [laugh]
? "What a waste of a boat." | love_wei=1
  wei: My father said that. He carried coal on her. I carry clarinets. She's never been so clean, or so late.
? Take the wheel | love_wei=1 fame=1
  *wei behind me
  wei: Left is left. That's the good news. The rest is mostly luck. [shy]
? Dance on the deck by yourself | charm=1 energy=6
  *me dance_show
  /3
  -- On the other bank an entire wedding came out onto the balcony.
+sh_w

## sh_zhao clinic day
@right zhao write
>mid me offL
#two zhao
%soft
zhao: I draw first. If you still like it after one tea, we talk. [write]
-- She drew. It was one line. It began at the ear and ended in the shoe, and it was, without any doubt, her.
zhao: Many people come to me in this city to have something taken away. I ask them to point at it. Most of them point at a sentence somebody said. [think]
? "Can I keep the drawing?" | friend_zhao=2 own_shape rep=1
  zhao: That was the operation. [nod]
? "Show me the catalogue." | zhao_ok
  zhao: Certainly. After the tea.

## sh_paper shanghai night
@right lin explain
>mid me offL
#two lin
%soft
lin: Twenty-four years ago a parcel came. From a harbour, from a girl. She had seen one of my collars in a magazine. She wrote: "How do you make cloth turn like that when nobody is holding it?" [think]
lin: And she'd put in a pattern. Sailcloth and lining. It was all wrong. It was the most beautiful thing I'd ever seen. I wrote back. The letter was returned. "Moved away." [hold_dress]
#close me
/1.4
(It's her handwriting. The seven with the little hat on. My mother wrote to Shanghai. She never told me. She never tells me anything. I have to go round the WORLD.)
? "Finish it. With me." | sh_mum=finish friend_lin=3
  lin: I've had the cloth for twenty-four years. I was only waiting for the shoulders. [nod]
? "Give me the letter. She should read it." | sh_mum=letter friend_mum=4 friend_lin=2
  -- She read it out over the phone. For a long time there was nothing but the sea. Then Mum said: "The collar. She told me how to do the collar."
? "She should have had all of this." | sh_mum=sad friend_mum=2 friend_lin=1
  lin: She has it. It's only travelled in a different size. [link_arms]
+sh_p
!fade

## sh_gala shanghai night
@right xiaoyu think
@left lin crossed
>mid me offL
#wide
%tense
lin: One dress for the end. Two women. I've cut one seam that I can still undo. [explain]
xiaoyu: It's the last look on the Bund. My whole street has bought a television. [think_down]
? "Cut it in two. She's the stroke, I'm the stamp." | sh_choice=two friend_xiaoyu=4 fame=3 rep=2
  /1.4
  lin: Two halves. One line. [think]
  lin: ...Sixty years, and I've never thought of that. Scissors!
? "It's hers. It's her river." | sh_choice=hers friend_xiaoyu=5 rep=4
  xiaoyu: In all four languages: thank you. [cry]
? "I came a long way for this." | sh_choice=mine run=3 fame=4 friend_xiaoyu=-2
  xiaoyu: Yes. You did. I came down the stairs. [shrug]
+sh_g

## sh_end shanghai night
@right lin proud
@left xiaoyu laugh
@backR wei applaud
>mid me offL
#wide
%triumph
!confetti
{sh_choice=two}
-- They came out from two sides. In the middle the two halves met, and the red line ran from one to the other. The Bund went dark for a second. Mr. Gu had said it couldn't be done. Then he said "no" again, just for the pleasure.
{else}
{sh_choice=hers}
-- Xiao Yu walked it alone. At the end she stopped, turned to the wings, and held out her hand. The street with the televisions was heard as far as the sea.
+fame=2
{else}
-- She walked it alone. It fitted like a secret. In a street behind the river forty people switched off a television and said she'd been very good, the foreigner.
{/}
{/}
{sh_mum=finish}
lin: Your mother's collar turned. Nobody was holding it. [cry]
{/}
lin: This is yours. It's been cut for ninety-one and a half, for cold as a child, for a bag on the left. It won't fit anybody else on earth. That isn't a fault. [nod]
? Put it on. Don't take it off again. | friend_lin=1 charm=1 sh_dress
  *me proud
? "Would you come to Port Amparo?" | friend_lin=2 friend_mum=1 sh_visit sh_dress
  lin: I'm seventy-four. I've got nine unfinished coats. ...Is the sea loud there?
+done_shanghai cash=1100
!fade

## sh_paz shanghai day
@left paz laugh
@right lin think
>mid me offL
#wide
%soft
lin: Eighty-eight. You laugh on the right side. You slept on a ship. And you are the one who hums. [nod]
paz: Does she do this with EVERYBODY? [surprise]
? "Ask her about lottery numbers." | friend_paz=2
  lin: Never. I only do sleeves.
? Let Lin teach her to fold | friend_paz=2 paz_skill=2
  -- It took four hours. In the end there was a swan made of silk that opened into a dress. Lin sat down. She said she'd have to think about it for a year.

## sh_party shanghai night
@right wei cheers
@left lan laugh
@backR xiaoyu drink
>mid me offL
#wide
%bar
wei: The band has learned a new one. It's the same one, slower. [laugh]
? Slow, then | love_wei=1
  *me slow_dance wei
  /2
? Up on the roof with Lan and a lantern | love_lan=1 energy=6
  *me link_arms lan
  !hearts
  -- They wrote something on it. It drifted over the river and set, very gently, fire to a flag.
? Toast with the family of umbrellas | friend_xiaoyu=1 rep=1
  *me cheers
!fade

## air_paz_ask airport day
@left paz surprise
>mid me offL
#two paz
%soft
paz: Is that a TICKET? With my NAME on it? They've spelled it right! It's only three letters, but still! [surprise]
{paz_fare=paid}
? "Pack a jumper." | friend_paz=1
  *paz hug me
? "You can hold my bag." | friend_paz=1
  paz: I'll hold your bag. I'll hold your COAT. I'll hold the PILOT.
{else}
{paz_fare=favour}
paz: Who paid for it? [think]
? "A man who likes to hear thank you." | paz_wise=1 heat=3
  paz: Did you say it nicely?
  me: Very. From a distance. [flirt]
? "Don't worry about it." |
  paz: That's what you say when I should. [crossed]
{else}
{paz_fare=own}
paz: That was my deposit. For the flat with the bath. ...It's fine. It's a CITY. It's bigger than a bath. [shy]
? "I'll make it up to you." | friend_paz=1
? "You'll be glad you did it yourself." | rep=1 paz_wise=1
{else}
paz: So I'm at the desk, and I say: "I've never seen snow. Or a volcano. Which one's nearer?" And he looked at me and typed for twenty minutes. [flirt]
? "I taught you that." | friend_paz=1 paz_charm=1
? "Did you give him your real number?" | paz_wise=1
  paz: I gave him Cassian's. [laugh]
{/}
{/}
{/}
!fade

## air_home airport night
@right gus wave
>mid me offL
#two gus
%soft
gus: I've made a SIGN! It's got your name on it! In case I didn't recognise you! [wave]
? Hug him till the sign breaks | friend_gus=1 energy=8
  *me hug gus
? "Did anything happen?" | friend_gus=1
  gus: The lamp went. I fixed it. Your mother came to look at it. She looked at it for an HOUR. [shy]

## epi_cards loft evening
@mid me sit
#close me
%soft
-- Once a year she takes the box down. It smells of seven different kinds of stamp.
{done_moscow}
-- From Moscow, a photograph of a snowflake. "Six arms. I checked." On the back, in Katya's writing: "Still a postcard."
{/}
{done_tokyo}
-- From Tokyo, a sticker the size of a thumbnail. Two girls with whiskers. "Every other Tuesday. The cow says hello."
{/}
{done_la}
-- From Los Angeles, a T-shirt. WE HAVEN'T GOT A PIANO. Size: Brandi's mother.
{/}
{done_mexico}
-- From Mexico, a candle. It's a little longer than last year.
{/}
{done_rio}
-- From Rio, one sequin, and nine words for it.
{/}
{done_ny}
-- From New York, a chin. Three metres wide. It's in the hall. Gus says good morning to it.
{/}
{done_shanghai}
-- From Shanghai, a letter in handwriting like cut silk. "How is the collar?"
{/}
(I was only ever going to be away for a weekend.)
!fade
`);

// ================================================================================ EVENINGS WITH THE NEW LOVES
/** where, when, what they say first, what comes of it, and how it ends. Three answers each: closer, lighter, honest. */
const EVE = {
  imani: ['cafe', 'night', "I've ordered for both of us. You were four minutes late and I was hungry. That's new, by the way. Being hungry.", ['Feed her the last olive', "Stop that. The waiter's a former student. ...Again."], ['Correct HER posture', "I'm OFF DUTY, my spine is on holiday. Don't you dare tell the others."], ['"I don\'t know where I\'ll be in a year."', "Nobody does. I used to ask people to promise. Now I just ask them to dinner."]],
  vesna: ['street', 'night', 'I have planned this evening. There is a list. Point one: be spontaneous.', ['Tear up the list, very slowly', 'That was point two. You are very good at this.'], ['Count the stars out loud, wrongly', 'You skipped seven. I love it. It is unbearable. Continue.'], ['"What are you afraid of?"', 'Of an even number. Of one chair. Of you, on a train, with a good reason.']],
  nico: ['penthouse', 'night', "I've closed the restaurant. I didn't buy it. I just asked it to close.", ['Dance with him between the empty tables', "My father says love's a bad investment. My father's been married five times. He should know a bad investor."], ['Order chips', "I've never had chips. ...Why has nobody TOLD me about chips?"], ['"This is going to hurt somebody."', "It already is. I hear it, too. I thought if I hummed..."]],
  anya: ['bar', 'night', "Grandmother's gone to bed. The bar's shut. There's one lamp and half a cake.", ['Come round to her side of the bar', "Nobody's allowed behind here. There's a rule. ...I'm nearly sure there's a rule."], ['Ask for the story of the bear', "He came in, he sat down, he left. He didn't pay. Everybody here has an uncle like that."], ['"What do you really want?"', "A bar with a window. Mine's in a cellar. I sell people the evening, and I've never seen one."]],
  maxim: ['moscow', 'night', "It's the big flakes tonight. They only come when there's no wind. I've brought a blanket and one glove each.", ['Share the glove', "Your hand's freezing. No, leave it. I've got a very warm pocket."], ['Snow angel. In the good coat.', "Don't get up! DON'T GET UP! ...That's my exhibition. That's the whole exhibition."], ['"You never take pictures of yourself."', "There's nothing there that melts. I didn't think it was interesting. You do?"]],
  sora: ['tokyo', 'night', "I've fixed the fish game. So that you can win. I feel terrible about it.", ['Lose anyway, and kiss her on the ear', "That's... that's not in the manual."], ['Win. Be insufferable.', "NINE fish. I've created a monster. Do you want the plush carp or my jacket?"], ['"When do you sleep?"', "When something works. So, tonight."]],
  kenji: ['street', 'night', "The meter's off. I've put a cloth over it, so it doesn't feel left out.", ['Sit in the front', "Nobody sits in the front. My lunch sits in the front. ...It suits you."], ['Bet him he can\'t find a bridge in G', "...There's one. It's in Yokohama. Have you got a coat?"], ['"Aren\'t you lonely?"', "I hear forty stories a night. None of them ever asks how I am. You did, at the second light."]],
  jax: ['hollywood', 'night', "I made dinner. I set fire to it a bit. On purpose! I've got a licence!", ['Kiss the burnt eyebrow', "Ow. Do the other one. It's not burnt, it's just jealous."], ['Jump off the garage together', "THREE, TWO... you went on TWO! You ALWAYS go on two!"], ['"What if one day there are no boxes?"', "Yeah. I think about that. Then I check the boxes. ...Would you check them with me?"]],
  lucia: ['mercado', 'night', "I've painted you eleven metres high. My neighbour says good night to your knee.", ['Wash the blue off her nose', "It doesn't come off. I've tried. It's my nose now."], ['Paint a moustache on yourself', "It's PERFECT. Now I have to do the whole wall again."], ['"What happens when it rains?"', "It runs. Everything I've ever done has run. I like to think it's going somewhere."]],
  rafael: ['mercado', 'night', "I've got a new verse. It rhymes 'suitcase' with 'my face'. I'm not proud of it.", ['Stop the verse with a kiss', "...I've forgotten the chord. I've forgotten what a chord IS."], ['Sing the second part. Wrongly.', "That note doesn't exist. You've invented a note. I shall need a bigger guitar."], ['"Do you sing this to everybody?"', "I sing to everybody. I only ever forgot the words with you."]],
  bia: ['beach', 'night', "I've brought a net, two beers and no plan. The net's for sitting on.", ['Let her carry you into the water', "You're screaming in THREE languages! It's twenty-six degrees!"], ['One more game. In the dark.', "I can't see the ball! I can only see your EARRINGS!"], ['"I\'m leaving on Sunday."', "I know, linda. The sea leaves twice a day. Watch what it does afterwards."]],
  luana: ['rio', 'night', "The ice is finished. That means I'm yours. That's how it works at a kiosk.", ['Dance to no music at all', "There IS music. It's just in your hip. It's been there since Tuesday."], ['Write her a terrible song', "'Your eyes are like two eyes.' ...I'm going to sing that until I die."], ['"Do you want more than this?"', "I had a contract once. They wanted me in a room with no window. I sing to THAT. Look at it."]],
  caio: ['beach', 'sunset', "Today you stand up on the board. For one second. I've told everybody. They've brought chairs.", ['Fall. On him.', "One second! That was nearly one second! Stay there. No, exactly there."], ['Stand. For FOUR.', "FOUR! She did FOUR! My grandmother's CRYING! She doesn't even like you!"], ['"You can\'t swim either, can you?"', "...Who told you? I float. I've been floating for nine years. Please don't tell the ones who can't swim."]],
  davi: ['rio', 'night', "Put your hand here. On the skin of the drum. No, don't push. Just listen with it.", ['Put his hand on your heart', "That's fast. That's samba-enredo. That's nearly illegal."], ['Hit it. As hard as you can.', "THREE streets have woken up! They're all JOINING IN!"], ['"What do you hear when it stops?"', "My brother. He taught me the pause. The rest I learned by myself."]],
  june: ['newyork', 'night', "Forty metres up, two pastramis, and I've borrowed the moon. I've got to have it back by six.", ['Lean on her. Look down.', "Most people hold on to the rail. You're holding on to me. I weigh fifty-eight kilos. That's very flattering."], ['Paste a paper hat on a perfume ad', "We're going to be ARRESTED! ...Pass the glue."], ['"You\'ll paste over me one day."', "Yeah. In October. I'll start with the feet. I'll leave the chin till last."]],
  theo: ['penthouse', 'night', "They've given me the night off. I didn't know where to go, so I came here. To listen to somebody else play it badly.", ['Sit next to him on the stool', "You take the left hand. Just the C. Whenever you're happy. ...That's a lot of C."], ['Request something awful', "I took an OATH. ...All right. One verse. If anybody asks, I was hostage."], ['"Why here? You could play anywhere."', "I did. Big halls. They listened so hard that I couldn't hear. Here, somebody drops a fork, and I know I'm alive."]],
  lan: ['shanghai', 'night', "The wind's from the east. That's the kind that gives things back. Look up.", ['Wrap yourself in the string, and her', "You've tied us to the CHIMNEY. We live here now. That's fine. I live here anyway."], ['Fly the paper lantern as a kite', "It's going to... it's going... and that was my neighbour's awning."], ['"Doesn\'t it ever get to go where it wants?"', "It thinks so all the time. That's the string's job. To let it think so. ...Are we still talking about the kite?"]],
  wei: ['shanghai', 'night', "I gave the band the night off. It's only you, me and nine knots.", ['Stand in his coat', "She's got two whistles. The low one means 'I'm here'. I've never had anybody to use it for."], ['Blow the big whistle', "That... that means we're sinking! There are four boats coming! WAVE at them! Look HAPPY!"], ['"Let\'s arrive somewhere. For once."', "...I've got enough coal for the sea. I've always had enough. I never told anyone. Say 'left'."]],
};
for (const [id, [set, time, hi, a, b, c]] of Object.entries(EVE)) SCENES6['eve_' + id] = { set, time, beats: [['put', id, 'right', 'idle'], ['enter', 'me', 'mid', 'offL'], ['cam', 'two', id], ['music', 'soft'], ['say', id, hi, 'talk'], ['if', { vodka: '>=3' }, [['do', 'me', 'laugh'], ['say', id, "You've had three toasts. Tonight you get water, a blanket and a very good view. Ask me again tomorrow.", 'nod'], ['fx', 'fade']], [['choice', [
  { t: a[0], fx: { ['love_' + id]: 1 }, beats: [['do', 'me', 'side_hug', id], ['wait', 0.8], ['say', id, a[1], 'shy'], ['do', 'me', 'kiss', id], ['fx', 'hearts'], ['wait', 1.2], ['fx', 'fade']] },
  { t: b[0], fx: { ['love_' + id]: 1, energy: 4 }, beats: [['do', 'me', 'laugh'], ['say', id, b[1], 'laugh'], ['wait', 0.6]] },
  { t: c[0], fx: { ['love_' + id]: 1, rep: 1 }, beats: [['cam', 'close', id], ['wait', 1], ['say', id, c[1], 'think'], ['do', 'me', 'hold_hands', id], ['wait', 1]] },
]]]]] };
export const EVES = Object.keys(EVE);

// ================================================================================ THE CITIES
const J = facts, LN = (l) => l.map(([scene, need, gap = 1]) => ({ scene, need: when(need), gap }));
/** fare, what the hub shows, who is there, what happens by itself (in half days), work, nights out, the doctor's prices, the thing only this city has. */
export const CITIES = {
  moscow: { n: 'Moscow', set: 'moscow', fare: 380, line: 'Eighteen below, three toasts, and one silhouette.', only: ['toast', 'A toast', 'Vodka, tea, and the truth'], loves: ['anya', 'maxim'], client: 'viktor', doctor: 'vera', party: 'mo_party', paz: 'mo_paz', need: when('done:m_neon'),
    body: ['body:hourglass', 'The Winter Hourglass', 640, 'Waist of a wasp, hips of a cello. Dr. Orlova says it very quietly.'], story: LN([['mo_land', ''], ['mo_katya', ''], ['mo_anya', ''], ['mo_vera', '', 2], ['mo_maxim', 'done:mo_snow'], ['mo_truth', 'done:mo_house', 1], ['mo_end', 'done:mo_ball', 0]]) },
  tokyo: { n: 'Tokyo', set: 'tokyo', fare: 460, line: 'One centimetre to the left, and a machine full of swans.', only: ['booth', 'Sticker booth', 'Photos with ears, stars and whiskers'], loves: ['sora', 'kenji'], client: 'tanabe', doctor: 'mori', party: 'to_party', paz: 'to_paz', need: when('done:m_atelier1'),
    body: ['body:curves', 'One Millimetre', 380, 'Dr. Mori sharpens the pencil first.'], story: LN([['to_land', ''], ['to_miyu', ''], ['to_sora', ''], ['to_mori', '', 2], ['to_kenji', 'done:to_still'], ['to_swap', 'done:to_neon'], ['to_end', 'done:to_mask', 0]]) },
  la: { n: 'Los Angeles', set: 'hollywood', fare: 420, line: 'Half a script, a heated metaphor, three takes.', only: ['film', 'The rushes', 'Film a clip by the pool'], loves: ['jax'], client: 'sterling', doctor: 'skye', party: 'la_party', paz: 'la_paz', need: when('done:m_swoonly'),
    body: ['body:bust', 'The Leading Lady', 820, 'Tuesdays at nine. Dr. Lang will need a signature for the cameras.'], story: LN([['la_land', ''], ['la_jax', ''], ['la_skye', '', 2], ['la_take', 'done:la_still'], ['la_cut', 'done:la_stunt'], ['la_end', 'done:la_carpet', 0]]) },
  mexico: { n: 'Mexico', set: 'mercado', fare: 340, line: 'The market sells everything twice. On Thursdays, one wish.', only: ['wish', 'Doña Itzel', 'Candles, cards and consequences'], loves: ['lucia', 'rafael'], client: 'aurelio', doctor: null, party: 'mx_party', paz: 'mx_paz', need: when('done:m_neon'),
    story: LN([['mx_land', ''], ['mx_wish', '', 1], ['mx_ximena', ''], ['mx_lucia', '', 2], ['mx_rafael', 'done:mx_altar'], ['mx_price', 'mx_w', 3], ['mx_mirror', 'mx_p', 2], ['mx_end', 'done:mx_night', 0]]) },
  rio: { n: 'Rio de Janeiro', set: 'rio', fare: 480, line: 'Three thousand dancers, four sweethearts, nine sequins.', only: ['samba', 'Samba school', 'Rehearse with the drums'], loves: ['bia', 'luana', 'caio', 'davi'], client: 'americo', doctor: 'moura', party: 'ri_party', paz: 'ri_paz', need: when('done:m_beach'),
    body: ['body:glutes', 'The Grand Finale, Carioca Edition', 760, 'Comes with a cushion and her brother’s phone number.'], story: LN([['ri_land', ''], ['ri_bia', ''], ['ri_luana', ''], ['ri_moura', '', 2], ['ri_jussara', 'done:ri_drill'], ['ri_wear', 'ri_j'], ['ri_wing', 'ri_w done:ri_sand', 2], ['ri_dawn', 'done:ri_parade', 0], ['ri_end', 'ri_d', 1]]) },
  ny: { n: 'New York', set: 'newyork', fare: 520, line: 'Four seconds, no chair, and a board three storeys high.', only: ['board', 'The board', 'Your own cover over the Avenue'], loves: ['june', 'theo'], client: 'harlan', doctor: 'adler', party: 'ny_party', paz: 'ny_paz', need: when('done:m_atelier2'),
    body: ['body:max', 'Are You Sure?', 2400, 'Dr. Adler does it well, and slowly, and asks three times.'], story: LN([['ny_land', ''], ['ny_june', ''], ['ny_adler', '', 2], ['ny_theo', ''], ['ny_sloane', 'done:ny_test'], ['ny_offer', 'done:ny_ave'], ['ny_board', 'ny_o', 2], ['ny_end', 'ny_up', 2]]) },
  shanghai: { n: 'Shanghai', set: 'shanghai', fare: 540, line: 'Clothes cut like ink, and a letter that came back.', only: ['tailor', 'Madame Lin', 'A dress that fits nobody else'], loves: ['lan', 'wei'], client: 'gu', doctor: 'zhao', party: 'sh_party', paz: 'sh_paz', need: when('done:m_mum'),
    body: ['body:curves', 'One Line', 360, 'Dr. Zhao draws it first. If you still like it after one tea, she talks.'], story: LN([['sh_land', ''], ['sh_xiaoyu', ''], ['sh_lan', ''], ['sh_zhao', '', 2], ['sh_wei', 'done:sh_fit'], ['sh_paper', 'done:sh_ink'], ['sh_gala', 'sh_p', 2], ['sh_end', 'done:sh_bund', 0]]) },
};
export const DONE_CITY = { moscow: 'done_moscow', tokyo: 'done_tokyo', la: 'done_la', mexico: 'done_mexico', rio: 'done_rio', ny: 'done_ny', shanghai: 'done_shanghai' };

const M = (city, id, n, by, type, brief, need, goal, reward, more) => ({ id, city, ch: 1, opt: 1, n, by, type, brief, need: when(need), goal, reward: J(reward), ...more });
/** Work abroad. The three steps of each arc, then what can be done again. */
export const MISSIONS6 = [
  M('moscow', 'mo_snow', 'Eyelashes, Six Arms', 'maxim', 'shoot', 'Outside, at eighteen below. Maxim photographs whatever lands on you.', 'mo_shoes', { shots: 5, brief: ['upper', 'fashion', 'back'], score: 50 }, 'cash=520 fame=1 energy=-16', { set: 'moscow' }),
  M('moscow', 'mo_house', 'The Winter House, Front Door', 'irina', 'show', 'They cast one silhouette, an hourglass. It pays double.', 'done:mo_snow !done_moscow', { venue: 3, rivals: 2, stars: 3 }, 'cash=1900 run=2 fame=2 energy=-20', { need: { done: 'mo_snow', notdone: 'mo_side', any: [{ own: 'body:hourglass' }, { own: 'body:max' }] } }),
  M('moscow', 'mo_side', 'The Winter House, Side Door', 'irina', 'show', 'The slower door. You go in as you are, and you had better be very good.', '', { venue: 3, rivals: 3, stars: 4 }, 'cash=900 run=2 fame=2 rep=2 energy=-20', { need: { done: 'mo_snow', notdone: 'mo_house' }, also: 'mo_house' }),
  M('moscow', 'mo_ball', 'The Winter Ball', 'irina', 'dance', 'Four hundred candles, one staircase, and everybody has already had a toast.', 'mo_truth', { set: 'mansion', steps: 'dance_show', moves: 14, score: 56 }, 'cash=1200 fame=2 run=1 energy=-18', { after: 'mo_end' }),
  M('moscow', 'mo_gig', 'Furs, Indoors, Thank God', 'irina', 'shoot', 'A catalogue for people who own a staircase.', 'mo_shoes', { shots: 4, brief: ['glamour', 'chair', 'fashion'], score: 50 }, 'cash=460 fame=1 energy=-14', { gig: 1, set: 'mansion' }),
  M('tokyo', 'to_still', 'Nine Seconds', 'rei', 'class', 'Stand. Then stand differently. Rei Kanda will know.', 'to_met', { teach: 'fashion', combo: 5, score: 60 }, 'cash=380 rep=1 skill=1 energy=-12', {}),
  M('tokyo', 'to_neon', 'Black on Neon', 'rei', 'shoot', 'Four garments a year. You are allowed to touch one.', 'done:to_still', { shots: 5, brief: ['fashion', 'back', 'action'], score: 56 }, 'cash=900 mag=2 fame=2 energy=-16', { set: 'tokyo' }),
  M('tokyo', 'to_mask', 'The Masked Number', 'miyu', 'dance', 'Two hundred lamps. The left hand is the peace sign. There is a forum.', 'to_swapped', { set: 'hall', venue: 2, steps: 'dance_stage', moves: 16, score: 58 }, 'cash=1100 fame=3 inf=1 energy=-20', { after: 'to_end' }),
  M('tokyo', 'to_live', 'Live from the Arcade', 'sora', 'live', 'Sora holds the phone. She says it is only a machine with opinions.', 'to_sor', { seconds: 40, hearts: 16 }, 'cash=420 inf=1 energy=-10', { gig: 1, set: 'tokyo' }),
  M('la', 'la_still', 'Stills by the Pool', 'marlowe', 'shoot', 'The poster comes first. Then the film has to look like it.', 'la_j', { shots: 5, brief: ['glamour', 'lying', 'back'], score: 52 }, 'cash=700 mag=1 fame=1 energy=-14', { set: 'hollywood' }),
  M('la', 'la_lead', 'The Drawing', 'sterling', 'shoot', 'The studio sent a drawing. If you look like the drawing, there is a percentage of the lunchboxes.', '', { shots: 5, brief: ['glamour', 'floor', 'boudoir'], score: 54 }, 'cash=2400 fame=3 rep=-1 energy=-16', { need: { done: 'la_still', any: [{ own: 'body:bust' }, { own: 'body:max' }] }, set: 'hollywood' }),
  M('la', 'la_stunt', 'One and a Half Storeys', 'jax', 'shoot', 'Action. It is all about the boxes.', 'la_shot', { shots: 6, brief: ['action', 'action', 'floor'], score: 56 }, 'cash=850 fame=2 energy=-20', { set: 'hollywood' }),
  M('la', 'la_carpet', 'The Carpet', 'marlowe', 'show', 'A searchlight, a carpet, two hundred cameras. Walk to the door of the cinema.', 'la_cutq', { venue: 1, rivals: 1, stars: 3 }, 'cash=1300 fame=3 inf=1 energy=-16', { after: 'la_end' }),
  M('la', 'la_gig', 'Sunglasses, Again', 'brandi', 'shoot', 'An advert for sunglasses. Brandi says you may stand on the left.', 'in_la', { shots: 4, brief: ['upper', 'glamour'], score: 48, with: ['brandi'] }, 'cash=520 inf=1 friend_brandi=1 energy=-12', { gig: 1 }),
  M('mexico', 'mx_altar', 'Marigolds', 'lucia', 'shoot', 'Eleven hundred flowers, one model, and a wall that is still wet.', 'mx_x', { shots: 5, brief: ['glamour', 'kneel', 'upper'], score: 52 }, 'cash=560 mag=1 fame=1 energy=-14', { set: 'mercado' }),
  M('mexico', 'mx_night', 'Saturday, With or Without a Shadow', 'ximena', 'dance', 'The whole square is coming. Whatever you do, do not look at the wall.', 'mx_m', { set: 'mercado', steps: 'dance_show', moves: 16, score: 58 }, 'cash=1200 fame=3 energy=-20', { after: 'mx_end' }),
  M('mexico', 'mx_gig', 'Dresses That Remember', 'itzel', 'show', 'Doña Itzel’s own dresses. One of them hums.', 'mx_w', { venue: 0, rivals: 1, stars: 2 }, 'cash=420 run=1 energy=-14', { gig: 1 }),
  M('rio', 'ri_drill', 'Let Go of Your Knees', 'thais', 'dance', 'Rehearsal. Three hundred drums. They can hear you thinking.', 'ri_l', { set: 'rio', steps: 'dance_samba', moves: 14, score: 52 }, 'cash=300 walk=1 energy=-18', {}),
  M('rio', 'ri_sand', 'Hardly Anything, on Sand', 'bia', 'shoot', 'Swimwear for people who find swimwear too much.', 'ri_j', { shots: 5, brief: ['back', 'lying', 'action'], score: 52 }, 'cash=780 mag=1 fame=2 energy=-14', { set: 'beach' }),
  M('rio', 'ri_float', 'Top of the Float', 'americo', 'shoot', 'The very top. They want an exit people talk about until Easter.', '', { shots: 5, brief: ['back', 'action', 'glamour'], score: 54 }, 'cash=2100 fame=3 charm=1 energy=-16', { need: { done: 'ri_drill', any: [{ own: 'body:glutes' }, { own: 'body:max' }] }, set: 'rio' }),
  M('rio', 'ri_parade', 'The Avenue', 'thais', 'dance', 'Seven hundred metres. Eighty thousand people. Nobody walks in a straight line.', 'ri_x', { set: 'hall', venue: 4, steps: 'dance_samba', moves: 20, score: 58 }, 'cash=1500 fame=5 charm=2 energy=-26', { after: 'ri_dawn' }),
  M('rio', 'ri_gig', 'Kiosk, Two Shows', 'luana', 'dance', 'Until the ice runs out.', 'ri_l', { set: 'rio', steps: 'dance_bar', moves: 10, score: 48, with: ['luana'] }, 'cash=360 friend_luana=1 charm=1 energy=-14', { gig: 1 }),
  M('ny', 'ny_test', 'One I Haven’t Seen', 'bianca', 'shoot', 'Six pictures. She will look at each of them for one second.', 'ny_j', { shots: 6, brief: ['fashion', 'upper', 'glamour'], score: 60 }, 'cash=900 mag=2 fame=1 energy=-16', {}),
  M('ny', 'ny_ave', 'Fifth, at Rush Hour', 'bianca', 'show', 'She has closed four blocks. Sloane walks behind you. Close behind you.', 'ny_s', { venue: 3, rivals: 3, stars: 4 }, 'cash=1600 run=2 fame=3 energy=-20', {}),
  M('ny', 'ny_gig', 'Shampoo on Eleventh', 'june', 'shoot', 'It is only for shampoo. June hangs it herself.', 'ny_j', { shots: 4, brief: ['back', 'upper'], score: 50 }, 'cash=640 fame=1 energy=-12', { gig: 1, set: 'newyork' }),
  M('shanghai', 'sh_fit', 'The Envelope', 'lin', 'design', 'Madame Lin has pinned the letter. Now she would like to see what you would put it in.', 'sh_x', { outfits: ['qipao', 'column', 'slitgown'], theme: 'The Envelope', score: 52 }, 'cash=500 rep=1 energy=-10', {}),
  M('shanghai', 'sh_ink', 'One Stroke', 'xiaoyu', 'shoot', 'Two of you, white paper, one line. Who is the stroke?', 'done:sh_fit', { shots: 5, brief: ['two'], score: 52, with: ['xiaoyu'] }, 'cash=880 mag=2 friend_xiaoyu=1 energy=-14', { set: 'shanghai' }),
  M('shanghai', 'sh_bund', 'The Bund, Last Look', 'lin', 'show', 'The river, the lights, one seam that can still be undone.', 'sh_g', { venue: 3, rivals: 2, stars: 4 }, 'cash=1700 run=2 fame=3 energy=-20', { after: 'sh_end' }),
  M('shanghai', 'sh_gig', 'Tea and Cloth', 'lan', 'shoot', 'Silk by the metre, tea by the pot.', 'sh_l', { shots: 4, brief: ['chair', 'fashion'], score: 48 }, 'cash=440 energy=-10', { gig: 1, set: 'shanghai' }),
];
// ================================================================================ TOASTS
/** Before any work in Moscow somebody lifts a glass. How much, and what it does to the evening. */
export const TOAST = { say: ['To the cold! It keeps the flies honest.', 'To the work! May it end.', 'To your mother! Whoever she is, she did well.', 'To the bear. He knows why.', 'To those at sea!'],
  ways: [['Drink it, and the next one', 'The knees go soft, the nerve goes up', 2], ['Just the one', 'Warm hands, straight line', 1], ['Tea, with a lot of jam', 'Clear head. Somebody will be offended for a minute.', 0]] };
/** What the vodka does at work: points, how the picture tilts, energy. */
export const TIPSY = [null, { sum: 1, sway: 0.1, say: 'Warm hands. Everything is slightly funnier than it should be.' }, { sum: 1, sway: 0.35, say: 'The floor has a wave in it. It is a friendly wave.' }, { sum: -1, sway: 0.7, say: 'There are two photographers. She is being nice to both.' }, { sum: -3, sway: 1, say: 'She introduces herself to a coat stand. The coat stand is charmed.' }];
/** What people say the morning after, by how much there was. */
export const EPILOGUE6 = [{ scene: 'epi_cards', no: [], need: [{ done_moscow: true }, { done_tokyo: true }, { done_la: true }, { done_mexico: true }, { done_rio: true }, { done_ny: true }, { done_shanghai: true }] }];
