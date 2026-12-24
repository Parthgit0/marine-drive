// Cycle hire terminal: a curved blue-grey slab with a red cap. Front (-z): touch screen, keypad, card slot, ticket tray. Back (+z): street map.
export const meta = {
  id: 'dock_terminal', name: 'Cycle hire terminal',
  about: 'London\'s cycle hire scheme opened on 30 July 2010. The bikes were soon nicknamed after Boris Johnson, the mayor at the time.',
  kind: 'street',
};

// Central London drawn from the game's own OpenStreetMap streets: 4 m steps packed as characters (made by work/dock_terminal/extract.mjs).
const CH = '#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~';
const MAP = {"a":"%I%3j~jykxjyjxXcYxXx[m[lRmRlU]_cV|M[ *z)hIJ>JBQ@XIXI^OkJY1h0g/p/o (A+HNUSVYPSJMO>QK>IQ/f/g.f/fFXSUZLTLoAo@ &=+<kC +y%1gielg~XrXrVyWxVyUyQtPZL]SdQrPrTeP}O}P~O}P}O}GSGM;4;4;4A9@9GEDHMAGNLTOaAhAq@pRXeXUWLYFYLPEG(O&O(O&OMUObNV-i,i-i;Y/Y0X/Y (L%3lulultluW]^|^iar_sar &Z&%;b;b &}&Vk@k? -M+p1@DF;R;Q9X*k*jGT -J.v<7<7MIOC -E([-@,?)K:L:L2N0V/W0V9S-[8S7S([&[=R*W*W*W*W (u%k]J}A~B}A -G%a7P4W3V0T/S.[,c+b,c2n-m,l %w.{FKQ5LDJF6?)=ED (.(T[osNvBw4 *%*8_oftfuetftR^ ){(Z/sHe>h *_-SkkzsZ~YmYlQuQt ,k(/RWXQfZY;mA +,(%T[ak_jZlZ| -K&W=[ &x-}STMkSZW]SdUtTsRmQm ,s/%]:[: *&(5SLC(QH +r-,JWM[QbL_CkCkUg (F-aVTbSTTUlUlRsVoUnRsQs (7*7jD +C%wQM]AY6X6 %&**i{YYiWmL_j_jbu ,J(5+K+J &J+PmDiUiUWU &e+B=1=0BRAO:W<LGIE;E: ,i&x)gHw=jKhUj (f(jAWJg=o<n6d6dF[EdL_GZOX4b4c4b (U(oWAE:E:5&4%5&4% *z)hbLYHhEiLiK *Z,zl+[EjQ )I%>6[6[(oQXls ([&=y7 +E.3o^pXpjojscrc **-SlS &3.u^q^btRtRsQtRyXyXeD ,].1PXMS1U0T (C+RVXWgXnWmSoRnNw (L*}NZUgGX *%*84e3d)s)r )+-OP?U8X.Y.X.c3b3r0rCqCpLoKvQvQvRvQvQ &2&J2f1f2f?W )v(RRXezdy *+(z^q^q *e%1gugu^t]t^t ,>.Z)c)b)c)b%^KV (Z-fUJS,R+L)J;J: ,y+/R/S/R/ +0,3B9B9;&;(;& *x-ma] *[-HUXMXHWKQ ,p.4RUZY (Q*kQ2N.q?i=^B )>#z[lZl ,z+=Ps )q(FJ7J7HI )R&u^Jh= (K+J}a}a -D*/PbbQ +|%oZ_XvWuXv ,8(LW>YF );)IIQ@<?AG@ (_-wQ9 )_/cVIP;TAe%YFiC^BUCV+ &p.(x;eJ )*-@Ob ,}*09^/S *.*Eh} %B,/B:A9 ,|*)^LgNTW #y(trLqLrL (s(A[o -7&cZfPU %5+0t@t?]? )_/XH| -L.0-UAP ,^.3VU_R +v-4GA )H+f9K &3.uCWIQSSRO *t-gBAOI (q/SQA -8(T+? %;0%<A -8&~*c %w.}Aq@qAq +p)D@V -H)yAQ<Y #p+AhD &F+S<^ %N%>cG *Z/<_K ,o+SeV )n/X@O )d/NMe -E%RD2","b":"(l+*1T *1)0EWDjDj=b +1%E:. *O&m.b +2%F^hPdNWJT +%%[eIt*VO +)%9A] *U&9G4oInI )R&&nCmCiJ *J%lH:H9 &p&C;c:b *e&*I;H: *B%<^ldR +5%-ffl[l[jL )K&P*n)m._.^ )~%BYkXk (~&mA:@: )?&}A: -E&M+LH=?8G97;LS *z%j[h *]%3bnam )Q%;aLYg ((%34gN[.i.i *Z&*K@ (u%P]e +j,PG2<% +T%]YPWe +w%lV; ,(%Q^j^ibtas -:%6*qNN +y%1H^Rd -.)@Q@TKXI^N +P,XGQ?MAJOM %&&:r<r; *-(LoHnGcyby +S({6Z5YCF +6(TC2 %c)%qC %c)#.c.b %G(n^s^r &*%71h2i1h (}(^jliktisi )S),}[ (<)PeL (#(VPLz@ )s).[GYM )j(jD@G8 (g(/kA (^(;v: )1(1?7 )]*,[VZa ,E+TK:JMKRKSRV ,v%)OkT[ ,|%Z]K^h -F%W=U -.%>?< %G&uczcyf{e{it (7(7aj )9(AHB )P(+8d +2+zpC )o&6h| *1&IG:VN_MZj +Z,KLA[L +g,G5Z -G.G8Z -L+?FSPy %x*(&wAV %U*Dd{ *j-xCXM_ %A)fVLjFiE>)=) ,i%4]_ ,p%ebjbj %p*/>0 %Z)Uo~ (Q)Iq9p8 )s&XB9A8 ,]&}MmJjWien ,h,hQh ,o(l7WBNQN ,D(iSIAH ,B(xHOOY +h(NjQ +H(BE<QI +_(IKQSa +V(XjN +j(-O| -7&c)h *L)9@W +A)R&^ #x-G^fXUxKxKxKxK[PkUjT ,Y.941 ,(.#ni ->%uYg -4&9dH ,s&=}; -)&%hF ,2-QF_FpFp ,,-u(@ %#(ZxGxF ,4%u]iZ~ +w&>wJiG ,Q%zAY ,8%r1e8Z8Y ,W&X9W8V +{&U=WP| *n&i4V *v((J8 )h&~}8PJMP;[ )j(+iJ *U&:YjYj -H(fBJ %v)+2b &(/EC3 (K(TIYAX &v)&hBXQ )7*hC:B:-C )G)R:f (S)&SPmq (N*&;R (O)LOi (M)d@? (n)o50 (q)D3X %F,p7( )9(x:i (P)IT/NO *^)XOcUX *;%S?S &B*e(j(i(j &9*YG@ &4)b9b (()R@O %n)Mcp %g)Q]hYN (N)JDC )I&zen )F(SZ[9j *h-5AC +])uhJTMYP (M)kHP;> (B)i?P &4%n>4=3 -+.4OAhC %x(8JEHT )W%e]g %.&6fnen )u*(DI;2<A -4+5^SR[ ,>.ZmEk< *z%R9V +Z.*gY ,7-XEsEr +s-Jg] %&-*y9x8y9x8y9bC (>+OL]=a ,%,CWe )L&2ak_j *~(v)fH[ &,)&I6C/B.FF %o(ZC/B/ %Q(NE>J@ %C(A/[ %L%sFA +O)CH2 -=-~E@ +z)AkN}R|RfW *()VDnFY )d)gtg %;(oH; -3)}O= *3%tjI *i(A._.^ *2))uDuC %Q*yHB *a)qlH -E(|Ku ,B%nZc (K(T_g ,D-kE_ ,j%Q3e -+(>^[TXOV -2)LiPSM *A%w]t %-%Wt8 %E&%D; %N)oE9 *]&O1_ -?.1ahTP &9))J@ *C(|E7D6 **(rHUJY *t+uw@vAw@dQgGuRUT %m%OKVX[ +i-7DKIR;h;g5I +d*>PCG-N< +7(]OIWMNNMS )F(S@d )I*:s9 )D)?BA;g4hDcSj *.)ZVHKCFJ )@(^EC ,6+YI9 +o+oZi &a+|<a %;(DQWaQ +I&VjIjI *d&5ZjYjLT *a%V]k]j ,e+RQ7 ,j(K>P ,((iMMS;R: (p&0djcj -+*=QGIP )c(afD &J+PD= )9,@5I +K*>NFDR,^F^ %)*.o?o? &~)H@] &v)iH= )D))o. ,%&eJ1D) +_-<(p>g *o-cWK^RUK *L-@Hh )>&Yej +i%LSn +~(e,S (f(JXZ[K &J,0hC %K(PIB24 -7/w_i -B*2OXLT?R %n%_bF (7+[KSE] ,U,f?Z -E,])P -9.6ad ,Q(TF<FN ,E(?^h","c":")x*=gx %m+fiFRMD::^QVes %K,0k} &w-EV+Z=SEI+:> *K&a]y &*%Mp~o} &U%Wmymy *t+uAaCiCwLj ,U,fM<U?I1H0 &n(%o= +N%dc^ (f%2=Y *6%;I> (_/JRkRjcQ &)(,=2=1=2 %{&zfC9-9-8,9- %F&Yn@n? ,})o)Q)P ,9*&qR ,})[DPPf &I(pIVXedKRNIAHS &m)SH;H; &i)pC1C0 &9))dzcy &H)KmC -F-%2U1UMOPH #~/[v,^?NC.OIX %D0#;% %I/ugb %8/G_m]W %-.mX_VQaiabZV %M/.ZW[Q]9 %#.uly %,/S8* (^,k5O &#0D]8]7^@UP ,3+p9a &}&V+m &U&rgr &i(8|6 ,S,4cMfR ,f/cU;X@:FY? &|(?D:C: -1+s:PAaLQO;O; *C,rjY -,//HiG| -8/6KaL| -B/:NlNk -H/#Gf --0.IDNF ,M/d4p +a/bnSmR^U ,%/{g; +l/yfe ,./r>PE]HQ -E,;BRQ;LD *G0:h7g6z,J@ +h,IvHvG +P.g&L %E*+cl &/*HNN8S7- *r.@7C %4*(kx %S)lhu )r*JUYOUY_ *0*eJN:[,o &?*2bt &m)S:a:a ,S,DfSRj )z%m^o ,@,P;W;W ,G,b<ZK= )H+&aF?9 )&+/y1 )?*kFWVX +r-,}:_j ,9-?r6jP ,*-2r@ ,P-HZCbN^S -;,j<RRaeQSBUNRH -2(CXNlT +l,Wa}nku[sVrU -D-y7+ ,G-EAf ,O-G?k ,^-K8q -0-y]f &E(CACKV &I&q+l %d&,@^ %8%jF@ %,&e_l )0+_PM37 (a+C^^PW (v+XJa3_ *N/m>o )w/QTYPcDg %c&RfE +C&FfK *M/meUmh )6+bOV4_4^ %6.&JY=a #{.Fi@YG &0.VOGU<a4 %s.:K4 &~-u.P.P5T;X:WMU %c.:QK>Q %[.=TNiPiO %P.pmJ &D/A<^Ga %k/7jaV[ (5)<b>U@ (;)EC7 &}-P.UMW&R &D-tW9 &M-tX9 &T.8NKR9 &0.VqQpP &v.>8SBY &O.lN+MK &>.pN9 &j.?V} &N.lT^8Y &S/2Qi &i/9)Q &g.kRoRn (*-|JsdTROQ>EN (=/IL,L,SEq[fQ (P.bBPSA (N.|P7 (G/#QXTU_OQJNMDS (G/#OOO= (C0+d-O:O: (Q/>*N &//co< &L0&Q6P5 (R/d1Q2R1Q %b/HndmcaQ (./}*S +[-dCJFE +P-^De]Y (e*uQDr< %%,0fD &V+hE; +H*%=/ +J*)JR;1 *a)qVT^x &Z*O0[ &T*Aezez &J*skA &F*kDXMK &L*Sfs (9*TNg,U8c &v*lUaHU %5+vjCjC %k+DD: &d*~^kRZ %-+Fix %n+.6b %)+c9c &),(y<x; %0*Tj{ &;*)9c &a+QfISN &r+OvX &r)]6c #{%4in %s&mGYgh ,0/d<@ +u/bP_gg ,/,5-[ ,5,?GB.Z -C+kOVUc *Y/Ye[ -H/i<V5S<I,<,<GN *[/ZQJ[6 ,T/e^6 -..qdVFj ,g.yc5]M +_/uLP:>9= +?0#*1 +k.nQM_, &z%9;2 &H&2=3 ,w.[?UGd ,C/{[FLK +j,O:] ,E,B7X6X )D%fITPTds %b&fNLMQHD ,[-,>l -2-xE@RGVL &F+S^h -1)g[@ ,D%6ZYZE %h&DE? (g*GVl &&+0NKLTJF &#+JjC &&(/dsdr (j,PRKL@ ,L*<Q:Q9G* &3.urGxPwOxP %^/4FjEj &^.QPFUPTRQ[9R (w,8Z, +1(_>Y +/(}G: ,J&hQq (x*XZaQT;R;Q +m+lG: ,&+[F@ ,W*,Q: ,_)oQDLA ,9*6Q)Q) ,:)EHSSd ,2)nP>YO +.*8C& %L0/b5a4 (w,8;SKRPT (z%XjIiH )z/ciSaV %,,EgDSM *3-SY5X5 (#+jUUjL &;+xE< %R+eC8B7 &~-FOnUi ,p.~Jf +l,W>] &:)m5h (R%eB:A9 %+.hG1 ,2.aPM4]SU -<.KA9 -D-.)W -5,2:Q -:,I4P )_*IHEq< (f%2bq ))%JH8 -/(2nT ,M%>]^YOYZ *r.@LkLk %:&G>c %y*&dp (,-*}U *q/3R=]> *~.dp-XO +1(_[l +n-lIeHM *B&BXg ,w,[1Z %,,EFVNNbH *a%V@0 ,7+vD= -:-0jq &1-]Qh ,D%6Eb )R&&C6","river":".-+vQ]QuQgQ]QeQVQZQVQeQKQTQGQ^Q_QTQSQNQSQSQNQIQDQ2Q2Q2QqQ^Q_QNQTQMQKQUQNQTQLQ8QMQTQHQ?QBQNQIQTQNQJQUQLQOQLQNQ=QOQOQIQPQTQAQKQVQFQLQOQTQKQ?QOQIQEQYQRQF6L.Q-Q6U6TJI/Q.Q/U&^.d7eHZM[OPMVAvAuUQPTTROWJSLjO^TOPYONPSMoMoPsL{MzL{NvOvNvIrAs2tLQSQ5Q5Q=Q1QLQPQ1QuQvQuQuQpQlQNQVQMQSQUQ]QXQNQTQVQWQ]9[9]+W3W2V)V(U)V(V)W,W+Y;b6b?dC}=kKjKTYuKtKjRjQQSWQWNmRlQvWQNQzQOQZQOQ[QPQTQb #>16|Q(Q","pond":"&O,wXCaJ]OSTQXSUNULONVEPFUOP &*,v)b(bMVOZVWYJ^PULtApIlSWMWOWUZQaITLOMVLRHQJNK?S<b.a %.-FRL[MUQRVDWNO","docks":"&l%v%c&Q(C(4,%%w)L)1+%%i*&&[(|&k)r%H({*m,0(/,8&m*U&;,4%D)*%I&X*i+N(f&H&s+^/i&N(p,l(l%o/,%S*(,s%I*^))&V+e)Y(6+:,<&:)o,Z+P+U,#&l/J&O+0&#+N)7+e+@)&&l+@+_/.,b,((9(a*S)U%k)N+d-?*x+t*2)7+L.((9%A,[/&%U/a%v(&*,*f%B(A)d*%*|,D){*,(a+:&+/N)#(Z%o.L+6,V&R&X&a)a&u)Q)Y/h)U*I-+(?&y/|*T&}*{/1,=.>,z/%(H/c);(?(a.S*C.D%J.0*O,x,v)4)e(e,A*%&x(6%T.M*6(Z*R-l)/-B,r(Q,K+<&R.D++-f)<,9+,*-,1*@*n)o"};
const num = (s, i) => CH.indexOf(s[i]), start = (s, i) => [(num(s, i) * 88 + num(s, i + 1)) * 4 - 1150, (num(s, i + 2) * 88 + num(s, i + 3)) * 4 - 2200];
const lines = s => s.split(' ').map(l => { let [x, z] = start(l, 0); const p = [[x, z]]; for (let i = 4; i < l.length; i += 2) p.push([x += (num(l, i) - 44) * 4, z += (num(l, i + 1) - 44) * 4]); return p; });
let world; const city = () => world ??= { a: lines(MAP.a), b: lines(MAP.b), c: lines(MAP.c), river: lines(MAP.river), pond: lines(MAP.pond), docks: Array.from({ length: MAP.docks.length / 4 }, (_, i) => start(MAP.docks, i * 4)) };
const PARKS = [[-1000, 330, -330, 330, -60, 480, -90, 700, -560, 830, -1000, 760], [-1000, -60, -760, 60, -640, 300, -1000, 420], [60, -1600, 240, -1600, 240, -1440, 60, -1440], [660, -1010, 900, -1010, 900, -850, 660, -850], [-185, -300, -95, -300, -95, -225, -185, -225], [-335, -860, -235, -860, -235, -765, -335, -765], [1090, -470, 1390, -460, 1380, -350, 1090, -310], [640, 350, 760, 390, 740, 510, 625, 490], [170, 960, 270, 960, 290, 1330, 180, 1330], [690, 1100, 860, 1100, 860, 1370, 690, 1370], [1210, 1180, 1520, 1180, 1520, 1470, 1210, 1470], [-170, -1275, -95, -1275, -95, -1170, -170, -1170], [325, -1260, 405, -1260, 405, -1155, 325, -1155]];
const NAVY = '#16314f', RED = '#c8141d', PAPER = '#efece3', INK = '#1d2b38';

/** Draws the city into the rectangle x, y, w, h with the world point (cx, cz) in the middle; s pixels a metre. */
function drawMap(c, x, y, w, h, cx, cz, s, big) {
  const m = city(), X = v => x + w / 2 + (v - cx) * s, Y = v => y + h / 2 + (v - cz) * s, path = p => { c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); };
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#e6e1d3'; c.fillRect(x, y, w, h); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = '#b9d3a0'; for (const p of PARKS) { path(Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2], p[i * 2 + 1]])); c.closePath(); c.fill(); }
  c.fillStyle = '#8fc0dc'; c.strokeStyle = '#5f9dc0'; c.lineWidth = 2; for (const p of [...m.river, ...m.pond]) { path(p); c.closePath(); c.fill(); c.stroke(); }
  const st = (L, k, w) => { c.strokeStyle = k; c.lineWidth = w; for (const p of L) { path(p); c.stroke(); } }, u = big;
  st(m.c, '#c3bcaa', 5.5 * u); st(m.b, '#aba48f', 8.5 * u); st(m.c, '#ffffff', 3.6 * u); st(m.b, '#ffffff', 6 * u); st(m.a, '#b98a2c', 13 * u); st(m.a, '#ffd363', 9.5 * u);
  c.restore(); return [X, Y];
}
/** The hire bike as a pictogram: step-through frame, front rack, chunky wheels. s = wheelbase; it rides to the right. */
function bike(c, x, y, s, k) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = k; c.lineCap = c.lineJoin = 'round'; const l = (w, ...p) => { c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.stroke(); };
  for (const q of [-.5, .5]) { c.lineWidth = .06; c.beginPath(); c.arc(q, 0, .29, 0, 7); c.stroke(); c.beginPath(); c.arc(q, 0, .05, 0, 7); c.fill(); }
  c.lineWidth = .085; c.beginPath(); c.moveTo(.36, -.42); c.quadraticCurveTo(.2, .02, -.08, .03); c.lineTo(-.5, 0); c.stroke(); l(.065, -.08, .03, -.22, -.5); l(.055, -.5, 0, -.18, -.33); l(.065, .5, 0, .33, -.62, .22, -.66); l(.09, -.34, -.53, -.12, -.53);
  c.lineWidth = .05; c.beginPath(); c.moveTo(.42, -.28); c.lineTo(.74, -.28); c.lineTo(.79, -.52); c.stroke(); c.beginPath(); c.arc(-.5, 0, .345, 3.5, 5.6); c.stroke(); c.restore();
}
const text = (c, s, x, y, px, k, w = 600, al = 'left', max) => { c.font = `${w} ${px}px ${FONT}`; c.fillStyle = k; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y, max); };
const disc = (c, x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const round = (c, x, y, w, h, r, k) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
let FONT = 'sans-serif';

function drawBack(c, W, H) {
  c.scale(W / 1024, H / 2771); c.fillStyle = NAVY; c.fillRect(0, 0, 1024, 2771);
  text(c, 'Cycle hire', 48, 142, 122, '#fff', 700); text(c, 'Docking stations in central London', 52, 212, 44, '#b9cbdc', 500); bike(c, 868, 138, 156, '#fff');
  const s = 1024 / 2500, [X, Y] = drawMap(c, 0, 250, 1024, 1470, 500, -5, s, 1);
  const halo = (t, x, y, px, k, w = 700, r = 0, sp = 0) => { c.save(); c.translate(X(x), Y(y)); c.rotate(r); c.font = `${w} ${px}px ${FONT}`; c.letterSpacing = sp + 'px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = px * .28; c.strokeStyle = 'rgba(244,241,232,.88)'; if (k !== '#2f6f98') c.strokeText(t, 0, 0); c.fillStyle = k; c.fillText(t, 0, 0); c.restore(); };
  halo('River', 545, 640, 34, '#2f6f98', 600, -1.5, 5); halo('Thames', 1010, -205, 34, '#2f6f98', 600, -.2, 7);
  for (const [x, z] of city().docks) { disc(c, X(x), Y(z), 13, '#fff'); disc(c, X(x), Y(z), 10, RED); }
  for (const [t, x, z] of [['SOHO', -350, -660], ['COVENT GARDEN', 330, -590], ['BLOOMSBURY', 170, -1360], ['HOLBORN', 830, -1130], ['WESTMINSTER', -300, 985], ["ST JAMES'S", -430, 130], ['WATERLOO', 1180, 510], ['SOUTH BANK', 960, 90], ['LAMBETH', 1010, 1500], ['TEMPLE', 1200, -590], ['FITZROVIA', -430, -1120], ['CLERKENWELL', 1180, -1500], ['PIMLICO', -480, 1660]]) halo(t, x, z, 33, INK, 700, 0, 2);
  for (const [t, x, z, dx] of [["Nelson's Column", 14, 33, 1], ['Big Ben', 242, 812, -1], ['British Museum', 76, -1268, -1], ['The Eye', 589, 523, 1], ['Piazza', 367, -434, 1]]) { round(c, X(x) - 9, Y(z) - 9, 18, 18, 3, '#fff'); round(c, X(x) - 6, Y(z) - 6, 12, 12, 2, '#6b3f8c'); c.textAlign = 'left'; halo(t, x + dx * (60 + t.length * 13.5), z + (t[0] === 'N' ? 48 : 0), 24, '#5a3478', 600); }
  c.strokeStyle = '#fff'; c.lineWidth = 4; disc(c, 955, 330, 40, NAVY); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(955, 300); c.lineTo(970, 345); c.lineTo(955, 336); c.lineTo(940, 345); c.fill(); text(c, 'N', 955, 290, 1, '#fff');
  c.fillStyle = '#fff'; c.fillRect(0, 1720, 1024, 118); c.fillStyle = RED; c.fillRect(0, 1714, 1024, 8); disc(c, 62, 1779, 17, RED); text(c, 'Docking station', 94, 1792, 38, INK); round(c, 392, 1762, 46, 34, 4, '#b9d3a0'); text(c, 'Park', 450, 1792, 38, INK);
  c.fillStyle = INK; c.fillRect(600, 1794, 500 * s, 7); c.fillRect(600, 1782, 5, 19); c.fillRect(600 + 500 * s - 5, 1782, 5, 19); text(c, '500 metres, 2 minutes', 600, 1768, 34, INK, 600, 'left', 390);
  c.fillStyle = PAPER; c.fillRect(0, 1838, 1024, 700); text(c, 'How to hire', 48, 1930, 74, NAVY, 700);
  [['1', 'Hire', 'Touch the screen', 'and pay by card'], ['2', 'Ride', 'Type your code at', 'the dock and pull'], ['3', 'Return', 'Push the cycle in,', 'wait for green']].forEach(([n, t, a, b], i) => {
    const x = 48 + i * 318; round(c, x, 1966, 292, 540, 18, '#fff'); round(c, x + 16, 1982, 260, 250, 12, ['#d5e3ee', '#dfe9cf', '#f3dcd2'][i]); const m = x + 146;
    if (!i) { round(c, m - 58, 2004, 116, 206, 12, NAVY); round(c, m - 42, 2030, 84, 92, 5, '#bfe2f4'); round(c, m - 40, 2140, 80, 12, 4, '#fff'); disc(c, m + 34, 2100, 26, '#f1c7a4'); round(c, m + 20, 2100, 28, 104, 14, '#f1c7a4'); }
    if (i === 1) { bike(c, m, 2160, 150, RED); }
    if (i === 2) { bike(c, m - 34, 2160, 124, RED); round(c, m + 62, 2060, 40, 150, 8, NAVY); disc(c, m + 82, 2086, 11, '#35c25a'); }
    disc(c, x + 48, 2288, 32, RED); text(c, n, x + 48, 2304, 46, '#fff', 700, 'center'); text(c, t, x + 94, 2307, 58, NAVY, 700); text(c, a, x + 20, 2392, 36, INK, 600, 'left', 258); text(c, b, x + 20, 2436, 36, INK, 600, 'left', 258);
  });
  c.fillStyle = NAVY; c.fillRect(0, 2538, 1024, 233); text(c, 'Keep left. Look right.', 48, 2632, 62, '#fff', 700); text(c, 'Mind the pigeons.', 48, 2706, 62, '#ffd363', 700);
  c.fillStyle = '#b9cbdc'; c.beginPath(); c.moveTo(800, 2640); c.quadraticCurveTo(815, 2600, 850, 2622); c.quadraticCurveTo(862, 2650, 900, 2654); c.quadraticCurveTo(940, 2664, 975, 2700); c.lineTo(905, 2702); c.quadraticCurveTo(840, 2716, 826, 2668); c.lineTo(824, 2642); c.closePath(); c.fill(); disc(c, 834, 2628, 5, NAVY); c.strokeStyle = '#e8836b'; c.lineWidth = 5; c.beginPath(); c.moveTo(868, 2704); c.lineTo(864, 2734); c.lineTo(850, 2734); c.moveTo(888, 2704); c.lineTo(886, 2734); c.lineTo(872, 2734); c.stroke();
}
function drawScreen(c, W, H) {
  c.scale(W / 512, H / 586); c.fillStyle = '#f4f6f7'; c.fillRect(0, 0, 512, 586); c.fillStyle = NAVY; c.fillRect(0, 0, 512, 70); bike(c, 52, 46, 48, '#fff'); text(c, 'Cycle hire', 108, 48, 38, '#fff', 700); text(c, '09:41', 492, 46, 30, '#b9cbdc', 600, 'right');
  const [X, Y] = drawMap(c, 0, 70, 512, 268, 160, -300, .36, 1.05);
  for (const [x, z] of city().docks) if (Math.abs(X(x) - 256) < 244 && Y(z) > 96 && Y(z) < 326) { const a = X(x), b = Y(z); disc(c, a, b, 11, '#fff'); disc(c, a, b, 8.5, RED); }
  c.fillStyle = RED; c.beginPath(); c.moveTo(256, 226); c.lineTo(228, 180); c.lineTo(284, 180); c.fill(); disc(c, 256, 164, 34, '#fff'); disc(c, 256, 164, 30, RED); bike(c, 255, 173, 30, '#fff');
  c.fillStyle = '#fff'; c.fillRect(0, 338, 512, 58); text(c, '12 cycles', 20, 378, 32, '#1c7a3c', 700); text(c, '9 empty docks', 172, 378, 32, INK, 600); text(c, 'Drizzle', 492, 378, 28, '#5b7f9c', 600, 'right');
  round(c, 16, 408, 480, 84, 14, '#1f9a4a'); text(c, 'Hire a cycle', 256, 464, 48, '#fff', 700, 'center'); round(c, 16, 504, 234, 66, 12, NAVY); round(c, 262, 504, 234, 66, 12, NAVY); text(c, 'Print a code', 133, 547, 32, '#fff', 600, 'center'); text(c, 'Find a dock', 379, 547, 32, '#fff', 600, 'center');
}
// one see-through sheet holds all the lettering; [x, y, w, h] in its pixels
const SHEET = [1024, 1408], R = { band: [0, 0, 1024, 280], steps: [0, 284, 1024, 606], keys: [0, 896, 330, 400], card: [340, 896, 330, 120], waves: [340, 1024, 180, 150], ticket: [340, 1180, 330, 60], help: [530, 1024, 140, 150], code: [340, 1250, 220, 100], bike: [684, 896, 340, 250], door: [684, 1160, 340, 140] };
function drawLabels(c) {
  const at = (r, f) => { c.save(); c.translate(R[r][0], R[r][1]); f(R[r][2], R[r][3]); c.restore(); };
  at('band', () => { text(c, 'Cycle hire', 38, 188, 128, '#fff', 700); bike(c, 882, 172, 152, '#fff'); });
  at('steps', () => { text(c, 'Hire a cycle here', 34, 112, 104, '#fff', 700, 'left', 950); c.fillStyle = RED; c.fillRect(34, 146, 956, 8); ['Touch the screen to start', 'Pay by card, take your code', 'Pull a cycle out and ride'].forEach((t, i) => { const y = 238 + i * 134; disc(c, 82, y, 48, '#fff'); text(c, i + 1, 82, y + 25, 72, NAVY, 700, 'center'); text(c, t, 158, y + 22, 66, '#fff', 600, 'left', 840); }); });
  at('keys', (w, h) => ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'X', '0', 'O'].forEach((t, i) => text(c, t, (i % 3 + .5) * w / 3, ((i / 3 | 0) + .5) * h / 4 + 20, 58, i === 9 || i === 11 ? '#fff' : '#10161b', 700, 'center')));
  at('card', w => { text(c, 'Insert card', w / 2, 52, 52, '#fff', 600, 'center'); c.fillStyle = '#fff'; for (const q of [-60, 0, 60]) { c.beginPath(); c.moveTo(w / 2 + q - 18, 72); c.lineTo(w / 2 + q + 18, 72); c.lineTo(w / 2 + q, 98); c.fill(); } });
  at('waves', (w, h) => { c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 11; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(20, h / 2, 34 + i * 30, -.62, .62); c.stroke(); } });
  at('ticket', w => text(c, 'Codes and receipts', w / 2, 42, 38, '#fff', 600, 'center'));
  at('help', (w, h) => { text(c, 'Help', w / 2, h - 24, 52, '#fff', 700, 'center'); });
  at('code', (w, h) => { c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, w, h); text(c, 'Your code', w / 2, 34, 28, INK, 600, 'center'); text(c, '13221', w / 2, 86, 56, INK, 700, 'center'); });
  at('bike', () => bike(c, 167, 160, 195, '#dfe6ec'));
  at('door', w => { text(c, 'Dock full?', w / 2, 56, 52, '#dfe6ec', 700, 'center'); text(c, 'Ask the screen for', w / 2, 98, 38, '#dfe6ec', 600, 'center'); text(c, '15 extra minutes', w / 2, 136, 38, '#dfe6ec', 600, 'center'); });
}

export function build(k, detail) {
  FONT = k.FONT; const { box, cyl, put, skin, shade, merge, plate } = k, far = !!detail, PI = Math.PI;
  const W = .3, r = .042, SAG = .016, ss = (a, b, v) => { v = k.clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const F = y => .098 + .085 * Math.max(0, 1 - y / 1.35) ** 2.2, B = y => .088 + .02 * Math.max(0, 1 - y / .6) ** 2, bow = u => SAG * (u / W) ** 2, crown = (u, y) => y + .036 * (1 - (u / W) ** 2) * ss(2.13, 2.36, y);
  const nA = far ? 4 : 6, nC = far ? 1 : 2;
  const ring = (y, off = 0) => { const p = [], X = W - r, f = F(y), b = B(y), zf = f - SAG * (X / W) ** 2 - r, zb = b - SAG * (X / W) ** 2 - r, q = r + off, add = (x, z) => p.push([x, crown(x, y), z]);
    for (let i = 0; i <= nA; i++) { const x = X - 2 * X * i / nA; add(x, -(f - bow(x) + off)); } for (let i = 1; i <= nC; i++) { const a = i / nC * PI / 2; add(-X - Math.sin(a) * q, -zf - Math.cos(a) * q); }
    for (let i = 0; i < nC; i++) { const a = i / nC * PI / 2; add(-X - Math.cos(a) * q, zb + Math.sin(a) * q); } for (let i = 0; i <= nA; i++) { const x = -X + 2 * X * i / nA; add(x, b - bow(x) + off); }
    for (let i = 1; i <= nC; i++) { const a = i / nC * PI / 2; add(X + Math.sin(a) * q, zb + Math.cos(a) * q); } for (let i = 0; i < nC; i++) { const a = i / nC * PI / 2; add(X + Math.cos(a) * q, -zf - Math.sin(a) * q); } return p; };
  const shell = (list, hex) => skin(list.map(([y, o]) => ring(y, o)), hex, { closeU: true });
  // pieces that follow the curve of a face; u runs to the viewer's right
  const Z = (front, u, y) => (front ? F(y) : B(y)) - bow(u), turn = (front, g) => front ? put(g, { rot: [0, PI, 0] }) : g;
  const sheet = (front, u0, u1, y0, y1, off, nu, nv, hex, rect) => { if (far) off += .009; const rows = []; for (let i = 0; i <= nv; i++) { const y = y0 + (y1 - y0) * i / nv, w = []; for (let j = 0; j <= nu; j++) { const u = u0 + (u1 - u0) * j / nu; w.push([u, y > 2.1 ? crown(u, y) : y, Z(front, u, y) + off]); } rows.push(w); } const g = skin(rows, hex); return turn(front, rect ? uvs(g, u0, u1, y0, y1, rect, 1) : g); };
  const uvs = (g, u0, u1, y0, y1, [a, b, c, d]) => { const p = g.attributes.position, t = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { let y = p.getY(i); if (y0 > 2.1) { let lo = y0, hi = y1; for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; crown(p.getX(i), m) < y ? lo = m : hi = m; } y = lo; } t[i * 2] = a + (p.getX(i) - u0) / (u1 - u0) * c; t[i * 2 + 1] = 1 - (b + (1 - (y - y0) / (y1 - y0)) * d); } g.setAttribute('uv', new k.THREE.BufferAttribute(t, 2)); return g; };
  const FULL = [0, 0, 1, 1], sub = n => [R[n][0] / SHEET[0], R[n][1] / SHEET[1], R[n][2] / SHEET[0], R[n][3] / SHEET[1]];
  const slab = (front, u0, u1, y0, y1, o0, o1, nu, nv, hex) => { const g = [sheet(front, u0, u1, y0, y1, o1, nu, nv, hex)], P = (u, y, o) => [u, y, Z(front, u, y) + o], U = Array.from({ length: nu + 1 }, (_, i) => u0 + (u1 - u0) * i / nu), V = Array.from({ length: nv + 1 }, (_, i) => y0 + (y1 - y0) * i / nv);
    g.push(...[skin([U.map(u => P(u, y1, o1)), U.map(u => P(u, y1, o0))], hex), skin([U.map(u => P(u, y0, o0)), U.map(u => P(u, y0, o1))], hex), skin(V.map(y => [P(u1, y, o1), P(u1, y, o0)]), hex), skin(V.map(y => [P(u0, y, o0), P(u0, y, o1)]), hex)].map(q => turn(front, q))); return g; };
  const tag = (name, w, x, y, z) => { const q = sub(name), h = w * R[name][3] / R[name][2], g = k.card(w, h), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, q[0] + t.getX(i) * q[2], 1 - (q[1] + (1 - t.getY(i)) * q[3])); return put(g, { at: [x, y, z] }); };

  const paint = [], matte = [], metal = [], glow = [], labels = [], front = g => put([g].flat(9), { rot: [0, PI, 0] });
  const BLUE = 0x60768a, DARK = 0x23292f, NV = 0x16314f, STEEL = 0xaab1b7;
  // ---- the slab
  const dirt = g => shade(g, (x, y, z, c) => c.multiplyScalar(.62 + .38 * ss(.05, .55, y)));
  const ys = far ? [.09, .4, .9, 2.075] : [.09, .2, .34, .5, .7, .95, 1.35, 2.06];
  paint.push(dirt(shell(ys.map(y => [y, 0]), BLUE)), shell(far ? [[2.1, .012], [2.355, .012], [2.366, -.03]] : [[2.098, .006], [2.104, .013], [2.22, .013], [2.345, .013], [2.358, .009], [2.365, 0], [2.367, -.012], [2.367, -.03]], 0xb9131c));
  { const t = ring(2.367, -.03), m = t.map(([x, y, z]) => [x * .9, y + .001, 0]); paint.push(skin([t, m], 0xb9131c, { closeU: true })); }
  matte.push(shell([[2.05, -.012], [2.11, -.012]], 0x14181c), shell([[0, .012], [.09, .012]], 0x1d2227), shell([[.09, .012], [.0901, -.004]], 0x1d2227)); if (!far) { matte.push(shell([[2.098, -.014], [2.0981, .006]], 0x14181c)); paint.push(shell([[2.06, 0], [2.068, -.004], [2.0681, -.014]], BLUE)); metal.push(shell([[0, .034], [.014, .034], [.018, .03], [.0181, .01]], 0x4c5258)); for (const x of [-.318, .318]) for (const z of [-.1, .06]) metal.push(cyl(.009, .009, .014, 0x9aa0a5, 6, x, .024, z)); }
  // brushed edges
  for (const s of [-1, 1]) { const n = far ? 2 : 6, rows = []; for (let i = 0; i <= n; i++) { const y = .13 + (2.02 - .13) * i / n, a = -(F(y) - SAG - r + .006), b = B(y) - SAG - r + .006, e = s * (W + .0025); rows.push(s > 0 ? [[e, y, b], [e, y, a]] : [[e, y, a], [e, y, b]]); } metal.push(skin(rows, 0x9aa3ab)); }
  // light line under the cap
  for (const f of [true, false]) glow.push(sheet(f, -.24, .24, 2.072, 2.094, -.008, far ? 2 : 8, 1, 0xfff1d6));

  // ---- front: notice, console, tray, service door
  labels.push(sheet(true, -.255, .255, 2.145, 2.285, .0155, far ? 2 : 10, far ? 1 : 4, 0xffffff, sub('band')), sheet(false, -.255, .255, 2.145, 2.285, .0155, far ? 2 : 10, far ? 1 : 4, 0xffffff, sub('band')));
  paint.push(...(far ? [sheet(true, -.25, .25, 1.735, 2.035, .004, 2, 1, NV)] : slab(true, -.25, .25, 1.735, 2.035, -.002, .005, 10, 1, NV))); labels.push(sheet(true, -.24, .24, 1.743, 2.027, .0065, far ? 2 : 10, 1, 0xffffff, sub('steps')));
  const rr = (w, h, q, n = 5) => { const p = []; for (const [sx, sy, a0] of [[1, -1, -PI / 2], [1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI]]) for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI / 2; p.push([sx * (w / 2 - q) + Math.cos(a) * q, sy * (h / 2 - q) + Math.sin(a) * q]); } return p; };
  const screen = k.card(.345, .395, 0, 1.43, far ? .142 : .1235), tilt = -.237, M = (g, u, v) => put(g, { at: [u, 1.05 + v * Math.cos(tilt), .166 + v * Math.sin(tilt)], rot: [tilt, 0, 0] });
  const wedge = [[.08, 1.18], [.1346, 1.18], [.195, .93], [.195, .912], [.09, .868]];
  const f = { paint: [], matte: [], metal: [], glow: [], labels: [] };
  if (far) { f.paint.push(box(.46, .84, .07, DARK, 0, 1.27, .105), put(plate(wedge, .42, 0x343c44), { rot: [0, -PI / 2, 0] })); f.metal.push(M(box(.15, .18, .01, STEEL), -.115, 0)); }
  else {
    f.paint.push(put(plate(rr(.47, .84, .03, 3), .06, DARK, [rr(.372, .422, .012, 2).map(([x, y]) => [x, y + .16])], .006), { at: [0, 1.27, .11] }), put(plate(wedge, .43, 0x343c44, [], 0), { rot: [0, -PI / 2, 0] }));
    f.matte.push(box(.385, .435, .01, 0x07090b, 0, 1.43, .117));
    // hood and cheeks
    f.paint.push(put(plate([[.08, 1.703], [.232, 1.672], [.232, 1.66], [.08, 1.69]], .49, DARK, [], 0), { rot: [0, -PI / 2, 0] })); for (const s of [-1, 1]) f.paint.push(put(plate([[.12, 1.69], [.226, 1.665], [.14, 1.36], [.12, 1.36]], .012, DARK, [], 0), { at: [s * .236, 0, 0], rot: [0, -PI / 2, 0] }));
    // keypad
    f.metal.push(M(put(plate(rr(.152, .192, .008, 2), .008, 0x8d959b, [], .002), { at: [0, 0, .003] }), -.118, 0)); for (let i = 0; i < 12; i++) { const c = i % 3, w = i / 3 | 0, hex = i === 9 ? 0xb3202a : i === 11 ? 0x2a8a45 : 0xc9ced2, g = k.spire(.0165, 0, .008, hex, 4, .0142); (i === 9 || i === 11 ? f.paint : f.metal).push(M(put(g, { rot: [PI / 2, 0, 0], scale: [1.12, 1, 1], at: [(c - 1) * .045, (1.5 - w) * .044, .006] }), -.118, 0)); }
    f.labels.push(M(tag('keys', .1385, 0, 0, .0148), -.118, 0));
    // contactless pad, card slot with green guides
    f.matte.push(M(put(plate(rr(.15, .082, .012, 3), .014, 0x0c0e11, [], .003), { at: [0, 0, .004] }), .105, .056)); f.labels.push(M(tag('waves', .072, .004, 0, .0125), .105, .056)); f.glow.push(...[0, 1, 2, 3].map(i => M(box(.012, .004, .003, i < 2 ? 0x35e06a : 0x1b4a2a, (i - 1.5) * .02, .032, .0115), .105, .056)));
    f.labels.push(M(tag('card', .1, 0, 0, .0015), .105, -.012)); f.metal.push(M(plate(rr(.15, .044, .01, 2), .018, STEEL, [rr(.104, .009, .002, 1)], .002), .105, -.066)); f.matte.push(M(box(.11, .014, .004, 0x050607, 0, 0, .002), .105, -.066)); f.glow.push(...[-1, 1].map(s => M(box(.007, .016, .003, 0x35e06a, s * .063, 0, .0095), .105, -.066)));
    // help button and speaker, ticket tray
    const z = Z(true, .1, .77) - .002; f.metal.push(put(plate(rr(.17, .1, .014, 2), .016, STEEL, [rr(.128, .058, .005, 1)], .003), { at: [.11, .775, z + .004] })); f.matte.push(box(.14, .07, .004, 0x0a0c0e, .11, .775, z + .001)); f.paint.push(put(box(.126, .05, .003, 0x39424a), { at: [.11, .783, z + .008], rot: [.22, 0, 0] }));
    f.labels.push(put(tag('code', .072, 0, 0, 0), { at: [.112, .752, z + .024], rot: [-.5, 0, .05] }), put(tag('code', .072, 0, 0, 0), { at: [.112, .752, z + .0235], rot: [PI - .5, 0, .05], scale: [1, 1, 1] }), tag('ticket', .16, .11, .703, z + .009));
    f.metal.push(cyl(.029, .032, .008, STEEL, 12, -.17, .785, z + .003, PI / 2)); f.paint.push(cyl(.02, .023, .018, 0x1c62b0, 12, -.17, .785, z + .004, PI / 2)); f.labels.push(tag('help', .06, -.17, .752, z + .005));
    for (let i = 0; i < 5; i++) matte.push(sheet(true, -.1, -.03, .757 + i * .0125, .762 + i * .0125, .0012, 2, 1, 0x0c0f12));
  }
  // door in the foot
  const D = [-.235, .235, .15, .665]; if (far) paint.push(dirt(sheet(true, ...D, .003, 2, 3, 0x566b7e))); else { matte.push(sheet(true, D[0] - .005, D[1] + .005, D[2] - .005, D[3] + .005, .0015, 6, 4, 0x12171c)); paint.push(...slab(true, ...D, 0, .006, 6, 4, 0x566b7e).map(dirt)); for (const u of [-.2, .2]) { const y = .6, w = Z(true, u, y); f.metal.push(cyl(.013, .013, .012, 0x9ca3a9, 8, u, y, w + .008, PI / 2)); f.matte.push(box(.003, .013, .002, 0x101214, u, y, w + .0145)); } for (let i = 0; i < 5; i++) { const y = .2 + i * .02; matte.push(sheet(true, -.12, .12, y, y + .008, .0075, 3, 1, 0x10151a)); } }
  labels.push(sheet(true, -.1, .1, .42, .567, .0085, 4, 3, 0xffffff, sub('bike')), sheet(true, -.1, .1, .322, .404, .0085, 4, 2, 0xffffff, sub('door')));
  for (const [n, a] of Object.entries({ paint, matte, metal, glow, labels })) a.push(...front(f[n]));

  // ---- back: the map in a steel frame
  const Y0 = .66, Y1 = 2.04, U = .255, map = sheet(false, -U, U, Y0, Y1, .003, far ? 2 : 10, 1, 0xffffff, FULL);
  if (!far) { const t = .011, o = .011; metal.push(...slab(false, -U - t, U + t, Y1, Y1 + t, -.002, o, 8, 1, STEEL), ...slab(false, -U - t, U + t, Y0 - t, Y0, -.002, o, 8, 1, STEEL), ...slab(false, -U - t, -U, Y0, Y1, -.002, o, 1, 1, STEEL), ...slab(false, U, U + t, Y0, Y1, -.002, o, 1, 1, STEEL));
    matte.push(sheet(false, -.205, .205, .175, .565, .001, 6, 2, 0x12171c)); paint.push(...slab(false, -.2, .2, .18, .56, 0, .005, 6, 2, 0x566b7e).map(dirt)); for (const u of [-.17, .17]) metal.push(cyl(.012, .012, .01, 0x9ca3a9, 8, u, .5, Z(false, u, .5) + .006, PI / 2)); for (let i = 0; i < 6; i++) { const y = .23 + i * .024; matte.push(sheet(false, -.13, .13, y, y + .01, .0065, 3, 1, 0x10151a)); } }
  return { parts: { paint, matte, metal, glow }, extra: [
    k.decal(map, 1024, 2048, drawBack, { glow: .55, key: 'dock-terminal-map', rough: .16 }), k.decal(front(screen)[0], 1024, 1172, drawScreen, { glow: .95, key: 'dock-terminal-screen', rough: .12 }),
    k.decal(merge(labels), ...SHEET, drawLabels, { clear: 1, glow: .55, key: 'dock-terminal-labels', rough: .4 }),
  ] };
}
