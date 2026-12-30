S=../src
x(){ mkdir -p raw/$1; ffmpeg -v error -y -ss $3 -t $4 -i $S/$2.mov -vf "$5" -start_number 0 raw/$1/%04d.png; echo $1 $(ls raw/$1|wc -l); }
x back 608418666 4.45 3.0 "fps=25,eq=gamma=2.0:saturation=1.1,crop=1080:1080:'min(max(0,200),840)':0" &
x stand 1992842451 1.0 5.9 "fps=30,crop=1080:1700:0:0" &
x roll 333897555 16.6 4.2 "fps=30,crop=1200:760:300:300" &
x top 1845603422 1.2 3.6 "fps=30,crop=1080:1150:0:600" &
x trot 224425466 1.9 3.2 "fps=30,crop=1500:1080:0:0" &
x sit 457983834 0 5.44 "fps=30,crop=640:560:800:260" & wait
