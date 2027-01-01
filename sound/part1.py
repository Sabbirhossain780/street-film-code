from instruments import *
add,rng=start(60.5)
for i in range(12):add(i*4.9,pad(P[i%4],6.6,1.6,1.9),.095)
add(2.1,air(4,150,2600),.16);add(5.9,sub(),.3)
for k in range(110):add(5.85+1.7*(k/110)**.7,tick(rng.uniform(1600,4200)),.04,rng.uniform(-.9,.9))
add(8.9,air(2.1,200,2600),.13);add(10.4,air(.9,400,3000),.07,.7);add(11.2,bell(74),.1,-.5);add(11.9,bell(69,1.2),.06,.5);add(12.8,bell(71,1.2),.06,.6)
add(13.4,air(1,300,2500),.08);add(14.3,air(1.8,150,2400),.14);add(17,air(1.6,120,1200),.09)
def drops(t,ms,late):
    for j in range(6):
        add(t+.3+j*.09,tick(620+j*40),.12,j/3-.9);add(t+late+j*.13,bell(ms[j%len(ms)],.9),.045,j/3-.9)
drops(18.1,[62],.32);add(20,air(2,150,2400),.13);add(21.6,sub(1.2),.16);drops(22.5,[62,64,66,69],.8)
add(24.7,air(1.9,150,2400),.13);add(26.2,sub(1.2),.16);drops(27.1,[78],1);add(28.4,bell(86,2),.08)
add(29.9,air(1.9,200,2600),.13)
for k in range(80):add(31.75+2*k/80,tick(3600*.985**k+500),.045,rng.uniform(-.9,.9))
add(33.9,bell(76),.07);add(35.4,air(2,200,2400),.13);add(37.2,sub(1.2),.22);add(38.2,air(1.1,500,2600),.07);add(39.2,bell(81),.09)
for k in range(30):add(39.7+k*.045,tick(1500+k*50),.04,k/15-1)
for k in range(16):add(42.2+k*.17,tick(700+(k%4)*180),.09,(k%4)/2-.75);add(42.95+k*.17,bell([62,66,69,74][k%4],.6),.04,k/8-1)
add(45.3,bell(78,2),.09);add(45.3,sub(1.4),.22);add(47.3,air(1.2,300,2500),.08)
for c,b in((49.3,1900),(53.2,1100)):
    for k in range(40):add(c+k*.022,tick(b+k*20),.03,k/20-1)
add(50.4,bell(81,1.8),.1,.4);add(54.3,bell(61,1.8),.1,.4);add(56,air(1.5,200,2600),.11);add(57.9,bell(74,2.4),.08);add(58.2,bell(86,2.2),.07,.4);add(58,sub(1.6),.25)
finish('part1.wav')
