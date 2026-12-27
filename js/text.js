'use strict';

/* ================= ALL THE WORDS ON THE PAGE ================= */
/* {old} and {new} become the two years.
   oldStory: each year can have its own memories. "any" is told when a year has no list of its own.
   To write the memories of 2027, copy the 2026 list, rename it to 2027 and change the lines (in bn and en).
   art is the picture (see ART in main.js), cap is the caption under it. */
const TEXT = {
    bn: {
        lead: '{old} এবার বিদায় নেবে',
        sub: 'স্বাগতম! যাওয়ার আগে ওর কিছু বলার আছে।',
        begin: '{old}-কে ডেকে তোলো',
        next: 'তারপর?', skip: 'বাদ দাও', last: 'শুরু হোক!', light: '{new} শুরু করো',
        frames: ['সেমিস্টার', 'নতুন ব্যাচ', 'ইভেন্ট', 'ট্যুর', 'স্কিল', 'ক্লাব?', '?'],
        oldStory: {
            2026: [
                { t: 'অ্যাঁ? সবাই এসে গেছেন! আমি {old}। এবার আমার যাওয়ার পালা।' },
                { t: 'জানুয়ারি থেকে ডিসেম্বর, কত স্মৃতি! সব জমিয়ে রেখেছি।' },
                { t: 'পিঠা উৎসবের কথা মনে আছে? গরম পিঠা, হাসি আর আড্ডা। কী মজাই না হলো!', art: 'pitha', cap: 'পিঠা উৎসব' },
                { t: 'চেনা ব্যাচ, চেনা মুখ। জমিয়ে আড্ডা, মজা আর মিলেমিশে গল্প, এই তো বন্ধুত্ব!', art: 'friends', cap: 'বন্ধুত্ব' },
                { t: 'একজন প্রিয় ম্যাডাম বিদায় নিলেন, তাঁকে খুব মনে পড়বে। নতুন ম্যাডামও এলেন, সবাই তাঁকে আপন করে নিল।', art: 'farewell', cap: 'বিদায়' },
                { t: 'মিটিং বসল, স্যার সবার কথা শুনলেন, অনুমতিও দিলেন। তাঁর প্রতি রইল শ্রদ্ধা আর ভালোবাসা।', art: 'meeting', cap: 'মিটিং' },
                { t: 'কয়েক দিনের আনন্দভ্রমণ! পথের গান, নতুন জায়গা আর অফুরন্ত মজা।', art: 'tour', cap: 'ট্যুর' },
                { t: 'রাত জেগে বানানো প্রজেক্ট যেদিন সবাই ঘিরে দেখল, সেদিন সব কষ্ট মিষ্টি হয়ে গেল। কেকের চেয়েও বেশি!', art: 'cseday', cap: 'CSE Day' },
                { t: 'র‍্যালির ভিড়ে হাসি, কনসার্টের আলোয় হাজারো মুখ। দিনটা ফুরিয়ে গেল, রেশটা ফুরায়নি।', art: 'rally', cap: 'EBAUB Day' },
                { t: 'পুরস্কার হাতে কী খুশি! বাকিদের জোর হাততালি, আর স্যার-ম্যাডামদের মুখে গর্বের হাসি।', art: 'prize', cap: 'পুরস্কার' },
                { t: 'আমাদের টিম ICPC-তেও গিয়েছিল। ফল যা-ই হোক, সাহস করে অংশ নেওয়াটাই Accepted!', art: 'icpc', cap: 'ICPC' },
                { t: 'পড়াশোনা, সেমিস্টার আর পরীক্ষা, পুরো পথে স্যার-ম্যাডামরা পাশে ছিলেন। তাই বছরটা এত সুন্দর করে শেষ হলো। ধন্যবাদ আপনাদের!', art: 'batch', cap: 'সেমিস্টার' },
                { t: 'কিছু মুখ হয়তো আর রোজ দেখা হবে না, কিছু আড্ডা আর ফিরবে না। তবু সবটা মনে থেকে যাবে।' },
                { t: 'এই সুন্দর দিনগুলো সঙ্গে নিয়ে যাচ্ছি। আমাদের আর দেখা হবে না। সবাই ভালো থাকবেন। বিদায়!', cry: true }
            ],
            any: [
                { t: 'অ্যাঁ? ও, তোমরা এসে গেছ! আমি {old}। এবার আমার যাওয়ার পালা।' },
                { t: 'জানুয়ারি থেকে ডিসেম্বর, কত ক্লাস করলে! কোনোটায় মন ছিল, কোনোটায় শুধু হাজিরা।', art: 'class', cap: 'ক্লাস' },
                { t: 'ক্লাস শেষে চা আর আড্ডা। পাঁচ মিনিট বলে বসতে, উঠতে দুই ঘণ্টা পর।', art: 'adda', cap: 'আড্ডা' },
                { t: 'কেউ পুরস্কার পেয়েছ, বাকিরা হাত লাল করে তালি দিয়েছ।', art: 'award', cap: 'পুরস্কার' },
                { t: 'পড়াশোনা, সেমিস্টার আর পরীক্ষা, পুরো পথে স্যার-ম্যাডামরা পাশে ছিলেন। তাই বছরটা এত সুন্দর করে শেষ হলো। ধন্যবাদ আপনাদের!', art: 'batch', cap: 'সেমিস্টার' },
                { t: 'তোমাদের জন্য পরিবারের মানুষগুলোও কত হেসেছে। এটাই আমার সবচেয়ে প্রিয় ছবি।', art: 'family', cap: 'পরিবার' },
                { t: 'এই সুন্দর দিনগুলো সঙ্গে নিয়ে যাচ্ছি। আমাদের আর দেখা হবে না। ভালো থেকো। বিদায়!', cry: true }
            ]
        },
        newStory: { any: [
            { t: 'আসসালামু আলাইকুম! আমি {new}। একটু জোরে নামলাম, সরি! এই খালি ফ্রেমগুলো আপনাদের সবার জন্য।', frames: true },
            { t: 'নতুন সেমিস্টার, নতুন ব্যাচ! আজকের জুনিয়র কাল সিনিয়র হয়ে নতুনদের হাত ধরবে।', draw: [0, 1] },
            { t: 'নতুন ইভেন্ট, নতুন ট্যুর, আর স্যার-ম্যাডামদের সঙ্গে আরও অনেক সুন্দর স্মৃতি, ইনশাআল্লাহ।', draw: [2, 3] },
            { t: { 2027: 'নতুন স্কিল, নিজেদের বানানো প্রজেক্ট! ICPC-তে আবার যাবে আমাদের টিম, এবার বেলুন নিয়ে ফিরবে, ইনশাআল্লাহ।', any: 'নতুন কিছু শেখা হবে। আজ যেটা কঠিন, একদিন সেটাই সহজ লাগবে।' }, draw: [4] },
            { t: { 2027: 'একটা ক্লাবও চালু হতে পারে, যেখানে সিনিয়ররা শেখাবে আর জুনিয়ররা সাহস পাবে।', any: 'ক্লাব নিয়ে আইডিয়া আছে? এখন থেকেই জমিয়ে রাখো।' }, draw: [5] },
            { t: 'আর শেষ ফ্রেমটা? ওখানে কী আসবে, তা আল্লাহই ভালো জানেন।', draw: [6] },
            { t: 'চলুন, শুরু করি! সবার জন্য রইল দোয়া আর শুভকামনা।' }
        ] },
        to: 'সকল শিক্ষক ও শিক্ষার্থীকে',
        letter: {
            teachers: 'শ্রদ্ধেয় শিক্ষকবৃন্দ,',
            toTeachers: 'আপনাদের স্নেহ, দিকনির্দেশনা আর ধৈর্যই আমাদের প্রতিদিন গড়ে তুলছে। আপনাদের প্রতি রইল গভীর শ্রদ্ধা ও কৃতজ্ঞতা।',
            students: 'প্রিয় শিক্ষার্থীরা,',
            toStudents: 'নতুন বছরে বড় স্বপ্ন দেখো, মন দিয়ে শেখো, একে অন্যের হাত ধরে এগিয়ে যাও।',
            all: '{new} আমাদের সবার জীবনে সুস্থতা, সাফল্য আর শান্তি বয়ে আনুক।'
        },
        hint: 'আকাশে চাপলে আতশবাজি, ফানুসে চাপলে শুভকামনা।',
        wishes: [
            'এই সেমিস্টারটাই হোক তোমার লাকি সেমিস্টার', 'CGPA উঠুক, টেনশন নামুক', 'নতুন ক্লাব খুলুক, সামনে থাকো তুমি',
            'প্রথম কম্পাইলেই কোড চলুক', 'এথিক্যাল হ্যাকার হও, সবার সিস্টেম নিরাপদ রাখো', 'যা পড়বে, পরীক্ষার হলেও মনে থাকুক',
            'নতুন রুটিন, নতুন সকাল, নতুন তুমি', 'কারণ ছাড়াই খুশি থাকার মতো অনেক দিন আসুক', 'প্রথম ইন্টার্নশিপের মেইলটা আসুক',
            'প্রজেক্ট ডেমোর দিন সবকিছু ঠিকঠাক চলুক', 'ভাইভায় জানা প্রশ্নটাই আসুক', 'গ্রুপ প্রজেক্টে সবাই কাজ করুক, সত্যি সত্যি',
            'হ্যাকাথনের ট্রফিটা এবার আমাদের ডিপার্টমেন্টে আসুক', 'বাবা-মা গর্ব করে তোমার কথা বলুন', 'সকালের ক্লাসেও ঘুম না আসুক',
            'এমন বন্ধু পাও, যে নোটও দেয়, সাহসও দেয়', 'ব্যাকলগ শূন্য, আত্মবিশ্বাস পূর্ণ', 'যে স্কিলটা শিখবে ভেবেছিলে, এবার শেখা হোক',
            'তোমার বানানো অ্যাপ হাজার মানুষ ব্যবহার করুক', 'প্রথম রিসার্চ পেপারটা ছাপা হোক', 'শিক্ষকদের দোয়া সবসময় সঙ্গে থাকুক',
            'মন খারাপের দিনে কেউ এক কাপ চা এগিয়ে দিক', 'Wrong Answer কমুক, Accepted বাড়ুক', 'নতুন ব্যাচের প্রিয় সিনিয়র হও'
        ],
        clock: (y, d, t) => `<b>${y}</b> আসতে ${d ? d + ' দিন ' : ''}${t}`,
        share: 'শেয়ার', replay: 'আবার দেখো', mute: 'শব্দ বন্ধ করো', other: 'EN', otherLabel: 'Switch to English',
        /* What goes into the chat, above the link */
        message: 'হ্যাপি নিউ ইয়ার {new}! 🎆\nযাওয়ার আগে {old} কিছু কথা বলতে চায়। CSE, EBAUB-এর সকল শিক্ষক ও শিক্ষার্থীর জন্য। সাউন্ড অন রেখে দেখবেন:',
        copied: 'মেসেজসহ লিংক কপি হয়েছে। এবার চ্যাটে পেস্ট করো।',
        copy: 'লিংকটা কপি করো: ',
        offline: 'পেজটা এখনো শুধু তোমার ডিভাইসে আছে। আগে অনলাইনে তোলো (Netlify বা GitHub Pages), তারপর এই বাটনেই পাঠানোর লিংক পাবে।'
    },
    en: {
        lead: '{old} is about to leave',
        sub: 'Welcome! It has something to say before it goes.',
        begin: 'Wake {old} up',
        next: 'Next', skip: 'Skip', last: "Let's begin", light: 'Start {new}',
        frames: ['Semester', 'New batch', 'Event', 'Trip', 'Skill', 'Club?', '?'],
        oldStory: {
            2026: [
                { t: 'Huh? Everyone\'s here! I\'m {old}, and it\'s my turn to go.' },
                { t: 'January to December, so many memories! I kept them all.' },
                { t: 'Remember the pitha festival? Warm pitha, laughter and adda. What fun that was!', art: 'pitha', cap: 'Pitha fest' },
                { t: 'A familiar batch, familiar faces. Long adda, jokes and everyone getting along. That is friendship!', art: 'friends', cap: 'Friends' },
                { t: 'A much loved madam said goodbye, and she will be missed. A new madam came, and everyone made her welcome.', art: 'farewell', cap: 'Farewell' },
                { t: 'We held a meeting. Sir heard everyone out and gave his permission. Our respect and love to him.', art: 'meeting', cap: 'Meeting' },
                { t: 'A few days of Anandabhraman! Songs on the road, new places and endless fun.', art: 'tour', cap: 'Tour' },
                { t: 'The day everyone gathered round the projects we stayed up to build, all the hard work turned sweet. Sweeter than cake!', art: 'cseday', cap: 'CSE Day' },
                { t: 'Laughter in the rally, a sea of faces in the concert lights. The day ended, but the feeling has not.', art: 'rally', cap: 'EBAUB Day' },
                { t: 'So happy with a prize in hand! Loud applause from the rest, and proud smiles from our teachers.', art: 'prize', cap: 'Prizes' },
                { t: 'Our team went to ICPC too. Whatever the result, daring to take part was Accepted!', art: 'icpc', cap: 'ICPC' },
                { t: 'Classes, semester and exams: our teachers stood by us all the way. That is why the year ended so well. Thank you!', art: 'batch', cap: 'Semester' },
                { t: 'Some faces we may not see every day, and some addas will not come back. Still, we will remember it all.' },
                { t: 'I\'m taking these good days with me. We won\'t meet again. Look after each other. Bye!', cry: true }
            ],
            any: [
                { t: "Huh? Oh, you came! I'm {old}, and it's my turn to go." },
                { t: 'January to December, so many classes. Some had your attention. Some only had your attendance.', art: 'class', cap: 'Class' },
                { t: 'Then cha and adda. You sat down for five minutes and got up two hours later.', art: 'adda', cap: 'Adda' },
                { t: 'Some of you won awards. The rest clapped until their hands were red.', art: 'award', cap: 'Award' },
                { t: 'Classes, semester and exams: our teachers stood by us all the way. That is why the year ended so well. Thank you!', art: 'batch', cap: 'Semester' },
                { t: 'You made people at home smile. That one is my favourite picture.', art: 'family', cap: 'Family' },
                { t: "I'm taking these good days with me. We won't meet again. Look after each other. Bye!", cry: true }
            ]
        },
        newStory: { any: [
            { t: 'Assalamu alaikum! I\'m {new}. Sorry, I landed a bit hard! These empty frames are for all of you.', frames: true },
            { t: 'A new semester, a new batch! Today\'s juniors will be seniors, helping the newcomers along.', draw: [0, 1] },
            { t: 'New events, new tours, and many more lovely memories with our teachers, insha’Allah.', draw: [2, 3] },
            { t: { 2027: 'New skills, projects of your own! Our team will go to ICPC again, and come back with a balloon, insha’Allah.', any: 'You will learn new things. What feels hard today will feel easy one day.' }, draw: [4] },
            { t: { 2027: 'A club may start too, where seniors teach and juniors find courage.', any: 'Got ideas for a club? Start collecting them now.' }, draw: [5] },
            { t: 'And the last frame? Only Allah knows what will fill it.', draw: [6] },
            { t: 'Let\'s begin! Prayers and good wishes to everyone.' }
        ] },
        to: 'to every teacher and student',
        letter: {
            teachers: 'Respected teachers,',
            toTeachers: 'your care, guidance and patience shape us every day. You have our deep respect and gratitude.',
            students: 'Dear students,',
            toStudents: 'dream big in the new year, study with your heart, and help each other forward.',
            all: 'May {new} bring all of us good health, good results and peace.'
        },
        hint: 'Tap the sky for fireworks. Tap a fanush for a wish.',
        wishes: [
            'May this be your lucky semester', 'CGPA up, tension down', 'May a new club open, with you in front',
            'Code that runs on the first compile', 'Become an ethical hacker and keep us safe', 'What you study stays with you in the exam hall',
            'New routine, new mornings, new you', 'Many days of being happy for no reason', 'That first internship email arrives',
            'Everything works on project demo day', 'The viva question is the one you know', 'Everyone in the group project works. Really.',
            'The hackathon trophy comes to our department', 'Your parents talk about you with pride', 'Wide awake, even in the morning class',
            'A friend who shares notes and courage', 'Zero backlog, full confidence', 'You finally learn that one skill',
            'A thousand people use the app you built', 'Your first research paper gets published', "Your teachers' prayers stay with you",
            'On a bad day, someone hands you a cup of cha', 'Fewer Wrong Answers, more Accepted', "Be the new batch's favourite senior"
        ],
        clock: (y, d, t) => `<b>${y}</b> in ${d ? d + 'd ' : ''}${t}`,
        share: 'Share', replay: 'Watch again', mute: 'Mute sound', other: 'বাংলা', otherLabel: 'বাংলায় দেখো',
        message: 'Happy New Year {new}! 🎆\n{old} has a few words to say before it goes. For every teacher and student of CSE, EBAUB. Best with the sound on:',
        copied: 'Message and link copied. Paste them in a chat.',
        copy: 'Copy this link: ',
        offline: 'This page is only on your device. Put it online first (Netlify or GitHub Pages work), then this button gives you a link to send.'
    }
};

/* The name painted on the wall and shown in the browser tab */
const DEPT = 'Dept. of CSE, EBAUB';

/* A personal card: add ?to=Name to the link, and the name shows under "Happy New Year" */
const TO = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 28);
if (TO) { TEXT.bn.to = TO; TEXT.en.to = TO; }
